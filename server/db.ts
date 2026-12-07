import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import {
  Article,
  Author,
  PipelineJob,
  PublishingLog,
  ArticleCategory,
  DailyPipelineStatus,
  ReviewDetails,
  SourceLink,
  Correction,
} from '../src/types.js';
import { INITIAL_AUTHORS } from './authors_seed.js';
import { INITIAL_ARTICLES } from './articles_seed.js';

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const SQLITE_DB_FILE = path.join(DATA_DIR, 'check_respawn.sqlite');
const LEGACY_JSON_FILE = path.join(DATA_DIR, 'check_respawn_db.json');

interface AdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

interface LegacyDatabaseSchema {
  articles?: Article[];
  authors?: Author[];
  pipelineJobs?: PipelineJob[];
  logs?: PublishingLog[];
  adminCredential?: AdminCredential;
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function buildDefaultMetaTitle(headline: string, review?: ReviewDetails): string {
  const clean = (headline || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'Check Respawn | Gaming News, Reviews & Guides';
  if (review && typeof review.score === 'number') {
    const scoreTag = `(${review.score.toFixed(1)}/10)`;
    if (!clean.includes('/10') && clean.length + scoreTag.length + 1 <= 52) {
      return `${clean} ${scoreTag}`;
    }
  }
  if (clean.length <= 50) return clean;
  const clipped = clean.slice(0, 47).replace(/\s+\S*$/, '').trim();
  return `${clipped || clean.slice(0, 47)}...`;
}

function buildDefaultMetaDescription(summary: string, headline: string, category: string): string {
  const base = (summary || `${headline} — read full ${category} coverage on Check Respawn.`)
    .replace(/\s+/g, ' ')
    .trim();
  if (base.length <= 158) return base;
  const clipped = base.slice(0, 155).replace(/\s+\S*$/, '').trim();
  return `${clipped || base.slice(0, 155)}...`;
}

function buildDefaultCoverAlt(article: Partial<Article>): string {
  if (article.coverImageAlt && article.coverImageAlt.trim()) {
    return article.coverImageAlt.trim();
  }
  if (article.coverImageCaption && article.coverImageCaption.trim()) {
    return article.coverImageCaption.trim();
  }
  return `${article.category || 'Gaming'} editorial artwork for ${article.headline || 'Check Respawn story'}`;
}

function slugifyText(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 110) || `story-${Date.now()}`
  );
}

class Database {
  private sqlite!: DatabaseSync;

