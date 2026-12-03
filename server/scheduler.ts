import { db } from './db.js';
import {
  CHATGPT_MODEL,
  draftArticleWithOpenAI,
  expandArticleBodyWithOpenAI,
  generateDailyTopicIdeas,
  isOpenAIConfigured,
  validateArticleDraft,
  countWords,
} from './openai.js';
import { Article } from '../src/types.js';

const DAILY_ARTICLE_TARGET = 3;
const MIN_AI_CATALOG_TARGET = 6;

let isCycleRunning = false;
let schedulerInterval: NodeJS.Timeout | null = null;
let lastSchedulerCheckAt: string | null = null;

export function getSchedulerStatus() {
  const today = db.getTodayDateStr();
  const todaysAiArticles = db
    .getArticles({ limit: 50, status: 'published' })
    .articles.filter(
      (a) =>
        a.publishedAt?.startsWith(today) &&
        a.generationMeta?.modelUsed &&
        !a.isDemoContent
    );

  return {
    openAIConfigured: isOpenAIConfigured(),
    model: CHATGPT_MODEL,
    dailyTargetCount: DAILY_ARTICLE_TARGET,
    generatedTodayCount: todaysAiArticles.length,
    isRunning: isCycleRunning,
    lastCheckAt: lastSchedulerCheckAt,
    today,
  };
}

