export type ArticleCategory =
  | 'News'
  | 'Reviews'
  | 'Indie Games'
  | 'Features'
  | 'Guides'
  | 'Industry'
  | 'Hardware'
  | 'About';

export type ArticleStatus =
  | 'proposed'
  | 'drafting'
  | 'needs_review'
  | 'scheduled'
  | 'published'
  | 'failed';

export interface SourceLink {
  title: string;
  url: string;
  publisher: string;
  verified?: boolean;
}

export interface ReviewDetails {
  score: number;
  scoreExplanation: string;
  pros: string[];
  cons: string[];
  platformTested: string;
  availablePlatforms: string[];
  howPlayedDisclosure: string;
  authorActuallyPlayed: boolean;
  authorReviewApproved: boolean;
  reviewDate?: string;
}

export interface Correction {
  id: string;
  date: string;
  summary: string;
  details: string;
  editorName: string;
}

export interface AuthorPermissions {
  canPublishReviews: boolean;
  canPublishNews: boolean;
  canEditOthers: boolean;
  isApprovedReviewer: boolean;
}

export interface Author {
  id: string;
  name: string;
  slug: string;
  avatar: string;
  role: string;
  bio: string;
  specialties: string[];
  permissions: AuthorPermissions;
  totalArticles: number;
  lastAssignedAt: string;
  articlesAssignedToday: number;
  twitterHandle?: string;
  discordHandle?: string;
}

export interface Article {
  id: string;
  slug: string;
  headline: string;
  summary: string;
  metaTitle?: string;
  metaDescription?: string;
  seoKeywords?: string[];
  category: ArticleCategory;
  coverImage: string;
  coverImageAlt?: string;
  coverImageCaption?: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  bylineType: 'named_author' | 'ai_editorial';
  publishedAt: string;
  updatedAt?: string;
  status: ArticleStatus;
  scheduledFor?: string;
  bodyMarkdown: string;
  readTimeMinutes: number;
  views: number;
  commentsCount: number;
  trending?: boolean;
  featured?: boolean;
  popularRank?: number;
  tags: string[];
  sources: SourceLink[];
  review?: ReviewDetails;
  corrections: Correction[];
  isDemoContent: boolean;
  editorialNotes?: string;
  generationMeta?: {
    promptBrief?: string;
    modelUsed?: string;
    generatedAt?: string;
    validationPassed?: boolean;
    retryCount?: number;
    lastError?: string;
  };
}

export interface PipelineJob {
  id: string;
  date: string;
  slot: number;
  scheduledTime: string;
  topicBrief: string;
  category: ArticleCategory;
  assignedAuthorId: string;
  assignedAuthorName?: string;
  status: ArticleStatus;
  articleId?: string;
  sourceUrls: string[];
  errors: string[];
  retryCount: number;
  lastRunAt?: string;
  reviewApproved?: boolean;
  isCustomBrief?: boolean;
}

export interface PublishingLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  jobId?: string;
  articleId?: string;
  message: string;
  details?: string;
}

export interface DailyPipelineStatus {
  date: string;
  totalSlots: number;
  completedSlots: number;
  scheduledSlots: number;
  needsReviewSlots: number;
  failedSlots: number;
  jobs: PipelineJob[];
  logs: PublishingLog[];
  scheduler?: {
    openAIConfigured: boolean;
    model: string;
    dailyTargetCount: number;
    generatedTodayCount: number;
    isRunning: boolean;
    lastCheckAt: string | null;
    today: string;
  };
}
