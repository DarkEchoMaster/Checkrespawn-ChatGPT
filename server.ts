import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';
import {
  draftArticleWithOpenAI,
  validateArticleDraft,
  countWords,
} from './server/openai.js';
import {
  getSchedulerStatus,
  runDailyOpenAIGenerationCycle,
  startDailyPublishingScheduler,
} from './server/scheduler.js';
import { Article, ArticleCategory } from './src/types.js';

const app = express();
const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function isEnvPasscodeConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

function createAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [payload, sig] = parts;
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return false;
    }
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    return decoded?.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function isRequestAdmin(req: Request): boolean {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.slice(7).trim();
  return verifyAdminToken(token);
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!isRequestAdmin(req)) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  next();
}

function verifyAdminPassword(password: string): boolean {
  if (typeof password !== 'string' || password.length === 0) return false;

  if (isEnvPasscodeConfigured()) {
    const expected = process.env.ADMIN_PASSCODE!.trim();
    const inputDigest = crypto.createHash('sha256').update(password).digest();
    const expectedDigest = crypto.createHash('sha256').update(expected).digest();
    return crypto.timingSafeEqual(inputDigest, expectedDigest);
  }

  const cred = db.getAdminCredential();
  if (!cred) return false;

  const derived = crypto.scryptSync(password, cred.salt, 64);
  const stored = Buffer.from(cred.hash, 'hex');
  return derived.length === stored.length && crypto.timingSafeEqual(derived, stored);
}

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve public static assets
const publicDir = path.join(process.cwd(), 'public');
app.use(express.static(publicDir));

// --- RSS Feed Endpoint ---
app.get('/rss.xml', (req, res) => {
  const { articles } = db.getArticles({ limit: 30, status: 'published' });
  const appUrl = process.env.APP_URL || 'https://checkrespawn.com';

  const itemsXml = articles
    .map(
      (a) => `
    <item>
      <title><![CDATA[${a.headline}]]></title>
      <link>${appUrl}/article/${a.slug}</link>
      <guid isPermaLink="true">${appUrl}/article/${a.slug}</guid>
      <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
      <author>${a.authorName}</author>
      <category>${a.category}</category>
      <description><![CDATA[${a.summary}]]></description>
    </item>`
    )
    .join('');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Check Respawn | Gaming News, Reviews, Features &amp; Guides</title>
    <link>${appUrl}</link>
    <description>Check Respawn is your gaming destination for honest reviews, breaking news, indie game discoveries, and gaming culture.</description>
    <language>en-us</language>
    <atom:link href="${appUrl}/rss.xml" rel="self" type="application/rss+xml" />
    ${itemsXml}
  </channel>
</rss>`;

  res.setHeader('Content-Type', 'application/xml');
  res.send(rssXml);
});

// --- Robots.txt Endpoint ---
app.get('/robots.txt', (req, res) => {
  const hostHeader = req.get('host');
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const appUrl = (process.env.APP_URL || (hostHeader ? `${proto}://${hostHeader}` : 'https://checkrespawn.com')).replace(/\/+$/, '');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${appUrl}/sitemap.xml\n`);
});

// --- Sitemap Endpoint ---
app.get('/sitemap.xml', (req, res) => {
  const { articles } = db.getArticles({ limit: 200, status: 'published' });
  const authors = db.getAuthors();
  const hostHeader = req.get('host');
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const appUrl = (process.env.APP_URL || (hostHeader ? `${proto}://${hostHeader}` : 'https://checkrespawn.com')).replace(/\/+$/, '');

  const staticUrls = [
    '',
    '/news',
    '/reviews',
    '/indie-games',
    '/features',
    '/guides',
    '/industry',
    '/hardware',
    '/about',
    '/authors',
  ]
    .map(
      (route) => `
  <url>
    <loc>${appUrl}${route}</loc>
    <changefreq>hourly</changefreq>
    <priority>${route === '' ? '1.0' : '0.8'}</priority>
  </url>`
    )
    .join('');

  const articleUrls = articles
    .map(
      (a) => `
  <url>
    <loc>${appUrl}/article/${a.slug}</loc>
    <lastmod>${new Date(a.updatedAt || a.publishedAt).toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`
    )
    .join('');

  const authorUrls = authors
    .map(
      (auth) => `
  <url>
    <loc>${appUrl}/author/${auth.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`
    )
    .join('');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticUrls}
  ${articleUrls}
  ${authorUrls}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml');
  res.send(sitemapXml);
});