export async function runDailyOpenAIGenerationCycle(forceCount?: number): Promise<{
  created: Article[];
  skippedReason?: string;
}> {
  if (isCycleRunning) {
    return { created: [], skippedReason: 'Daily generation cycle already in progress.' };
  }

  if (!isOpenAIConfigured()) {
    lastSchedulerCheckAt = new Date().toISOString();
    return {
      created: [],
      skippedReason: 'OPENAI_API_KEY is not configured in server environment.',
    };
  }

  isCycleRunning = true;
  lastSchedulerCheckAt = new Date().toISOString();
  const createdArticles: Article[] = [];

  try {
    const today = db.getTodayDateStr();
    const targetCount = forceCount ?? DAILY_ARTICLE_TARGET;

    const allPublished = db
      .getArticles({ limit: 150, status: 'published' })
      .articles;

    const existingToday = allPublished.filter(
      (a) => a.publishedAt?.startsWith(today) && !a.isDemoContent
    );

    const totalAiPublished = allPublished.filter(
      (a) => Boolean(a.generationMeta?.modelUsed) && !a.isDemoContent
    );

    const dailyNeeded = Math.max(0, targetCount - existingToday.length);
    const catalogBackfillNeeded = Math.max(0, MIN_AI_CATALOG_TARGET - totalAiPublished.length);
    const remainingNeeded = forceCount
      ? forceCount
      : Math.min(3, Math.max(dailyNeeded, catalogBackfillNeeded));

    if (remainingNeeded <= 0) {
      return {
        created: [],
        skippedReason: `Daily quota (${targetCount}) already fulfilled for ${today}.`,
      };
    }

    db.addLog(
      'info',
      `Starting daily ChatGPT (${CHATGPT_MODEL}) publishing cycle (${remainingNeeded} article(s) queued for ${today}).`
    );

    const topics = await generateDailyTopicIdeas(remainingNeeded);

    for (const topic of topics) {
      const dupCheck = db.isDuplicateTopic(topic.topicBrief);
      if (dupCheck.isDuplicate) {
        continue;
      }

      const author = db.rotateAssignAuthor(
        topic.category,
        ['Daily Dispatch', topic.category],
        topic.isReview
      );

      const generated = await draftArticleWithOpenAI({
        topicBrief: topic.topicBrief,
        category: topic.category,
        sourceUrls: topic.sourceUrls,
        assignedAuthorName: author.name,
        assignedAuthorSpecialty: author.specialties.join(', '),
        isReview: topic.isReview,
        authorPlayedGame: false,
        generateImage: true,
      });

      const validation = validateArticleDraft(generated);
      if (!validation.isValid) {
        db.addLog(
          'warn',
          `Daily OpenAI article "${topic.topicBrief}" skipped validation: ${validation.errors.join('; ')}`
        );
        continue;
      }

      const wordCount = countWords(generated.bodyMarkdown || '');
      const articleId = `art-daily-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const newArticle: Article = {
        id: articleId,
        slug: (generated.headline || topic.topicBrief)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
        headline: generated.headline || topic.topicBrief,
        summary: generated.summary || '',
        metaTitle: generated.metaTitle,
        metaDescription: generated.metaDescription,
        category: topic.category,
        coverImage: generated.coverImage || '/assets/hero_vista.jpg',
        coverImageAlt: generated.coverImageAlt,
        coverImageCaption:
          generated.coverImageCaption || `Check Respawn Daily Dispatch: ${topic.topicBrief}`,
        authorId: author.id,
        authorName: generated.authorName || author.name,
        authorAvatar: author.avatar,
        bylineType: generated.bylineType || 'named_author',
        publishedAt: new Date().toISOString(),
        status: 'published',
        bodyMarkdown: generated.bodyMarkdown || '',
        readTimeMinutes: generated.readTimeMinutes || Math.max(5, Math.round(wordCount / 200)),
        views: 1,
        commentsCount: 0,
        trending: true,
        tags: generated.tags || [topic.category, 'Gaming'],
        sources: generated.sources || [],
        review: generated.review,
        corrections: [],
        isDemoContent: false,
        editorialNotes: `Generated daily via ChatGPT ${CHATGPT_MODEL} (${wordCount} words) with AI header illustration.`,
        generationMeta: generated.generationMeta,
      };

      db.createArticle(newArticle);
      createdArticles.push(newArticle);
      db.addLog(
        'success',
        `Published daily OpenAI article (${wordCount} words): "${newArticle.headline}"`,
        `Cover image: ${newArticle.coverImage}`,
        undefined,
        newArticle.id
      );
    }

    return { created: createdArticles };
  } catch (err: any) {
    db.addLog('error', `Daily OpenAI scheduler error: ${err?.message || err}`);
    return { created: createdArticles, skippedReason: err?.message || 'Unknown error' };
  } finally {
    isCycleRunning = false;
  }
}

let isExpandingExisting = false;

export async function expandExistingShortAiArticles(): Promise<number> {
  if (isExpandingExisting || !isOpenAIConfigured()) {
    return 0;
  }

  isExpandingExisting = true;
  let expandedCount = 0;

  try {
    const { articles } = db.getArticles({ limit: 150, status: 'published' });
    const candidates = articles.filter(
      (a) =>
        Boolean(a.generationMeta?.modelUsed) &&
        !a.isDemoContent &&
        countWords(a.bodyMarkdown || '') < 1650
    );

    for (const article of candidates) {
      const currentWords = countWords(article.bodyMarkdown || '');
      const expandedBody = await expandArticleBodyWithOpenAI(
        article.headline,
        article.category,
        article.bodyMarkdown
      );
      if (expandedBody) {
        const newWords = countWords(expandedBody);
        if (newWords > currentWords + 200) {
          db.updateArticle(article.id, {
            bodyMarkdown: expandedBody,
            readTimeMinutes: Math.max(6, Math.min(18, Math.round(newWords / 200))),
            generationMeta: article.generationMeta
              ? {
                  ...article.generationMeta,
                  modelUsed: `${CHATGPT_MODEL} (${newWords} words)`,
                }
              : undefined,
          });
          expandedCount += 1;
          db.addLog(
            'success',
            `Expanded article "${article.headline}" from ${currentWords} to ${newWords} words.`,
            undefined,
            undefined,
            article.id
          );
        }
      }
    }
  } catch (err: any) {
    db.addLog('info', `Background article expansion stopped: ${err?.message || err}`);
  } finally {
    isExpandingExisting = false;
  }

  return expandedCount;
}

export function startDailyPublishingScheduler() {
  if (schedulerInterval) return;

  // Run initial non-blocking check 5 seconds after server boot, then expand any shorter AI articles
  setTimeout(async () => {
    try {
      await runDailyOpenAIGenerationCycle();
      await expandExistingShortAiArticles();
    } catch (err) {
      console.error('Initial daily OpenAI scheduler check failed:', err);
    }
  }, 5000);

  // Check every 5 minutes for daily quota / new day rollover
  schedulerInterval = setInterval(() => {
    runDailyOpenAIGenerationCycle().catch((err) => {
      console.error('Recurring daily OpenAI scheduler check failed:', err);
    });
  }, 5 * 60 * 1000);
}