  constructor() {
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    this.sqlite = new DatabaseSync(SQLITE_DB_FILE);
    this.sqlite.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS articles (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        headline TEXT NOT NULL,
        summary TEXT NOT NULL,
        meta_title TEXT,
        meta_description TEXT,
        category TEXT NOT NULL,
        cover_image TEXT NOT NULL,
        cover_image_alt TEXT,
        cover_image_caption TEXT,
        author_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_avatar TEXT,
        byline_type TEXT NOT NULL DEFAULT 'named_author',
        published_at TEXT NOT NULL,
        updated_at TEXT,
        status TEXT NOT NULL DEFAULT 'published',
        scheduled_for TEXT,
        body_markdown TEXT NOT NULL,
        read_time_minutes INTEGER NOT NULL DEFAULT 6,
        views INTEGER NOT NULL DEFAULT 0,
        comments_count INTEGER NOT NULL DEFAULT 0,
        trending INTEGER NOT NULL DEFAULT 0,
        featured INTEGER NOT NULL DEFAULT 0,
        popular_rank INTEGER,
        is_demo_content INTEGER NOT NULL DEFAULT 0,
        editorial_notes TEXT,
        tags_json TEXT NOT NULL DEFAULT '[]',
        sources_json TEXT NOT NULL DEFAULT '[]',
        review_json TEXT,
        corrections_json TEXT NOT NULL DEFAULT '[]',
        generation_meta_json TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
      CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
      CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
      CREATE INDEX IF NOT EXISTS idx_articles_published_at ON articles(published_at DESC);

      CREATE TABLE IF NOT EXISTS authors (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        avatar TEXT NOT NULL,
        role TEXT NOT NULL,
        bio TEXT NOT NULL,
        specialties_json TEXT NOT NULL DEFAULT '[]',
        permissions_json TEXT NOT NULL DEFAULT '{}',
        total_articles INTEGER NOT NULL DEFAULT 0,
        last_assigned_at TEXT NOT NULL DEFAULT '',
        articles_assigned_today INTEGER NOT NULL DEFAULT 0,
        twitter_handle TEXT,
        discord_handle TEXT
      );

      CREATE TABLE IF NOT EXISTS pipeline_jobs (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        slot INTEGER NOT NULL,
        scheduled_time TEXT NOT NULL,
        topic_brief TEXT NOT NULL,
        category TEXT NOT NULL,
        assigned_author_id TEXT NOT NULL,
        assigned_author_name TEXT,
        status TEXT NOT NULL,
        article_id TEXT,
        source_urls_json TEXT NOT NULL DEFAULT '[]',
        errors_json TEXT NOT NULL DEFAULT '[]',
        retry_count INTEGER NOT NULL DEFAULT 0,
        last_run_at TEXT,
        review_approved INTEGER NOT NULL DEFAULT 0,
        is_custom_brief INTEGER NOT NULL DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS idx_pipeline_jobs_date ON pipeline_jobs(date, slot);

      CREATE TABLE IF NOT EXISTS publishing_logs (
        id TEXT PRIMARY KEY,
        timestamp TEXT NOT NULL,
        level TEXT NOT NULL,
        job_id TEXT,
        article_id TEXT,
        message TEXT NOT NULL,
        details TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_publishing_logs_ts ON publishing_logs(timestamp DESC);

      CREATE TABLE IF NOT EXISTS admin_credentials (
        id INTEGER PRIMARY KEY CHECK (id = 1), salt TEXT NOT NULL, hash TEXT NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS game_submissions (
        id TEXT PRIMARY KEY, game_title TEXT NOT NULL, developer TEXT NOT NULL, platform TEXT NOT NULL, genre TEXT NOT NULL, release_date TEXT, website TEXT, trailer_url TEXT, contact_email TEXT, description TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL
      );
    `);

    const countRow = this.sqlite
      .prepare('SELECT COUNT(*) as cnt FROM articles')
      .get() as { cnt: number };
    const authorCountRow = this.sqlite
      .prepare('SELECT COUNT(*) as cnt FROM authors')
      .get() as { cnt: number };

    if (countRow.cnt === 0 && authorCountRow.cnt === 0) {
      if (fs.existsSync(LEGACY_JSON_FILE)) {
        this.migrateFromLegacyJson();
      } else {
        this.seedFreshDatabase();
      }
    }

    // Ensure all initial authors exist
    this.syncAuthorsFromSeed();

    // Insert missing category seeds, upgrade shorter seed bodies, normalize images, and backfill SEO fields
    this.syncArticlesAndSeo();

    // Ensure today's 10-slot editorial pipeline exists
    this.ensureTodayPipeline();
  }

  private runTransaction(fn: () => void) {
    this.sqlite.exec('BEGIN IMMEDIATE');
    try {
      fn();
      this.sqlite.exec('COMMIT');
    } catch (err) {
      this.sqlite.exec('ROLLBACK');
      throw err;
    }
  }

  private migrateFromLegacyJson() {
    try {
      const raw = fs.readFileSync(LEGACY_JSON_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as LegacyDatabaseSchema;
      this.runTransaction(() => {
        for (const author of parsed.authors || INITIAL_AUTHORS) {
          this.upsertAuthorInternal(author);
        }
        for (const article of parsed.articles || INITIAL_ARTICLES) {
          this.insertOrReplaceArticleInternal(article);
        }
        for (const job of parsed.pipelineJobs || []) {
          this.insertOrIgnoreJobInternal(job);
        }
        for (const log of parsed.logs || []) {
          this.sqlite
            .prepare(
              `INSERT OR IGNORE INTO publishing_logs (id, timestamp, level, job_id, article_id, message, details)
               VALUES (?, ?, ?, ?, ?, ?, ?)`
            )
            .run(
              log.id,
              log.timestamp,
              log.level,
              log.jobId ?? null,
              log.articleId ?? null,
              log.message,
              log.details ?? null
            );
        }
        if (parsed.adminCredential?.salt && parsed.adminCredential?.hash) {
          this.sqlite
            .prepare(
              `INSERT OR IGNORE INTO admin_credentials (id, salt, hash, created_at)
               VALUES (1, ?, ?, ?)`
            )
            .run(
              parsed.adminCredential.salt,
              parsed.adminCredential.hash,
              parsed.adminCredential.createdAt || new Date().toISOString()
            );
        }
      });

      this.addLog(
        'info',
        'Migrated Check Respawn datastore into local SQLite database (server/data/check_respawn.sqlite).'
      );
    } catch (err) {
      console.error('Failed to migrate legacy JSON database, seeding fresh SQLite store:', err);
      this.seedFreshDatabase();
    }
  }

  private seedFreshDatabase() {
    this.runTransaction(() => {
      for (const author of INITIAL_AUTHORS) {
        this.upsertAuthorInternal(author);
      }
      for (const article of INITIAL_ARTICLES) {
        this.insertOrReplaceArticleInternal(article);
      }
      this.sqlite
        .prepare(
          `INSERT OR IGNORE INTO publishing_logs (id, timestamp, level, job_id, article_id, message, details)
           VALUES (?, ?, ?, NULL, NULL, ?, NULL)`
        )
        .run(
          `log-${Date.now()}`,
          new Date().toISOString(),
          'info',
          'SQLite database initialized with Check Respawn core seed data (40 authors, full category catalog).'
        );
    });
  }

  private syncAuthorsFromSeed() {
    const insertStmt = this.sqlite.prepare(`
      INSERT OR IGNORE INTO authors (
        id, name, slug, avatar, role, bio, specialties_json, permissions_json,
        total_articles, last_assigned_at, articles_assigned_today, twitter_handle, discord_handle
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    this.runTransaction(() => {
      for (const author of INITIAL_AUTHORS) {
        insertStmt.run(
          author.id,
          author.name,
          author.slug,
          author.avatar,
          author.role,
          author.bio,
          JSON.stringify(author.specialties || []),
          JSON.stringify(author.permissions || {}),
          author.totalArticles || 0,
          author.lastAssignedAt || '',
          author.articlesAssignedToday || 0,
          author.twitterHandle ?? null,
          author.discordHandle ?? null
        );
      }
    });
  }

  private resolveUniqueSlug(candidateSlug: string, excludeId?: string): string {
    const base = slugifyText(candidateSlug);
    let slug = base;
    let counter = 2;
    const checkStmt = this.sqlite.prepare(
      'SELECT id FROM articles WHERE slug = ? AND id != ?'
    );
    while (checkStmt.get(slug, excludeId || '')) {
      slug = `${base}-${counter++}`;
    }
    return slug;
  }

  private syncArticlesAndSeo() {
    const countWords = (text: string) =>
      text ? text.trim().split(/\s+/).filter(Boolean).length : 0;

    this.runTransaction(() => {
      // 1. Insert any newly added seed articles (e.g., art-9..art-18)
      const existsStmt = this.sqlite.prepare('SELECT id FROM articles WHERE id = ?');
      for (const seed of INITIAL_ARTICLES) {
        if (!existsStmt.get(seed.id)) {
          const safeSeed: Article = {
            ...seed,
            slug: this.resolveUniqueSlug(seed.slug || seed.headline, seed.id),
            coverImage: this.resolveCoverImageForArticle(seed),
            metaTitle: seed.metaTitle || buildDefaultMetaTitle(seed.headline, seed.review),
            metaDescription:
              seed.metaDescription ||
              buildDefaultMetaDescription(seed.summary, seed.headline, seed.category),
            coverImageAlt: seed.coverImageAlt || buildDefaultCoverAlt(seed),
          };
          this.insertOrReplaceArticleInternal(safeSeed);
        }
      }

      // 2. Sync existing rows for image repairs, long-form seed upgrades, and SEO metadata backfill
      const allRows = this.sqlite.prepare('SELECT * FROM articles').all() as Record<string, unknown>[];
      const updateStmt = this.sqlite.prepare(`
        UPDATE articles
        SET cover_image = ?,
            body_markdown = ?,
            read_time_minutes = ?,
            meta_title = ?,
            meta_description = ?,
            cover_image_alt = ?
        WHERE id = ?
      `);

      for (const row of allRows) {
        const article = this.rowToArticle(row);
        const seed = INITIAL_ARTICLES.find((s) => s.id === article.id);

        const resolvedImage = this.resolveCoverImageForArticle(article);
        let nextBody = article.bodyMarkdown;
        let nextReadTime = article.readTimeMinutes;

        if (seed) {
          const currentWords = countWords(article.bodyMarkdown || '');
          const seedWords = countWords(seed.bodyMarkdown || '');
          if (seedWords > currentWords + 100) {
            nextBody = seed.bodyMarkdown;
            nextReadTime = Math.max(6, Math.round(seedWords / 200));
          }
        }

        const nextMetaTitle =
          article.metaTitle ||
          seed?.metaTitle ||
          buildDefaultMetaTitle(article.headline, article.review);

        const nextMetaDescription =
          article.metaDescription ||
          seed?.metaDescription ||
          buildDefaultMetaDescription(article.summary, article.headline, article.category);

        const nextCoverAlt =
          article.coverImageAlt ||
          seed?.coverImageAlt ||
          buildDefaultCoverAlt(article);

        if (
          resolvedImage !== article.coverImage ||
          nextBody !== article.bodyMarkdown ||
          nextReadTime !== article.readTimeMinutes ||
          nextMetaTitle !== article.metaTitle ||
          nextMetaDescription !== article.metaDescription ||
          nextCoverAlt !== article.coverImageAlt
        ) {
          updateStmt.run(
            resolvedImage,
            nextBody,
            nextReadTime,
            nextMetaTitle,
            nextMetaDescription,
            nextCoverAlt,
            article.id
          );
        }
      }
    });
  }

  private resolveCoverImageForArticle(article: Partial<Article>): string {
    const publicDir = path.join(process.cwd(), 'public');
    const seeded = INITIAL_ARTICLES.find((a) => a.id === article.id);

    const isValidLocalAsset = (imgPath?: string): boolean => {
      if (!imgPath || !imgPath.startsWith('/assets/')) return false;
      const resolvedPublic = path.resolve(publicDir);
      const diskPath = path.resolve(publicDir, imgPath.replace(/^\//, ''));
      if (!diskPath.startsWith(resolvedPublic + path.sep)) return false;
      return fs.existsSync(diskPath);
    };

    if (
      seeded &&
      (!article.coverImage ||
        article.coverImage.includes('images.unsplash.com') ||
        !isValidLocalAsset(article.coverImage))
    ) {
      if (isValidLocalAsset(seeded.coverImage)) {
        return seeded.coverImage;
      }
    }

    if (article.coverImage) {
      if (article.coverImage.startsWith('/assets/')) {
        if (isValidLocalAsset(article.coverImage)) {
          return article.coverImage;
        }
      } else if (!article.coverImage.includes('images.unsplash.com')) {
        return article.coverImage;
      }
    }

    const categoryMap: Record<string, string> = {
      News: '/assets/gta6.jpg',
      Reviews: '/assets/fromsoft.jpg',
      'Indie Games': '/assets/indie.jpg',
      Hardware: '/assets/hardware.jpg',
      Guides: '/assets/elden_guide.jpg',
      Industry: '/assets/halo_dawn.jpg',
      Features: '/assets/hero_vista.jpg',
    };

    const fallback = (article.category && categoryMap[article.category]) || '/assets/hero_vista.jpg';
    return isValidLocalAsset(fallback) ? fallback : '/assets/hero_vista.jpg';
  }

  private insertOrReplaceArticleInternal(article: Article) {
    this.sqlite
      .prepare(
        `INSERT OR REPLACE INTO articles (
          id, slug, headline, summary, meta_title, meta_description, category,
          cover_image, cover_image_alt, cover_image_caption, author_id, author_name,
          author_avatar, byline_type, published_at, updated_at, status, scheduled_for,
          body_markdown, read_time_minutes, views, comments_count, trending, featured,
          popular_rank, is_demo_content, editorial_notes, tags_json, sources_json,
          review_json, corrections_json, generation_meta_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        article.id,
        article.slug,
        article.headline,
        article.summary,
        article.metaTitle ?? null,
        article.metaDescription ?? null,
        article.category,
        article.coverImage,
        article.coverImageAlt ?? null,
        article.coverImageCaption ?? null,
        article.authorId,
        article.authorName,
        article.authorAvatar ?? null,
        article.bylineType || 'named_author',
        article.publishedAt,
        article.updatedAt ?? null,
        article.status || 'published',
        article.scheduledFor ?? null,
        article.bodyMarkdown,
        article.readTimeMinutes ?? 6,
        article.views ?? 0,
        article.commentsCount ?? 0,
        article.trending ? 1 : 0,
        article.featured ? 1 : 0,
        article.popularRank ?? null,
        article.isDemoContent ? 1 : 0,
        article.editorialNotes ?? null,
        JSON.stringify(article.tags || []),
        JSON.stringify(article.sources || []),
        article.review ? JSON.stringify(article.review) : null,
        JSON.stringify(article.corrections || []),
        article.generationMeta ? JSON.stringify(article.generationMeta) : null
      );
  }

  private upsertAuthorInternal(author: Author) {
    this.sqlite
      .prepare(
        `INSERT OR REPLACE INTO authors (
          id, name, slug, avatar, role, bio, specialties_json, permissions_json,
          total_articles, last_assigned_at, articles_assigned_today, twitter_handle, discord_handle
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        author.id,
        author.name,
        author.slug,
        author.avatar,
        author.role,
        author.bio,
        JSON.stringify(author.specialties || []),
        JSON.stringify(author.permissions || {}),
        author.totalArticles || 0,
        author.lastAssignedAt || '',
        author.articlesAssignedToday || 0,
        author.twitterHandle ?? null,
        author.discordHandle ?? null
      );
  }

  private insertOrIgnoreJobInternal(job: PipelineJob) {
    this.sqlite
      .prepare(
        `INSERT OR IGNORE INTO pipeline_jobs (
          id, date, slot, scheduled_time, topic_brief, category,
          assigned_author_id, assigned_author_name, status, article_id,
          source_urls_json, errors_json, retry_count, last_run_at,
          review_approved, is_custom_brief
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        job.id,
        job.date,
        job.slot,
        job.scheduledTime,
        job.topicBrief,
        job.category,
        job.assignedAuthorId,
        job.assignedAuthorName ?? null,
        job.status,
        job.articleId ?? null,
        JSON.stringify(job.sourceUrls || []),
        JSON.stringify(job.errors || []),
        job.retryCount || 0,
        job.lastRunAt ?? null,
        job.reviewApproved ? 1 : 0,
        job.isCustomBrief ? 1 : 0
      );
  }

  private rowToArticle(row: Record<string, unknown>): Article {
    return {
      id: String(row.id),
      slug: String(row.slug),
      headline: String(row.headline),
      summary: String(row.summary),
      metaTitle: row.meta_title ? String(row.meta_title) : undefined,
      metaDescription: row.meta_description ? String(row.meta_description) : undefined,
      category: String(row.category) as ArticleCategory,
      coverImage: String(row.cover_image),
      coverImageAlt: row.cover_image_alt ? String(row.cover_image_alt) : undefined,
      coverImageCaption: row.cover_image_caption ? String(row.cover_image_caption) : undefined,
      authorId: String(row.author_id),
      authorName: String(row.author_name),
      authorAvatar: row.author_avatar ? String(row.author_avatar) : undefined,
      bylineType: (row.byline_type === 'ai_editorial' ? 'ai_editorial' : 'named_author'),
      publishedAt: String(row.published_at),
      updatedAt: row.updated_at ? String(row.updated_at) : undefined,
      status: String(row.status) as Article['status'],
      scheduledFor: row.scheduled_for ? String(row.scheduled_for) : undefined,
      bodyMarkdown: String(row.body_markdown),
      readTimeMinutes: Number(row.read_time_minutes || 6),
      views: Number(row.views || 0),
      commentsCount: Number(row.comments_count || 0),
      trending: Boolean(row.trending),
      featured: Boolean(row.featured),
      popularRank: row.popular_rank !== null && row.popular_rank !== undefined ? Number(row.popular_rank) : undefined,
      tags: safeJsonParse<string[]>(row.tags_json, []),
      sources: safeJsonParse<SourceLink[]>(row.sources_json, []),
      review: row.review_json ? safeJsonParse<ReviewDetails | undefined>(row.review_json, undefined) : undefined,
      corrections: safeJsonParse<Correction[]>(row.corrections_json, []),
      isDemoContent: Boolean(row.is_demo_content),
      editorialNotes: row.editorial_notes ? String(row.editorial_notes) : undefined,
      generationMeta: row.generation_meta_json
        ? safeJsonParse<Article['generationMeta']>(row.generation_meta_json, undefined)
        : undefined,
    };
  }

  private rowToAuthor(row: Record<string, unknown>): Author {
    return {
      id: String(row.id),
      name: String(row.name),
      slug: String(row.slug),
      avatar: String(row.avatar),
      role: String(row.role),
      bio: String(row.bio),
      specialties: safeJsonParse<string[]>(row.specialties_json, []),
      permissions: safeJsonParse<Author['permissions']>(row.permissions_json, {
        canPublishReviews: false,
        canPublishNews: true,
        canEditOthers: false,
        isApprovedReviewer: false,
      }),
      totalArticles: Number(row.total_articles || 0),
      lastAssignedAt: String(row.last_assigned_at || ''),
      articlesAssignedToday: Number(row.articles_assigned_today || 0),
      twitterHandle: row.twitter_handle ? String(row.twitter_handle) : undefined,
      discordHandle: row.discord_handle ? String(row.discord_handle) : undefined,
    };
  }

  private rowToJob(row: Record<string, unknown>): PipelineJob {
    return {
      id: String(row.id),
      date: String(row.date),
      slot: Number(row.slot),
      scheduledTime: String(row.scheduled_time),
      topicBrief: String(row.topic_brief),
      category: String(row.category) as ArticleCategory,
      assignedAuthorId: String(row.assigned_author_id),
      assignedAuthorName: row.assigned_author_name ? String(row.assigned_author_name) : undefined,
      status: String(row.status) as PipelineJob['status'],
      articleId: row.article_id ? String(row.article_id) : undefined,
      sourceUrls: safeJsonParse<string[]>(row.source_urls_json, []),
      errors: safeJsonParse<string[]>(row.errors_json, []),
      retryCount: Number(row.retry_count || 0),
      lastRunAt: row.last_run_at ? String(row.last_run_at) : undefined,
      reviewApproved: Boolean(row.review_approved),
      isCustomBrief: Boolean(row.is_custom_brief),
    };
  }

  private rowToLog(row: Record<string, unknown>): PublishingLog {
    return {
      id: String(row.id),
      timestamp: String(row.timestamp),
      level: String(row.level) as PublishingLog['level'],
      jobId: row.job_id ? String(row.job_id) : undefined,
      articleId: row.article_id ? String(row.article_id) : undefined,
      message: String(row.message),
      details: row.details ? String(row.details) : undefined,
    };
  }

  public getTodayDateStr(): string {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }

  // Author Rotation Algorithm
  public rotateAssignAuthor(
    category: ArticleCategory,
    tags: string[] = [],
    isReview: boolean = false
  ): Author {
    const allAuthors = this.getAuthors();

    let eligible = allAuthors.filter((a) => {
      if (isReview) {
        return a.permissions.canPublishReviews;
      }
      return a.permissions.canPublishNews;
    });

    if (eligible.length === 0) {
      eligible = [...allAuthors];
    }

    const scored = eligible.map((author) => {
      let specialtyScore = 0;
      const lowerSpecs = author.specialties.map((s) => s.toLowerCase());
      const lowerCat = category.toLowerCase();

      if (lowerSpecs.some((s) => s.includes(lowerCat) || lowerCat.includes(s))) {
        specialtyScore += 5;
      }

      for (const tag of tags) {
        const lowerTag = tag.toLowerCase();
        if (lowerSpecs.some((s) => s.includes(lowerTag) || lowerTag.includes(s))) {
          specialtyScore += 3;
        }
      }

      const assignedTodayPenalty = (author.articlesAssignedToday || 0) * 10;
      const lastAssignedTime = new Date(author.lastAssignedAt || 0).getTime();
      const hoursSinceLastAssigned = (Date.now() - lastAssignedTime) / (1000 * 60 * 60);
      const freshnessBonus = Math.min(hoursSinceLastAssigned * 0.5, 10);

      const netScore = specialtyScore + freshnessBonus - assignedTodayPenalty;

      return {
        author,
        netScore,
        assignedToday: author.articlesAssignedToday || 0,
      };
    });

    scored.sort((a, b) => {
      if (a.assignedToday !== b.assignedToday) {
        return a.assignedToday - b.assignedToday;
      }
      return b.netScore - a.netScore;
    });

    const chosen = scored[0].author;
    chosen.articlesAssignedToday = (chosen.articlesAssignedToday || 0) + 1;
    chosen.totalArticles = (chosen.totalArticles || 0) + 1;
    chosen.lastAssignedAt = new Date().toISOString();

    this.sqlite
      .prepare(
        `UPDATE authors
         SET articles_assigned_today = ?, total_articles = ?, last_assigned_at = ?
         WHERE id = ?`
      )
      .run(
        chosen.articlesAssignedToday,
        chosen.totalArticles,
        chosen.lastAssignedAt,
        chosen.id
      );

    return chosen;
  }

  // Pipeline Management
  public ensureTodayPipeline() {
    const today = this.getTodayDateStr();
    const existingCount = this.sqlite
      .prepare('SELECT COUNT(*) as cnt FROM pipeline_jobs WHERE date = ?')
      .get(today) as { cnt: number };

    if (existingCount.cnt === 0) {
      const times = [
        '08:00 AM',
        '09:30 AM',
        '11:00 AM',
        '12:30 PM',
        '02:00 PM',
        '03:30 PM',
        '05:00 PM',
        '06:30 PM',
        '08:00 PM',
        '09:30 PM',
      ];

      const defaultTopics: {
        brief: string;
        category: ArticleCategory;
        sources: string[];
        isReview?: boolean;
      }[] = [
        {
          brief: 'Steam Next Fest October Highlights: 5 Breakthrough Demos You Must Play',
          category: 'Indie Games',
          sources: ['https://store.steampowered.com/sale/nextfest', 'https://example.com/indie-roundup'],
        },
        {
          brief: 'Sony PlayStation 6 Architecture: Leaked Custom AMD APU Specifications and Ray Tracing Targets',
          category: 'Hardware',
          sources: ['https://example.com/amd-console-soc-leaks', 'https://example.com/digital-foundry-speculation'],
        },
        {
          brief: 'Witcher 4 Polaris Development Update: Unreal Engine 5 Crowd AI and Quest Rigidity',
          category: 'News',
          sources: ['https://example.com/cdpr-investor-briefing-q3', 'https://example.com/unreal-engine-cdpr-talk'],
        },
        {
          brief: 'Neon Horizon: Combat Tactics & Cyberware Optimization Review',
          category: 'Reviews',
          sources: ['https://example.com/neon-horizon-official-kit'],
          isReview: true,
        },
        {
          brief: 'Why Physical Game Media Still Matters in an All-Digital Ecosystem',
          category: 'Features',
          sources: ['https://example.com/era-physical-sales-data', 'https://example.com/video-game-history-foundation-report'],
        },
        {
          brief: 'Monster Hunter Wilds: Complete Weapon Mastery & Focus Mode Guide',
          category: 'Guides',
          sources: ['https://example.com/capcom-wilds-demo-notes'],
        },
        {
          brief: 'Xbox Game Pass Lineup for Late September: Day-One Additions and Departures',
          category: 'Industry',
          sources: ['https://news.xbox.com/gamepass-updates', 'https://example.com/subscription-trends'],
        },
        {
          brief: 'Hollow Knight: Silksong SteamDB Depot Updates Spark Renewed Community Hype',
          category: 'News',
          sources: ['https://steamdb.info/app/1030300/history/', 'https://example.com/team-cherry-trademark-updates'],
        },
        {
          brief: 'Aethelgard Chronicle: Tactical Roguelite In-Depth Review',
          category: 'Reviews',
          sources: ['https://example.com/aethelgard-press-build'],
          isReview: true,
        },
        {
          brief: 'How Ray Traced Audio is Revolutionizing Horror Game Immersion',
          category: 'Features',
          sources: ['https://example.com/binaural-acoustics-paper', 'https://example.com/unreal-audio-subsystem'],
        },
      ];

      for (let i = 0; i < 10; i++) {
        const topic = defaultTopics[i];
        const assignedAuthor = this.rotateAssignAuthor(
          topic.category,
          ['Next-Gen', 'Editorial'],
          topic.isReview
        );

        this.insertOrIgnoreJobInternal({
          id: `job-${today}-${i + 1}`,
          date: today,
          slot: i + 1,
          scheduledTime: times[i],
          topicBrief: topic.brief,
          category: topic.category,
          assignedAuthorId: assignedAuthor.id,
          assignedAuthorName: assignedAuthor.name,
          status: i < 3 ? 'scheduled' : i < 6 ? 'needs_review' : 'proposed',
          sourceUrls: topic.sources,
          errors: [],
          retryCount: 0,
          reviewApproved: i < 3,
        });
      }

      this.addLog(
        'info',
        `Initialized daily 10-slot publication pipeline for ${today} with rotated author assignments.`
      );
    }
  }

  // Duplicate Check
  public isDuplicateTopic(
    titleOrBrief: string,
    excludeJobId?: string
  ): { isDuplicate: boolean; matchedTitle?: string } {
    const clean = titleOrBrief.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
    const words = clean.split(/\s+/).filter((w) => w.length > 3);

    const headlines = this.sqlite
      .prepare('SELECT headline FROM articles')
      .all() as { headline: string }[];

    for (const row of headlines) {
      const artClean = row.headline.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
      if (clean === artClean) {
        return { isDuplicate: true, matchedTitle: row.headline };
      }
      const artWords = new Set(artClean.split(/\s+/).filter((w) => w.length > 3));
      if (words.length >= 3) {
        const matchingWords = words.filter((w) => artWords.has(w));
        if (matchingWords.length / words.length > 0.7) {
          return { isDuplicate: true, matchedTitle: row.headline };
        }
      }
    }

    const jobs = this.sqlite
      .prepare('SELECT id, topic_brief FROM pipeline_jobs')
      .all() as { id: string; topic_brief: string }[];

    for (const job of jobs) {
      if (job.id === excludeJobId) continue;
      const jobClean = job.topic_brief.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
      if (clean === jobClean) {
        return { isDuplicate: true, matchedTitle: job.topic_brief };
      }
    }

    return { isDuplicate: false };
  }

  // Articles API
  public getArticles(filters?: {
    category?: string;
    status?: string;
    authorId?: string;
    search?: string;
    limit?: number;
    offset?: number;
    featured?: boolean;
    trending?: boolean;
  }): { articles: Article[]; total: number } {
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    const effectiveStatus = filters?.status || 'published';
    conditions.push('status = ?');
    params.push(effectiveStatus);

    if (filters?.category && filters.category !== 'All') {
      conditions.push('LOWER(category) = LOWER(?)');
      params.push(filters.category.trim());
    }

    if (filters?.authorId) {
      conditions.push('author_id = ?');
      params.push(filters.authorId);
    }

    if (filters?.featured !== undefined) {
      conditions.push('featured = ?');
      params.push(filters.featured ? 1 : 0);
    }

    if (filters?.trending !== undefined) {
      conditions.push('trending = ?');
      params.push(filters.trending ? 1 : 0);
    }

    if (filters?.search && filters.search.trim().length > 0) {
      const likeTerm = `%${filters.search.toLowerCase().trim()}%`;
      conditions.push(
        '(LOWER(headline) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(author_name) LIKE ? OR LOWER(tags_json) LIKE ?)'
      );
      params.push(likeTerm, likeTerm, likeTerm, likeTerm);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRow = this.sqlite
      .prepare(`SELECT COUNT(*) as cnt FROM articles ${whereClause}`)
      .get(...params) as { cnt: number };

    const safeLimit = Math.min(Math.max(Number(filters?.limit || 50), 1), 200);
    const safeOffset = Math.max(Number(filters?.offset || 0), 0);

    const rows = this.sqlite
      .prepare(
        `SELECT * FROM articles ${whereClause}
         ORDER BY published_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(...params, safeLimit, safeOffset) as Record<string, unknown>[];

    return {
      articles: rows.map((r) => this.rowToArticle(r)),
      total: Number(countRow.cnt || 0),
    };
  }

  public getArticleBySlugOrId(identifier: string): Article | undefined {
    const row = this.sqlite
      .prepare('SELECT * FROM articles WHERE slug = ? OR id = ? LIMIT 1')
      .get(identifier, identifier) as Record<string, unknown> | undefined;
    return row ? this.rowToArticle(row) : undefined;
  }

  public createArticle(article: Article): Article {
    const prepared: Article = {
      ...article,
      id: article.id || `art-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      slug: this.resolveUniqueSlug(article.slug || article.headline, article.id),
      coverImage: this.resolveCoverImageForArticle(article),
      metaTitle:
        article.metaTitle || buildDefaultMetaTitle(article.headline, article.review),
      metaDescription:
        article.metaDescription ||
        buildDefaultMetaDescription(article.summary, article.headline, article.category),
      coverImageAlt: article.coverImageAlt || buildDefaultCoverAlt(article),
      tags: article.tags || [article.category, 'Gaming'],
      sources: article.sources || [],
      corrections: article.corrections || [],
      publishedAt: article.publishedAt || new Date().toISOString(),
    };

    this.insertOrReplaceArticleInternal(prepared);
    this.addLog(
      'info',
      `Created article: "${prepared.headline}" (${prepared.status})`,
      `Author: ${prepared.authorName}, ID: ${prepared.id}`
    );
    return prepared;
  }

  public updateArticle(id: string, updates: Partial<Article>): Article | null {
    const existing = this.getArticleBySlugOrId(id);
    if (!existing || existing.id !== id) {
      const byIdRow = this.sqlite
        .prepare('SELECT * FROM articles WHERE id = ? LIMIT 1')
        .get(id) as Record<string, unknown> | undefined;
      if (!byIdRow) return null;
    }

    const base = existing!;
    const merged: Article = {
      ...base,
      headline: updates.headline !== undefined ? updates.headline : base.headline,
      slug: updates.slug !== undefined ? this.resolveUniqueSlug(updates.slug, id) : base.slug,
      summary: updates.summary !== undefined ? updates.summary : base.summary,
      metaTitle: updates.metaTitle !== undefined ? updates.metaTitle : base.metaTitle,
      metaDescription:
        updates.metaDescription !== undefined ? updates.metaDescription : base.metaDescription,
      category: updates.category !== undefined ? updates.category : base.category,
      coverImage:
        updates.coverImage !== undefined
          ? this.resolveCoverImageForArticle({ ...base, coverImage: updates.coverImage })
          : base.coverImage,
      coverImageAlt:
        updates.coverImageAlt !== undefined ? updates.coverImageAlt : base.coverImageAlt,
      coverImageCaption:
        updates.coverImageCaption !== undefined
          ? updates.coverImageCaption
          : base.coverImageCaption,
      authorId: updates.authorId !== undefined ? updates.authorId : base.authorId,
      authorName: updates.authorName !== undefined ? updates.authorName : base.authorName,
      authorAvatar: updates.authorAvatar !== undefined ? updates.authorAvatar : base.authorAvatar,
      bylineType: updates.bylineType !== undefined ? updates.bylineType : base.bylineType,
      publishedAt: updates.publishedAt !== undefined ? updates.publishedAt : base.publishedAt,
      updatedAt: new Date().toISOString(),
      status: updates.status !== undefined ? updates.status : base.status,
      scheduledFor: updates.scheduledFor !== undefined ? updates.scheduledFor : base.scheduledFor,
      bodyMarkdown: updates.bodyMarkdown !== undefined ? updates.bodyMarkdown : base.bodyMarkdown,
      readTimeMinutes:
        updates.readTimeMinutes !== undefined ? updates.readTimeMinutes : base.readTimeMinutes,
      views: updates.views !== undefined ? updates.views : base.views,
      commentsCount: updates.commentsCount !== undefined ? updates.commentsCount : base.commentsCount,
      trending: updates.trending !== undefined ? updates.trending : base.trending,
      featured: updates.featured !== undefined ? updates.featured : base.featured,
      popularRank: updates.popularRank !== undefined ? updates.popularRank : base.popularRank,
      tags: updates.tags !== undefined ? updates.tags : base.tags,
      sources: updates.sources !== undefined ? updates.sources : base.sources,
      review: updates.review !== undefined ? updates.review : base.review,
      corrections: updates.corrections !== undefined ? updates.corrections : base.corrections,
      isDemoContent: updates.isDemoContent !== undefined ? updates.isDemoContent : base.isDemoContent,
      editorialNotes: updates.editorialNotes !== undefined ? updates.editorialNotes : base.editorialNotes,
      generationMeta: updates.generationMeta !== undefined ? updates.generationMeta : base.generationMeta,
    };

    this.insertOrReplaceArticleInternal(merged);
    this.addLog(
      'info',
      `Updated article "${merged.headline}"`,
      `Fields: ${Object.keys(updates).join(', ')}`
    );
    return merged;
  }

  public addCorrection(
    articleId: string,
    correction: { summary: string; details: string; editorName: string }
  ): Article | null {
    const article = this.getArticleBySlugOrId(articleId);
    if (!article) return null;

    const newCorrection: Correction = {
      id: `cor-${Date.now()}`,
      date: new Date().toISOString(),
      summary: correction.summary,
      details: correction.details,
      editorName: correction.editorName || 'Managing Editor',
    };

    const nextCorrections = [newCorrection, ...(article.corrections || [])];
    const updatedAt = new Date().toISOString();

    this.sqlite
      .prepare('UPDATE articles SET corrections_json = ?, updated_at = ? WHERE id = ?')
      .run(JSON.stringify(nextCorrections), updatedAt, article.id);

    this.addLog(
      'warn',
      `Editorial correction appended to "${article.headline}"`,
      `By: ${newCorrection.editorName}`
    );

    return {
      ...article,
      corrections: nextCorrections,
      updatedAt,
    };
  }

  public deleteArticle(id: string): boolean {
    const existing = this.getArticleBySlugOrId(id);
    if (!existing) return false;
    const result = this.sqlite.prepare('DELETE FROM articles WHERE id = ?').run(existing.id);
    if (result.changes > 0) {
      this.addLog('warn', `Deleted article "${existing.headline}" (ID: ${existing.id})`);
      return true;
    }
    return false;
  }

  public createGameSubmission(input: { gameTitle: string; developer: string; platform: string; genre: string; releaseDate?: string; website?: string; trailerUrl?: string; contactEmail?: string; description: string }) {
    const id = `game-sub-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const createdAt = new Date().toISOString();
    this.sqlite.prepare(`INSERT INTO game_submissions (id, game_title, developer, platform, genre, release_date, website, trailer_url, contact_email, description, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`).run(id, input.gameTitle, input.developer, input.platform, input.genre, input.releaseDate || null, input.website || null, input.trailerUrl || null, input.contactEmail || null, input.description, createdAt);
    this.addLog('info', `New game submission received: ${input.gameTitle}`, `Developer: ${input.developer}; ID: ${id}`);
    return { id, status: 'pending', createdAt };
  }

  public incrementArticleViews(identifier: string): Article | undefined {
    const row = this.sqlite.prepare('SELECT id FROM articles WHERE slug = ? OR id = ? LIMIT 1').get(identifier, identifier) as { id: string } | undefined;
    if (!row) return undefined;
    this.sqlite.prepare('UPDATE articles SET views = views + 1 WHERE id = ?').run(row.id);
    return this.getArticleBySlugOrId(row.id);
  }

  // Authors API
  public getAuthors(): Author[] {
    const rows = this.sqlite
      .prepare('SELECT * FROM authors ORDER BY rowid ASC')
      .all() as Record<string, unknown>[];
    return rows.map((r) => this.rowToAuthor(r));
  }

  public getAuthorByIdOrSlug(idOrSlug: string): Author | undefined {
    const row = this.sqlite
      .prepare('SELECT * FROM authors WHERE id = ? OR slug = ? LIMIT 1')
      .get(idOrSlug, idOrSlug) as Record<string, unknown> | undefined;
    return row ? this.rowToAuthor(row) : undefined;
  }

  public updateAuthor(id: string, updates: Partial<Author>): Author | null {
    const existing = this.getAuthorByIdOrSlug(id);
    if (!existing) return null;

    const updated: Author = {
      ...existing,
      name: updates.name !== undefined ? updates.name : existing.name,
      slug: updates.slug !== undefined ? updates.slug : existing.slug,
      avatar: updates.avatar !== undefined ? updates.avatar : existing.avatar,
      role: updates.role !== undefined ? updates.role : existing.role,
      bio: updates.bio !== undefined ? updates.bio : existing.bio,
      specialties: updates.specialties !== undefined ? updates.specialties : existing.specialties,
      permissions: updates.permissions !== undefined ? updates.permissions : existing.permissions,
      totalArticles: updates.totalArticles !== undefined ? updates.totalArticles : existing.totalArticles,
      lastAssignedAt:
        updates.lastAssignedAt !== undefined ? updates.lastAssignedAt : existing.lastAssignedAt,
      articlesAssignedToday:
        updates.articlesAssignedToday !== undefined
          ? updates.articlesAssignedToday
          : existing.articlesAssignedToday,
      twitterHandle:
        updates.twitterHandle !== undefined ? updates.twitterHandle : existing.twitterHandle,
      discordHandle:
        updates.discordHandle !== undefined ? updates.discordHandle : existing.discordHandle,
    };

    this.upsertAuthorInternal(updated);
    return updated;
  }

  // Pipeline Jobs API
  public getPipelineStatus(date?: string): DailyPipelineStatus {
    const targetDate = date || this.getTodayDateStr();
    this.ensureTodayPipeline();

    const jobRows = this.sqlite
      .prepare('SELECT * FROM pipeline_jobs WHERE date = ? ORDER BY slot ASC')
      .all(targetDate) as Record<string, unknown>[];
    const jobs = jobRows.map((r) => this.rowToJob(r));

    const logRows = this.sqlite
      .prepare('SELECT * FROM publishing_logs ORDER BY timestamp DESC LIMIT 30')
      .all() as Record<string, unknown>[];
    const logs = logRows.map((r) => this.rowToLog(r));

    return {
      date: targetDate,
      totalSlots: 10,
      completedSlots: jobs.filter((j) => j.status === 'published').length,
      scheduledSlots: jobs.filter((j) => j.status === 'scheduled').length,
      needsReviewSlots: jobs.filter((j) => j.status === 'needs_review').length,
      failedSlots: jobs.filter((j) => j.status === 'failed').length,
      jobs,
      logs,
    };
  }

  public addJob(job: PipelineJob): PipelineJob {
    this.insertOrIgnoreJobInternal(job);
    return job;
  }

  public updateJob(jobId: string, updates: Partial<PipelineJob>): PipelineJob | null {
    const row = this.sqlite
      .prepare('SELECT * FROM pipeline_jobs WHERE id = ? LIMIT 1')
      .get(jobId) as Record<string, unknown> | undefined;
    if (!row) return null;

    const existing = this.rowToJob(row);
    const updated: PipelineJob = {
      ...existing,
      ...updates,
    };

    this.sqlite
      .prepare(
        `UPDATE pipeline_jobs
         SET status = ?,
             article_id = ?,
             source_urls_json = ?,
             errors_json = ?,
             retry_count = ?,
             last_run_at = ?,
             review_approved = ?
         WHERE id = ?`
      )
      .run(
        updated.status,
        updated.articleId ?? null,
        JSON.stringify(updated.sourceUrls || []),
        JSON.stringify(updated.errors || []),
        updated.retryCount || 0,
        updated.lastRunAt ?? null,
        updated.reviewApproved ? 1 : 0,
        updated.id
      );

    return updated;
  }

  public addLog(
    level: 'info' | 'warn' | 'error' | 'success',
    message: string,
    details?: string,
    jobId?: string,
    articleId?: string
  ) {
    const id = `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const timestamp = new Date().toISOString();

    this.sqlite
      .prepare(
        `INSERT INTO publishing_logs (id, timestamp, level, job_id, article_id, message, details)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, timestamp, level, jobId ?? null, articleId ?? null, message, details ?? null);

    // Keep max 200 logs
    this.sqlite.exec(`
      DELETE FROM publishing_logs
      WHERE id NOT IN (
        SELECT id FROM publishing_logs ORDER BY timestamp DESC LIMIT 200
      )
    `);
  }

  public getAdminCredential(): AdminCredential | undefined {
    const row = this.sqlite
      .prepare('SELECT salt, hash, created_at FROM admin_credentials WHERE id = 1 LIMIT 1')
      .get() as { salt: string; hash: string; created_at: string } | undefined;

    if (!row) return undefined;
    return {
      salt: row.salt,
      hash: row.hash,
      createdAt: row.created_at,
    };
  }

  public claimAdminCredential(salt: string, hash: string): boolean {
    const result = this.sqlite
      .prepare(
        `INSERT OR IGNORE INTO admin_credentials (id, salt, hash, created_at)
         VALUES (1, ?, ?, ?)`
      )
      .run(salt, hash, new Date().toISOString());
    return result.changes === 1;
  }

  public getCategoryBreakdown(): Record<string, number> {
    const rows = this.sqlite
      .prepare("SELECT category, COUNT(*) as cnt FROM articles WHERE status = 'published' GROUP BY category")
      .all() as { category: string; cnt: number }[];
    const counts: Record<string, number> = {};
    for (const row of rows) {
      counts[row.category] = Number(row.cnt);
    }
    return counts;
  }
}

export const db = new Database();