// --- API Routes ---

// --- Admin Authentication Routes ---
app.get('/api/admin/status', (req, res) => {
  const needsSetup = !isEnvPasscodeConfigured() && !db.getAdminCredential();
  res.json({
    isAdmin: isRequestAdmin(req),
    needsSetup,
  });
});

app.post('/api/admin/setup', (req, res) => {
  if (isEnvPasscodeConfigured() || db.getAdminCredential()) {
    return res.status(409).json({ error: 'Admin access is already configured.' });
  }
  const { password } = req.body || {};
  if (typeof password !== 'string' || password.trim().length < 8) {
    return res.status(400).json({ error: 'Admin passcode must be at least 8 characters.' });
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password.trim(), salt, 64).toString('hex');
  const claimed = db.claimAdminCredential(salt, hash);
  if (!claimed) {
    return res.status(409).json({ error: 'Admin access is already configured.' });
  }
  db.addLog('info', 'Initial admin credential claimed via first-run setup.');
  res.status(201).json({ token: createAdminToken(), isAdmin: true });
});

app.post('/api/admin/login', (req, res) => {
  const needsSetup = !isEnvPasscodeConfigured() && !db.getAdminCredential();
  if (needsSetup) {
    return res.status(400).json({ error: 'Admin passcode not yet configured. Complete first-run setup.' });
  }
  const { password } = req.body || {};
  if (typeof password !== 'string' || !verifyAdminPassword(password.trim())) {
    return res.status(401).json({ error: 'Invalid admin passcode.' });
  }
  res.json({ token: createAdminToken(), isAdmin: true });
});

app.post('/api/admin/logout', (_req, res) => {
  res.json({ success: true });
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    site: 'Check Respawn',
    database: 'sqlite',
    authorsCount: db.getAuthors().length,
    articlesCount: db.getArticles({ limit: 1, status: 'published' }).total,
    categories: db.getCategoryBreakdown(),
    openAIConfigured: getSchedulerStatus().openAIConfigured,
  });
});

app.post('/api/game-submissions', (req, res) => {
  try {
    const clean = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max) : '';
    const gameTitle = clean(req.body?.gameTitle, 120), developer = clean(req.body?.developer, 120), platform = clean(req.body?.platform, 80), genre = clean(req.body?.genre, 80), description = clean(req.body?.description, 3000);
    const releaseDate = clean(req.body?.releaseDate, 40), website = clean(req.body?.website, 300), trailerUrl = clean(req.body?.trailerUrl, 300), contactEmail = clean(req.body?.contactEmail, 254);
    if (!gameTitle || !developer || !platform || !genre || description.length < 40) return res.status(400).json({ error: 'Complete all required fields and provide at least 40 characters about the game.' });
    if ((website && !/^https:\/\//i.test(website)) || (trailerUrl && !/^https:\/\//i.test(trailerUrl))) return res.status(400).json({ error: 'Website and trailer links must begin with https://.' });
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return res.status(400).json({ error: 'Enter a valid contact email.' });
    const submission = db.createGameSubmission({ gameTitle, developer, platform, genre, releaseDate, website, trailerUrl, contactEmail, description });
    return res.status(201).json({ success: true, submission });
  } catch { return res.status(500).json({ error: 'Unable to submit the game right now. Please try again later.' }); }
});

// Get Articles
app.get('/api/articles', (req, res) => {
  try {
    const { category, status, authorId, search, limit, offset, featured, trending } = req.query;
    const isAdmin = isRequestAdmin(req);

    const result = db.getArticles({
      category: category as string,
      status: isAdmin ? (status as string) : 'published',
      authorId: authorId as string,
      search: search as string,
      limit: limit ? parseInt(limit as string, 10) : 50,
      offset: offset ? parseInt(offset as string, 10) : 0,
      featured: featured !== undefined ? featured === 'true' : undefined,
      trending: trending !== undefined ? trending === 'true' : undefined,
    });

    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Single Article
app.get('/api/articles/:slugOrId', (req, res) => {
  try {
    let article = db.getArticleBySlugOrId(req.params.slugOrId);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }
    if (article.status !== 'published' && !isRequestAdmin(req)) return res.status(404).json({ error: 'Article not found' });
    if (article.status === 'published' && !isRequestAdmin(req)) article = db.incrementArticleViews(req.params.slugOrId) || article;

    // Automated suggestion logic: score across all published articles by shared tags, same category, and popularity
    const { articles: allPublished } = db.getArticles({
      status: 'published',
      limit: 50,
    });
    const currentTags = new Set((article.tags || []).map((t) => t.trim().toLowerCase()));
    const related = allPublished
      .filter((a) => a.id !== article.id)
      .map((candidate) => {
        const tagMatches = (candidate.tags || []).filter((t) =>
          currentTags.has(t.trim().toLowerCase())
        ).length;
        const sameCategory = candidate.category.toLowerCase() === article.category.toLowerCase();
        return {
          candidate,
          score: tagMatches * 10 + (sameCategory ? 4 : 0),
        };
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return (b.candidate.views || 0) - (a.candidate.views || 0);
      })
      .slice(0, 3)
      .map((entry) => entry.candidate);

    // Get author details
    const author = db.getAuthorByIdOrSlug(article.authorId);

    res.json({ article, related, author });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create Article (Admin only)
app.post('/api/articles', requireAdmin, (req, res) => {
  try {
    const draft: Article = req.body;
    const validation = validateArticleDraft(draft);

    if (!validation.isValid) {
      return res.status(400).json({ error: 'Validation failed', details: validation.errors });
    }

    const created = db.createArticle(draft);
    res.status(201).json(created);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Article (Admin only)
app.put('/api/articles/:id', requireAdmin, (req, res) => {
  try {
    const updated = db.updateArticle(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Article not found' });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Article (Admin only)
app.delete('/api/articles/:id', requireAdmin, (req, res) => {
  try {
    const success = db.deleteArticle(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Article not found' });
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Add Correction to Published Article
app.post('/api/articles/:id/corrections', (req, res) => {
  try {
    const { summary, details, editorName } = req.body;
    if (!summary || !details) {
      return res.status(400).json({ error: 'Summary and details are required for an editorial correction.' });
    }

    const updated = db.addCorrection(req.params.id, { summary, details, editorName });
    if (!updated) {
      return res.status(404).json({ error: 'Article not found' });
    }

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Approve and Publish / Schedule Article (Admin only)
app.post('/api/articles/:id/approve', requireAdmin, (req, res) => {
  try {
    const { scheduledFor } = req.body;
    const article = db.getArticleBySlugOrId(req.params.id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }

    const newStatus = scheduledFor ? 'scheduled' : 'published';
    const updated = db.updateArticle(article.id, {
      status: newStatus,
      scheduledFor: scheduledFor || undefined,
      publishedAt: scheduledFor ? article.publishedAt : new Date().toISOString(),
    });

    db.addLog('success', `Editor approved article "${article.headline}" (${newStatus})`);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Authors Roster
app.get('/api/authors', (req, res) => {
  try {
    const authors = db.getAuthors();
    res.json(authors);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Single Author with Articles
app.get('/api/authors/:idOrSlug', (req, res) => {
  try {
    const author = db.getAuthorByIdOrSlug(req.params.idOrSlug);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }
    const { articles } = db.getArticles({ authorId: author.id, limit: 30 });
    res.json({ author, articles });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update Author (Admin only)
app.put('/api/authors/:id', requireAdmin, (req, res) => {
  try {
    const updated = db.updateAuthor(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Author not found' });
    }
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get Pipeline Status (Admin only)
app.get('/api/pipeline', requireAdmin, (req, res) => {
  try {
    const date = req.query.date as string;
    const status = db.getPipelineStatus(date);
    res.json({
      ...status,
      scheduler: getSchedulerStatus(),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Trigger Daily OpenAI 1,000-2,000 Word Batch Generation (Admin only)
app.post('/api/pipeline/run-daily', requireAdmin, async (req, res) => {
  try {
    const count = typeof req.body?.count === 'number' ? Math.min(Math.max(req.body.count, 1), 5) : 1;
    const result = await runDailyOpenAIGenerationCycle(count);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Trigger Drafting / Running a Pipeline Slot (Admin only)
app.post('/api/pipeline/run-slot', requireAdmin, async (req, res) => {
  try {
    const { jobId, authorPlayedGame = true } = req.body;
    const pipelineStatus = db.getPipelineStatus();
    const job = pipelineStatus.jobs.find((j) => j.id === jobId);

    if (!job) {
      return res.status(404).json({ error: 'Pipeline slot not found' });
    }

    db.updateJob(jobId, { status: 'drafting', lastRunAt: new Date().toISOString() });
    db.addLog('info', `Pipeline Job ${job.slot} started drafting`, `Topic: ${job.topicBrief}`);

    // Check author assignment
    const author = db.getAuthorByIdOrSlug(job.assignedAuthorId) || db.getAuthors()[0];

    // Check duplicate
    const dupCheck = db.isDuplicateTopic(job.topicBrief, job.id);
    if (dupCheck.isDuplicate) {
      const err = `Duplicate check warning: Topic strongly resembles existing coverage "${dupCheck.matchedTitle}".`;
      db.updateJob(jobId, { status: 'failed', errors: [err] });
      db.addLog('error', `Pipeline Job ${job.slot} blocked by duplicate check`, err, job.id);
      return res.status(400).json({ error: err });
    }

    const isReview = job.category === 'Reviews';

    // Draft 1,000-2,000 word article + header image using ChatGPT OpenAI on the server
    const generated = await draftArticleWithOpenAI({
      topicBrief: job.topicBrief,
      category: job.category,
      sourceUrls: job.sourceUrls || [],
      assignedAuthorName: author.name,
      assignedAuthorSpecialty: author.specialties.join(', '),
      isReview,
      authorPlayedGame: isReview ? authorPlayedGame : false,
      generateImage: true,
    });

    // Validate generated draft
    const validation = validateArticleDraft(generated);
    if (!validation.isValid) {
      db.updateJob(jobId, {
        status: 'failed',
        errors: validation.errors,
        retryCount: (job.retryCount || 0) + 1,
      });
      db.addLog('error', `Pipeline Job ${job.slot} failed validation`, validation.errors.join('; '), job.id);
      return res.status(422).json({ error: 'Generated article failed validation', details: validation.errors });
    }

    // Use generated header image or fallback to suitable local asset by category
    const categoryCoverMap: Record<string, string> = {
      News: '/assets/gta6.jpg',
      Reviews: '/assets/fromsoft.jpg',
      'Indie Games': '/assets/indie.jpg',
      Hardware: '/assets/hardware.jpg',
      Guides: '/assets/elden_guide.jpg',
      Industry: '/assets/halo_dawn.jpg',
      Features: '/assets/hero_vista.jpg',
    };
    const coverImage = generated.coverImage || categoryCoverMap[job.category] || '/assets/hero_vista.jpg';
    const wordCount = countWords(generated.bodyMarkdown || '');

    // Create draft article
    const articleId = `art-pipe-${Date.now()}`;
    const newArticle: Article = {
      id: articleId,
      slug: (generated.headline || job.topicBrief)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      headline: generated.headline || job.topicBrief,
      summary: generated.summary || '',
      metaTitle: generated.metaTitle,
      metaDescription: generated.metaDescription,
      category: job.category,
      coverImage,
      coverImageAlt: generated.coverImageAlt,
      coverImageCaption:
        generated.coverImageCaption || `Check Respawn Editorial Coverage: ${job.topicBrief}`,
      authorId: author.id,
      authorName: generated.authorName || author.name,
      authorAvatar: author.avatar,
      bylineType: generated.bylineType || 'named_author',
      publishedAt: new Date().toISOString(),
      status: 'needs_review',
      bodyMarkdown: generated.bodyMarkdown || '',
      readTimeMinutes: generated.readTimeMinutes || Math.max(5, Math.round(wordCount / 200)),
      views: 0,
      commentsCount: 0,
      tags: generated.tags || [job.category, 'Gaming'],
      sources: generated.sources || [],
      review: generated.review,
      corrections: [],
      isDemoContent: false,
      editorialNotes: `Drafted via OpenAI pipeline (${wordCount} words) for Slot ${job.slot} (${job.scheduledTime}).`,
      generationMeta: generated.generationMeta,
    };

    db.createArticle(newArticle);

    // Update job status to 'needs_review'
    const updatedJob = db.updateJob(jobId, {
      status: 'needs_review',
      articleId: newArticle.id,
      errors: [],
    });

    db.addLog(
      'success',
      `Pipeline Job ${job.slot} successfully drafted and queued for review.`,
      `Article ID: ${newArticle.id}, Headline: "${newArticle.headline}"`,
      job.id,
      newArticle.id
    );

    res.json({ job: updatedJob, article: newArticle });
  } catch (err: any) {
    db.addLog('error', `Pipeline execution encountered exception: ${err.message}`);
    res.status(500).json({ error: err.message });
  }
});

// Retry Failed Pipeline Job (Admin only)
app.post('/api/pipeline/retry', requireAdmin, async (req, res) => {
  try {
    const { jobId } = req.body;
    const pipelineStatus = db.getPipelineStatus();
    const job = pipelineStatus.jobs.find((j) => j.id === jobId);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Reset status to proposed and run slot
    db.updateJob(jobId, {
      status: 'proposed',
      errors: [],
      retryCount: (job.retryCount || 0) + 1,
    });

    db.addLog('info', `Retrying Pipeline Job ${job.slot} (Attempt ${(job.retryCount || 0) + 1})`);
    res.json({ message: 'Retry initiated', job });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Editor Submit Custom Topic Brief with Sources (Admin only)
app.post('/api/pipeline/custom-brief', requireAdmin, async (req, res) => {
  try {
    const { topicBrief, category, sourceUrls = [], isReview = false, authorPlayedGame = true } = req.body;

    if (!topicBrief || topicBrief.trim().length < 10) {
      return res.status(400).json({ error: 'Topic brief must be at least 10 characters.' });
    }

    // Duplicate check
    const dupCheck = db.isDuplicateTopic(topicBrief);
    if (dupCheck.isDuplicate) {
      return res.status(400).json({
        error: `Duplicate detected: Topic brief closely matches existing coverage "${dupCheck.matchedTitle}".`,
      });
    }

    // Rotate and assign best author from 40 roster
    const author = db.rotateAssignAuthor(category as ArticleCategory, ['Featured', 'Breaking'], isReview);

    const today = db.getTodayDateStr();
    const pipeline = db.getPipelineStatus();
    const nextSlot = pipeline.jobs.length + 1;

    const newJob = {
      id: `job-${today}-custom-${Date.now()}`,
      date: today,
      slot: nextSlot,
      scheduledTime: `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      topicBrief,
      category: category as ArticleCategory,
      assignedAuthorId: author.id,
      assignedAuthorName: author.name,
      status: 'proposed' as const,
      sourceUrls,
      errors: [],
      retryCount: 0,
      isCustomBrief: true,
    };

    // Add to jobs
    db.addJob(newJob);

    db.addLog(
      'info',
      `Editor added custom topic brief: "${topicBrief}"`,
      `Assigned to: ${author.name} (${author.role}), Category: ${category}`
    );

    res.json({ success: true, job: newJob });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Publish Slot Directly (Admin only)
app.post('/api/pipeline/publish-slot', requireAdmin, (req, res) => {
  try {
    const { jobId } = req.body;
    const pipeline = db.getPipelineStatus();
    const job = pipeline.jobs.find((j) => j.id === jobId);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    if (job.articleId) {
      db.updateArticle(job.articleId, {
        status: 'published',
        publishedAt: new Date().toISOString(),
      });
    }

    const updatedJob = db.updateJob(jobId, {
      status: 'published',
      reviewApproved: true,
    });

    db.addLog('success', `Pipeline Job ${job.slot} published to Check Respawn homepage.`);
    res.json({ job: updatedJob });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get System Logs (Admin only)
app.get('/api/logs', requireAdmin, (req, res) => {
  try {
    const status = db.getPipelineStatus();
    res.json(status.logs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

function escapeHtmlAttr(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function serializeJsonLd(payload: Record<string, unknown>): string {
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

function clipSeoTitle(rawTitle: string): string {
  const clean = (rawTitle || '').replace(/\s+/g, ' ').trim();
  const suffix = ' | Check Respawn';
  if (!clean) return 'Check Respawn | Gaming News, Reviews & Guides';
  if (clean.toLowerCase().includes('check respawn')) {
    return clean.length <= 65 ? clean : `${clean.slice(0, 62).trimEnd()}...`;
  }
  const maxBody = 65 - suffix.length;
  if (clean.length <= maxBody) return `${clean}${suffix}`;
  const clipped = clean.slice(0, maxBody - 3).replace(/\s+\S*$/, '').trim();
  return `${clipped || clean.slice(0, maxBody - 3)}...${suffix}`;
}

function clipSeoDescription(rawDescription: string): string {
  const clean = (rawDescription || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= 160) return clean;
  const clipped = clean.slice(0, 157).replace(/\s+\S*$/, '').trim();
  return `${clipped || clean.slice(0, 157)}...`;
}

const SECTION_SEO_META: Record<string, { title: string; description: string }> = {
  '/news': {
    title: 'Gaming News & Breaking Updates | Check Respawn',
    description:
      'Track breaking gaming news, studio announcements, release windows, and verified industry reports from Check Respawn.',
  },
  '/reviews': {
    title: 'Honest Game Reviews & Scores | Check Respawn',
    description:
      'Explore hands-on video game reviews, clear pros and cons, performance notes, and 10-point verdicts on Check Respawn.',
  },
  '/indie-games': {
    title: 'Indie Games & Hidden Gems | Check Respawn',
    description:
      'Discover standout indie games, roguelikes, solo-developer hits, and creative showcases curated by Check Respawn.',
  },
  '/features': {
    title: 'Gaming Features & Deep Dives | Check Respawn',
    description:
      'Read long-form gaming essays, game design retrospectives, and technology deep dives from Check Respawn editors.',
  },
  '/guides': {
    title: 'Game Guides & Walkthroughs | Check Respawn',
    description:
      'Master tough bosses, optimal progression routes, and build tips with verified Check Respawn strategy guides.',
  },
  '/industry': {
    title: 'Game Industry Analysis & Trends | Check Respawn',
    description:
      'Follow studio reorganizations, engine shifts, platform strategies, and business trends across the video game industry.',
  },
  '/hardware': {
    title: 'Gaming Hardware, Consoles & GPUs | Check Respawn',
    description:
      'Read console teardowns, handheld comparisons, GPU architecture breakdowns, and real-world frame pacing analysis.',
  },
  '/authors': {
    title: 'Editorial Staff & Writers | Check Respawn',
    description:
      'Meet the 40 specialized gaming journalists, hardware editors, and accredited reviewers writing for Check Respawn.',
  },
  '/about': {
    title: 'About & Editorial Ethics Charter | Check Respawn',
    description:
      'Learn how Check Respawn verifies sources, discloses gameplay hours on reviews, and maintains independent editorial standards.',
  },
};

function injectSeoHtml(rawHtml: string, req: Request): string {
  const reqPath = (req.path || '/').replace(/\/+$/, '') || '/';
  const hostHeader = req.get('host');
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const origin = (
    process.env.APP_URL ||
    (hostHeader ? `${proto}://${hostHeader}` : 'https://checkrespawn.com')
  ).replace(/\/+$/, '');
  const canonicalUrl = `${origin}${reqPath === '/' ? '' : reqPath}`;

  let title = 'Check Respawn | Gaming News, Reviews & Guides';
  let description =
    'Read honest game reviews, breaking gaming news, indie spotlights, hardware deep dives, and walkthrough guides on Check Respawn.';
  let ogType = 'website';
  let imageUrl = `${origin}/assets/hero_vista.jpg`;
  let imageAlt = 'Check Respawn editorial gaming news, reviews, and guides banner';
  let extraHeadTags = '';
  let jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Check Respawn',
    description,
    url: origin,
  };

  if (reqPath === '/admin') {
    title = 'Editorial Admin Portal | Check Respawn';
    description = 'Private editorial pipeline dashboard for Check Respawn.';
    extraHeadTags = '<meta name="robots" content="noindex, nofollow" />';
  } else if (reqPath.startsWith('/article/')) {
    const slug = decodeURIComponent(reqPath.slice('/article/'.length));
    const article = db.getArticleBySlugOrId(slug);
    if (article && article.status === 'published') {
      title = clipSeoTitle(article.metaTitle || article.headline);
      description = clipSeoDescription(
        article.metaDescription ||
          article.summary ||
          `${article.headline} — read full ${article.category} coverage on Check Respawn.`
      );
      ogType = 'article';
      imageUrl = article.coverImage?.startsWith('http')
        ? article.coverImage
        : `${origin}${article.coverImage || '/assets/hero_vista.jpg'}`;
      imageAlt =
        article.coverImageAlt ||
        article.coverImageCaption ||
        `${article.category} editorial artwork for ${article.headline}`;
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': article.review ? 'Review' : 'NewsArticle',
        headline: article.headline,
        description,
        image: [imageUrl],
        datePublished: article.publishedAt,
        dateModified: article.updatedAt || article.publishedAt,
        author: {
          '@type': 'Person',
          name: article.authorName,
        },
        publisher: {
          '@type': 'Organization',
          name: 'Check Respawn',
        },
        articleSection: article.category,
        keywords: (article.tags || []).join(', '),
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        ...(article.review
          ? {
              reviewRating: {
                '@type': 'Rating',
                ratingValue: article.review.score,
                bestRating: 10,
                worstRating: 1,
              },
            }
          : {}),
      };
    }
  } else if (SECTION_SEO_META[reqPath.toLowerCase()]) {
    const sectionMeta = SECTION_SEO_META[reqPath.toLowerCase()];
    title = sectionMeta.title;
    description = sectionMeta.description;
  }

  let html = rawHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlText(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtmlAttr(description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtmlAttr(ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtmlAttr(imageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(imageAlt)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtmlAttr(imageUrl)}" />`
  );
  html = html.replace(
    /<script id="checkrespawn-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="checkrespawn-jsonld" type="application/ld+json">${serializeJsonLd(jsonLd)}</script>`
  );

  if (extraHeadTags) {
    html = html.replace('</head>', `  ${extraHeadTags}\n  </head>`);
  }

  return html;
}

// --- Vite Middleware Integration ---
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/assets/') ||
        path.extname(req.path) !== ''
      ) {
        return next();
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const seoHtml = injectSeoHtml(transformed, req);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(seoHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      const template = fs.readFileSync(indexPath, 'utf-8');
      const seoHtml = injectSeoHtml(template, req);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(seoHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Check Respawn] Server active on http://0.0.0.0:${PORT}`);
    startDailyPublishingScheduler();
  });
}

start();
