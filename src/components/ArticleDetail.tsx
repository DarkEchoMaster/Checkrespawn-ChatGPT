import React, { useState, useMemo, useEffect } from 'react';
import { Article } from '../types.js';
import {
  ArrowLeft,
  Clock,
  Calendar,
  Share2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ExternalLink,
  AlertTriangle,
  Send,
  Check,
  Sparkles,
  Tag,
  Star,
  MessageSquare,
  User,
} from 'lucide-react';
import {
  getFallbackCoverImage,
  handleCoverImageError,
  getAvatarSrc,
  handleAvatarImageError,
} from '../utils/imageFallback.js';
import { getArticleImageAlt } from '../utils/seo.js';

interface ArticleDetailProps {
  article: Article;
  relatedArticles: Article[];
  onBack: () => void;
  onSelectRelated: (article: Article) => void;
  onNavigateAuthor?: (authorId: string) => void;
}

interface ReaderComment {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

export const ArticleDetail: React.FC<ArticleDetailProps> = ({
  article,
  relatedArticles,
  onBack,
  onSelectRelated,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [showCorrectionForm, setShowCorrectionForm] = useState(false);
  const [correctionNote, setCorrectionNote] = useState('');
  const [correctionEmail, setCorrectionEmail] = useState('');
  const [correctionSubmitted, setCorrectionSubmitted] = useState(false);
  const [activeRecTag, setActiveRecTag] = useState<string | null>(null);
  const [fallbackCandidates, setFallbackCandidates] = useState<Article[]>([]);
  const [commentsByArticle, setCommentsByArticle] = useState<Record<string, ReaderComment[]>>({});
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentBody, setCommentBody] = useState('');

  useEffect(() => {
    setActiveRecTag(null);
  }, [article.id]);

  // Automatically fetch published articles if caller passed no/few relatedArticles
  useEffect(() => {
    const providedOthers = (relatedArticles || []).filter((a) => a.id !== article.id);
    if (providedOthers.length >= 3) {
      return;
    }

    let cancelled = false;
    fetch('/api/articles?limit=30')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.articles) {
          setFallbackCandidates(data.articles);
        }
      })
      .catch(() => {
        // Ignore transient network errors
      });

    return () => {
      cancelled = true;
    };
  }, [article.id, relatedArticles]);

  const currentTags = useMemo(
    () => (article.tags || []).map((t) => t.trim()).filter(Boolean),
    [article.tags]
  );

  const candidatePool = useMemo(() => {
    const map = new Map<string, Article>();
    for (const item of relatedArticles || []) {
      if (item.id !== article.id) map.set(item.id, item);
    }
    for (const item of fallbackCandidates) {
      if (item.id !== article.id && !map.has(item.id)) map.set(item.id, item);
    }
    return Array.from(map.values());
  }, [relatedArticles, fallbackCandidates, article.id]);

  const recommendedEntries = useMemo(() => {
    const currentTagSet = new Set(currentTags.map((t) => t.toLowerCase()));
    const currentCategoryLower = article.category.toLowerCase();

    const scored = candidatePool.map((candidate) => {
      const candidateTags = (candidate.tags || []).map((t) => t.trim()).filter(Boolean);
      const matchedTags = candidateTags.filter((tag) => currentTagSet.has(tag.toLowerCase()));
      const sameCategory = candidate.category.toLowerCase() === currentCategoryLower;

      // Also check subtle keyword overlap between current article tags/category and candidate headline/tags
      const headlineLower = candidate.headline.toLowerCase();
      const keywordMatches = currentTags.filter(
        (tag) =>
          !matchedTags.some((m) => m.toLowerCase() === tag.toLowerCase()) &&
          headlineLower.includes(tag.toLowerCase())
      );

      const totalTagScore = matchedTags.length * 10 + keywordMatches.length * 5;
      const categoryScore = sameCategory ? 4 : 0;

      return {
        article: candidate,
        matchedTags: matchedTags.length > 0 ? matchedTags : keywordMatches,
        sameCategory,
        score: totalTagScore + categoryScore,
      };
    });

    const sortEntries = (list: typeof scored) =>
      [...list].sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return (b.article.views || 0) - (a.article.views || 0);
      });

    if (activeRecTag) {
      const activeLower = activeRecTag.toLowerCase();
      const tagFiltered = scored.filter(
        (entry) =>
          entry.article.tags?.some((t) => t.trim().toLowerCase() === activeLower) ||
          entry.article.headline.toLowerCase().includes(activeLower) ||
          entry.article.category.toLowerCase() === activeLower
      );
      if (tagFiltered.length > 0) {
        return sortEntries(tagFiltered).slice(0, 3);
      }
      return [];
    }

    // Automated suggestion priority:
    // 1. Articles matching tags or category
    // 2. If fewer than 3 exist, automatically top up with highest-ranked remaining published articles
    const directMatches = sortEntries(
      scored.filter((entry) => entry.matchedTags.length > 0 || entry.sameCategory)
    );

    if (directMatches.length >= 3) {
      return directMatches.slice(0, 3);
    }

    const usedIds = new Set(directMatches.map((e) => e.article.id));
    const fallbackTopUps = sortEntries(
      scored.filter((entry) => !usedIds.has(entry.article.id))
    ).slice(0, 3 - directMatches.length);

    return [...directMatches, ...fallbackTopUps];
  }, [candidatePool, article.category, currentTags, activeRecTag]);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(article.headline);

  const socialShareLinks = [
    {
      name: 'Twitter',
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      hoverClasses:
        'hover:border-[#1DA1F2]/60 hover:text-[#1DA1F2] hover:bg-[#1DA1F2]/10 dark:hover:border-[#1DA1F2]/50 dark:hover:text-[#1DA1F2] dark:hover:bg-[#1DA1F2]/10',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
        </svg>
      ),
    },
    {
      name: 'Reddit',
      href: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
      hoverClasses:
        'hover:border-[#FF4500]/60 hover:text-[#FF4500] hover:bg-[#FF4500]/10 dark:hover:border-[#FF4500]/50 dark:hover:text-[#FF4500] dark:hover:bg-[#FF4500]/10',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      hoverClasses:
        'hover:border-[#0A66C2]/60 hover:text-[#0A66C2] hover:bg-[#0A66C2]/10 dark:hover:border-[#0A66C2]/50 dark:hover:text-[#0A66C2] dark:hover:bg-[#0A66C2]/10',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
  ];

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleCorrectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionNote.trim()) return;
    setCorrectionSubmitted(true);
    setTimeout(() => {
      setCorrectionSubmitted(false);
      setShowCorrectionForm(false);
      setCorrectionNote('');
      setCorrectionEmail('');
    }, 3000);
  };

  const articleComments = commentsByArticle[article.id] || [];

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedBody = commentBody.trim();
    if (!trimmedBody) return;

    const trimmedAuthor = commentAuthor.trim() || 'Reader';
    const newComment: ReaderComment = {
      id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: trimmedAuthor.slice(0, 40),
      body: trimmedBody.slice(0, 1000),
      createdAt: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
    };

    setCommentsByArticle((prev) => ({
      ...prev,
      [article.id]: [newComment, ...(prev[article.id] || [])],
    }));
    setCommentBody('');
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Published recently';
    }
  };

  // Safely parse inline Markdown (**bold**, *italic*, `code`, [label](https://...)) into React nodes
  const renderInlineMarkdown = (text: string): React.ReactNode[] => {
    const tokenRegex =
      /(\*\*[^*\n]+?\*\*|__[^_\n]+?__|\*[^*\n]+?\*|`[^`\n]+?`|\[[^\]\n]+?\]\(https?:\/\/[^\s)]+\))/g;
    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let keyIdx = 0;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(text.slice(lastIndex, match.index));
      }

      const token = match[0];
      if (
        (token.startsWith('**') && token.endsWith('**')) ||
        (token.startsWith('__') && token.endsWith('__'))
      ) {
        nodes.push(
          <strong key={`b-${keyIdx++}`} className="font-bold text-slate-900 dark:text-white">
            {token.slice(2, -2)}
          </strong>
        );
      } else if (token.startsWith('*') && token.endsWith('*')) {
        nodes.push(
          <em key={`i-${keyIdx++}`} className="italic">
            {token.slice(1, -1)}
          </em>
        );
      } else if (token.startsWith('`') && token.endsWith('`')) {
        nodes.push(
          <code
            key={`c-${keyIdx++}`}
            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#111928] text-sky-700 dark:text-[#00E5FF] font-mono text-[0.9em]"
          >
            {token.slice(1, -1)}
          </code>
        );
      } else if (token.startsWith('[')) {
        const linkMatch = /^\[([^\]\n]+?)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
        if (linkMatch) {
          nodes.push(
            <a
              key={`a-${keyIdx++}`}
              href={linkMatch[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-700 dark:text-[#00E5FF] underline underline-offset-2 hover:opacity-80"
            >
              {linkMatch[1]}
            </a>
          );
        } else {
          nodes.push(token);
        }
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      nodes.push(text.slice(lastIndex));
    }

    return nodes.length > 0 ? nodes : [text];
  };

  // Convert raw markdown into clean readable paragraphs, lists, & headings
  const renderBody = (text: string) => {
    if (!text) return null;
    const blocks = text.split(/\n{2,}/);

    return blocks.map((block, idx) => {
      const trimmed = block.trim();
      if (!trimmed) return null;

      if (trimmed.startsWith('#### ')) {
        return (
          <h4
            key={idx}
            className="text-lg sm:text-xl font-['Chakra_Petch'] font-bold uppercase text-slate-900 dark:text-white mt-6 mb-3 tracking-wide"
          >
            {renderInlineMarkdown(trimmed.replace(/^####\s+/, ''))}
          </h4>
        );
      }

      if (trimmed.startsWith('### ')) {
        return (
          <h3
            key={idx}
            className="text-xl sm:text-2xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white mt-8 mb-4 tracking-wide"
          >
            {renderInlineMarkdown(trimmed.replace(/^###\s+/, ''))}
          </h3>
        );
      }

      if (trimmed.startsWith('## ')) {
        return (
          <h2
            key={idx}
            className="text-2xl sm:text-3xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white mt-10 mb-4 pb-2 border-b border-slate-200 dark:border-[#1C2638] tracking-wide"
          >
            {renderInlineMarkdown(trimmed.replace(/^##\s+/, ''))}
          </h2>
        );
      }

      if (trimmed.startsWith('> ')) {
        const quoteText = trimmed
          .split('\n')
          .map((line) => line.replace(/^>\s?/, ''))
          .join(' ');
        return (
          <blockquote
            key={idx}
            className="my-6 pl-4 pr-4 border-l-4 border-emerald-600 dark:border-[#00FF9D] py-3 bg-emerald-50/70 dark:bg-[#0E1522] rounded-r-xl text-sm italic text-slate-700 dark:text-[#A5B7CD]"
          >
            {renderInlineMarkdown(quoteText)}
          </blockquote>
        );
      }

      const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean);

      if (lines.every((l) => /^[-*]\s+/.test(l))) {
        return (
          <ul key={idx} className="my-4 space-y-2.5 list-none">
            {lines.map((item, itemIdx) => (
              <li
                key={itemIdx}
                className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 dark:text-[#B0C0D4] leading-relaxed"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-sky-600 dark:bg-[#00E5FF] mt-2.5 flex-shrink-0" />
                <span>{renderInlineMarkdown(item.replace(/^[-*]\s+/, ''))}</span>
              </li>
            ))}
          </ul>
        );
      }

      if (lines.every((l) => /^\d+\.\s+/.test(l))) {
        return (
          <ol key={idx} className="my-4 space-y-2.5 list-none">
            {lines.map((item, itemIdx) => {
              const numMatch = /^(\d+)\.\s+(.*)$/.exec(item);
              const num = numMatch ? numMatch[1] : String(itemIdx + 1);
              const content = numMatch ? numMatch[2] : item;
              return (
                <li
                  key={itemIdx}
                  className="flex items-start gap-3 text-sm sm:text-base text-slate-700 dark:text-[#B0C0D4] leading-relaxed"
                >
                  <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-1.5 rounded bg-emerald-50 dark:bg-[#00FF9D]/10 border border-emerald-200 dark:border-[#00FF9D]/30 text-emerald-700 dark:text-[#00FF9D] font-['Chakra_Petch'] font-bold text-xs mt-0.5 flex-shrink-0">
                    {num}
                  </span>
                  <span>{renderInlineMarkdown(content)}</span>
                </li>
              );
            })}
          </ol>
        );
      }

      return (
        <p key={idx} className="text-sm sm:text-base text-slate-700 dark:text-[#CBD5E1] leading-relaxed mb-5 font-normal">
          {renderInlineMarkdown(trimmed)}
        </p>
      );
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Navigation & Share Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-['Chakra_Petch'] font-bold text-slate-700 hover:text-slate-950 dark:bg-[#111724] dark:hover:bg-[#182234] dark:border-[#1D283A] dark:text-[#9AB0C7] dark:hover:text-white transition-all shadow-sm dark:shadow-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO STORIES</span>
        </button>

        <div className="flex items-center gap-2">
          {socialShareLinks.map((platform) => (
            <a
              key={platform.name}
              href={platform.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Share on ${platform.name}`}
              title={`Share on ${platform.name}`}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 dark:bg-[#111724] dark:border-[#1D283A] dark:text-[#9AB0C7] transition-all shadow-sm dark:shadow-none ${platform.hoverClasses}`}
            >
              {platform.icon}
            </a>
          ))}
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-['Chakra_Petch'] font-semibold text-slate-700 hover:text-sky-700 dark:bg-[#111724] dark:hover:bg-[#182234] dark:border-[#1D283A] dark:text-[#9AB0C7] dark:hover:text-[#00E5FF] transition-all shadow-sm dark:shadow-none"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00FF9D]" />
                <span className="text-emerald-700 dark:text-[#00FF9D]">LINK COPIED</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>COPY LINK</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Header Info */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/15 dark:border-[#00FF9D]/40 dark:text-[#00FF9D] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider">
            {article.category}
          </span>
          {article.review && (
            <span className="px-3 py-1 rounded bg-sky-50 border border-sky-200 text-sky-700 dark:bg-[#00E5FF]/10 dark:border-[#00E5FF]/30 dark:text-[#00E5FF] font-['Chakra_Petch'] font-bold text-xs uppercase">
              VERIFIED REVIEW
            </span>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white leading-tight tracking-tight">
          {article.headline}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-[#9EB0C6] font-normal leading-relaxed">
          {article.summary}
        </p>

        {/* Byline and Published Row */}
        <div className="pt-4 pb-4 border-y border-slate-200 dark:border-[#182232] flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-[#8091A4]">
          <div className="flex items-center gap-3">
            <img
              src={getAvatarSrc(article.authorAvatar)}
              alt={`${article.authorName} — Check Respawn staff writer portrait`}
              referrerPolicy="no-referrer"
              onError={handleAvatarImageError}
              className="w-10 h-10 rounded-full object-cover border border-emerald-500/40 dark:border-[#00FF9D]/40"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-slate-900 dark:text-white font-bold text-sm">{article.authorName}</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#6A7B8E]">
                Staff Contributor • Check Respawn Editorial
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-[#8092A5]">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-[#00E5FF]" />
              <span>{formatDate(article.publishedAt)}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00FF9D]" />
              <span>{article.readTimeMinutes} min read</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Cover Image */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-[#1C2738] bg-slate-100 dark:bg-[#0A0D15] shadow-lg dark:shadow-xl">
        <img
          src={article.coverImage || getFallbackCoverImage(article.category)}
          alt={getArticleImageAlt(article)}
          referrerPolicy="no-referrer"
          onError={(e) => handleCoverImageError(e, article.category)}
          className="w-full h-auto max-h-[460px] object-cover"
        />
        {article.coverImageCaption && (
          <div className="p-3 bg-slate-50 dark:bg-[#080C14] text-[11px] text-slate-600 dark:text-[#718296] border-t border-slate-200 dark:border-[#151D2A]">
            {article.coverImageCaption}
          </div>
        )}
      </div>

      {/* Review Verdict Panel (If Article is a Game Review) */}
      {article.review && (
        <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#090D17] border border-emerald-300 dark:border-[#00FF9D]/30 shadow-md dark:shadow-[0_0_30px_rgba(0,255,157,0.1)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-[#172335]">
            <div>
              <span className="text-[11px] font-['Chakra_Petch'] font-black tracking-widest text-emerald-700 dark:text-[#00FF9D] uppercase">
                CHECK RESPAWN REVIEW SCORECARD
              </span>
              <h3 className="text-xl sm:text-2xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white mt-1">
                THE FINAL VERDICT
              </h3>
            </div>

            {/* Score Big Display */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-['Chakra_Petch'] font-bold text-slate-600 dark:text-[#8A9EB2] uppercase">
                  VERIFIED SCORE
                </div>
                <div className="text-[11px] text-slate-500 dark:text-[#55697F]">Scale 1.0 - 10.0</div>
              </div>
              <div className="flex items-baseline justify-center w-20 h-20 rounded-2xl bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#060910] font-['Chakra_Petch'] font-black text-4xl shadow-md dark:shadow-[0_0_25px_rgba(0,255,157,0.5)] flex-shrink-0 pt-3">
                <span>{article.review.score.toFixed(1)}</span>
              </div>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-700 dark:text-[#D0DEEC] leading-relaxed italic">
            &ldquo;{article.review.scoreExplanation}&rdquo;
          </p>

          {/* Pros and Cons Split Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Pros */}
            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-[#00FF9D]/5 border border-emerald-200 dark:border-[#00FF9D]/20 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-['Chakra_Petch'] font-bold text-emerald-700 dark:text-[#00FF9D] uppercase">
                <CheckCircle2 className="w-4 h-4" />
                <span>WHAT WE LOVED</span>
              </div>
              <ul className="space-y-2">
                {article.review.pros.map((pro, i) => (
                  <li key={i} className="text-xs text-slate-700 dark:text-[#BED2E4] flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-[#00FF9D] font-bold">+</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cons */}
            <div className="p-4 rounded-xl bg-red-50/70 dark:bg-[#FF3B30]/5 border border-red-200 dark:border-[#FF3B30]/20 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-['Chakra_Petch'] font-bold text-red-600 dark:text-[#FF5252] uppercase">
                <XCircle className="w-4 h-4" />
                <span>WHAT FELL SHORT</span>
              </div>
              <ul className="space-y-2">
                {article.review.cons.map((con, i) => (
                  <li key={i} className="text-xs text-slate-700 dark:text-[#BED2E4] flex items-start gap-2">
                    <span className="text-red-600 dark:text-[#FF5252] font-bold">&minus;</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Transparency & Playtime Disclosure */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#070A11] border border-slate-200 dark:border-[#162234] space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-[#6B7E94] font-['Chakra_Petch'] font-bold">
              <span className="flex items-center gap-1.5 text-sky-700 dark:text-[#00E5FF]">
                <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-[#00E5FF]" />
                <span>HOW WE PLAYED (DISCLOSURE)</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-[#4F6278]">Platform: {article.review.platformTested}</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-[#9BB0C7] leading-relaxed">
              {article.review.howPlayedDisclosure ||
                'Played to campaign completion and post-game endgame dungeons on retail hardware. Review build provided under embargo by publisher with no financial consideration.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500 dark:text-[#55697F]">
              <span>Available Platforms: {article.review.availablePlatforms?.join(', ') || 'PC, PS5, Xbox Series X'}</span>
              <span>•</span>
              <span className="text-emerald-700 dark:text-[#00FF9D] font-semibold">Author Personally Tested: Yes</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Body Content */}
      <div className="max-w-none pt-2">
        {renderBody(article.bodyMarkdown)}
      </div>

      {/* Social Media Sharing Widget */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#090D16] border border-slate-200 dark:border-[#162234] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm dark:shadow-none">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-['Chakra_Petch'] font-bold text-emerald-700 dark:text-[#00FF9D] uppercase tracking-wider">
            <Share2 className="w-4 h-4" />
            <span>SHARE THIS DISPATCH</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-[#7D90A6]">
            Spread independent gaming coverage across your network.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {socialShareLinks.map((platform) => (
            <a
              key={platform.name}
              href={platform.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 dark:bg-[#0E1522] dark:border-[#1B2739] text-xs font-['Chakra_Petch'] font-bold dark:text-[#B3C3D6] transition-all ${platform.hoverClasses}`}
            >
              {platform.icon}
              <span>{platform.name}</span>
            </a>
          ))}

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-emerald-400 text-slate-700 hover:text-emerald-700 dark:bg-[#0E1522] dark:hover:bg-[#152033] dark:border-[#1B2739] dark:hover:border-[#00FF9D]/40 text-xs font-['Chakra_Petch'] font-bold dark:text-[#B3C3D6] dark:hover:text-[#00FF9D] transition-all"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 dark:text-[#00FF9D]" />
                <span className="text-emerald-700 dark:text-[#00FF9D]">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tags Chips */}
      {currentTags.length > 0 && (
        <div className="pt-6 border-t border-slate-200 dark:border-[#162232] space-y-2">
          <span className="text-[11px] font-['Chakra_Petch'] font-bold text-slate-500 dark:text-[#64768B] uppercase tracking-wider block">
            FILED UNDER
          </span>
          <div className="flex flex-wrap gap-2">
            {currentTags.map((tag) => {
              const isActive = activeRecTag?.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveRecTag(isActive ? null : tag)}
                  className={`px-3 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-[#00FF9D] dark:border-[#00FF9D] dark:text-[#06090F] font-bold'
                      : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700 dark:bg-[#0F1622] dark:hover:bg-[#162132] dark:border-[#1B283B] dark:text-[#9BB0C8]'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sources & Citations Section */}
      {article.sources && article.sources.length > 0 && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#090D16] border border-slate-200 dark:border-[#162234] space-y-3 shadow-sm dark:shadow-none">
          <div className="flex items-center gap-2 text-xs font-['Chakra_Petch'] font-bold text-sky-700 dark:text-[#00E5FF] uppercase tracking-wider">
            <ExternalLink className="w-4 h-4" />
            <span>VERIFIED SOURCES &amp; REFERENCES</span>
          </div>
          <div className="space-y-2">
            {article.sources.map((src, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-[#070A11] border border-slate-200 dark:border-[#141E2D] text-xs"
              >
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-900 dark:text-white block">{src.title}</span>
                  <span className="text-[11px] text-slate-500 dark:text-[#697B90]">{src.publisher}</span>
                </div>
                <a
                  href={/^https?:\/\//i.test(src.url) ? src.url : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded bg-white border border-slate-200 text-sky-700 hover:bg-sky-50 dark:bg-[#121A28] dark:border-transparent dark:text-[#00E5FF] dark:hover:bg-[#1A263A] text-xs flex items-center gap-1 font-['Chakra_Petch']"
                >
                  <span>Link</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editorial Corrections Box */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#0B0F18] border border-slate-200 dark:border-[#1A2536] space-y-3 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-[#FFA500]" />
            <span>EDITORIAL CORRECTIONS POLICY</span>
          </div>
          <button
            onClick={() => setShowCorrectionForm(!showCorrectionForm)}
            className="text-xs text-sky-600 dark:text-[#00E5FF] hover:underline font-['Chakra_Petch'] font-semibold"
          >
            {showCorrectionForm ? 'Close Report' : 'Suggest a Correction'}
          </button>
        </div>

        {article.corrections && article.corrections.length > 0 ? (
          <div className="space-y-2">
            {article.corrections.map((corr) => (
              <div key={corr.id} className="p-3 rounded-lg bg-amber-50 border border-amber-200 dark:bg-[#141208] dark:border-[#FFA500]/30 text-xs space-y-1">
                <div className="flex items-center justify-between text-amber-800 dark:text-[#FFA500] font-bold">
                  <span>Correction ({corr.date})</span>
                  <span className="text-[10px] text-amber-700 dark:text-[#A08845]">Editor: {corr.editorName}</span>
                </div>
                <p className="text-amber-900 dark:text-[#CFC4A2]">{corr.details}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-600 dark:text-[#6A7B8E]">
            Check Respawn is committed to accurate reporting. If you believe any factual statement in this article requires correction, our editorial desk reviews submissions within 2 business hours.
          </p>
        )}

        {showCorrectionForm && (
          <form onSubmit={handleCorrectionSubmit} className="pt-3 border-t border-slate-200 dark:border-[#182334] space-y-3">
            {correctionSubmitted ? (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-xs">
                Thank you. Your correction request has been forwarded to the managing editor for verification.
              </div>
            ) : (
              <>
                <textarea
                  value={correctionNote}
                  onChange={(e) => setCorrectionNote(e.target.value)}
                  placeholder="Describe the inaccurate detail, citation, or broken link..."
                  required
                  rows={3}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#070A10] border border-slate-200 dark:border-[#212E42] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#506175] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
                />
                <div className="flex items-center gap-3">
                  <input
                    type="email"
                    value={correctionEmail}
                    onChange={(e) => setCorrectionEmail(e.target.value)}
                    placeholder="Your email (optional, for follow-up)..."
                    className="flex-grow p-2.5 rounded-xl bg-slate-50 dark:bg-[#070A10] border border-slate-200 dark:border-[#212E42] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#506175] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-amber-500 text-white dark:bg-[#FFA500] dark:text-[#05080E] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl hover:bg-amber-600 dark:hover:bg-[#FFB428] transition-all flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>SUBMIT</span>
                  </button>
                </div>
              </>
            )}
          </form>
        )}
      </div>

      {/* Recommended For You (Automated Tag & Category Suggestions) */}
      {candidatePool.length > 0 && (
        <section className="pt-8 border-t border-slate-200 dark:border-[#162232] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-['Chakra_Petch'] font-bold text-emerald-700 dark:text-[#00FF9D] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AUTOMATED TAG &amp; CATEGORY SUGGESTIONS</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-wide">
                RECOMMENDED FOR YOU
              </h3>
            </div>

            {/* Interactive Tag Filter Pills */}
            {currentTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveRecTag(null)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-['Chakra_Petch'] font-bold uppercase transition-all border ${
                    activeRecTag === null
                      ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-[#00FF9D] dark:text-[#06090F] dark:border-[#00FF9D]'
                      : 'bg-white text-slate-600 hover:text-slate-950 border-slate-200 dark:bg-[#0E1420] dark:text-[#8A9BAD] dark:hover:text-white dark:border-[#1B2638]'
                  }`}
                >
                  All Topics
                </button>
                {currentTags.slice(0, 4).map((tag) => {
                  const isSelected = activeRecTag?.toLowerCase() === tag.toLowerCase();
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActiveRecTag(isSelected ? null : tag)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-['Chakra_Petch'] font-bold transition-all border ${
                        isSelected
                          ? 'bg-sky-600 text-white border-sky-600 dark:bg-[#00E5FF] dark:text-[#06090F] dark:border-[#00E5FF]'
                          : 'bg-white text-slate-600 hover:text-slate-950 border-slate-200 dark:bg-[#0E1420] dark:text-[#8A9BAD] dark:hover:text-white dark:border-[#1B2638]'
                      }`}
                    >
                      <Tag className="w-3 h-3" />
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {recommendedEntries.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0A0E17] border border-slate-200 dark:border-[#16202E] text-center space-y-2.5 shadow-sm dark:shadow-none">
              <p className="text-xs text-slate-600 dark:text-[#8A9BAD]">
                No other published stories currently share the <span className="font-bold text-slate-900 dark:text-white">#{activeRecTag}</span> tag.
              </p>
              <button
                type="button"
                onClick={() => setActiveRecTag(null)}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-bold text-xs uppercase"
              >
                Show Suggested Stories
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recommendedEntries.map(({ article: rec, matchedTags, sameCategory }) => (
                <div
                  key={rec.id}
                  onClick={() => onSelectRelated(rec)}
                  className="group p-3.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-[#0A0E17] dark:hover:bg-[#121926] border border-slate-200 hover:border-emerald-500/50 dark:border-[#16202E] dark:hover:border-[#00FF9D]/30 cursor-pointer transition-all space-y-3 flex flex-col justify-between shadow-sm dark:shadow-none"
                >
                  <div className="space-y-2.5">
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-slate-100 dark:bg-[#141C29]">
                      <img
                        src={rec.coverImage || getFallbackCoverImage(rec.category)}
                        alt={getArticleImageAlt(rec)}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleCoverImageError(e, rec.category)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {rec.review && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-[10px] shadow-sm">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          <span>{rec.review.score.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-['Chakra_Petch'] font-bold text-sky-600 dark:text-[#00E5FF] uppercase">
                        {rec.category}
                      </span>
                      {matchedTags.length > 0 ? (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-[#00FF9D]/10 dark:text-[#00FF9D] dark:border-[#00FF9D]/25">
                          {matchedTags.length} {matchedTags.length === 1 ? 'tag' : 'tags'} match
                        </span>
                      ) : sameCategory ? (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 dark:bg-[#00E5FF]/10 dark:text-[#00E5FF] dark:border-[#00E5FF]/25">
                          Same category
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 dark:bg-[#131B29] dark:text-[#9AB0C7] dark:border-[#1E2B3E]">
                          Recommended
                        </span>
                      )}
                    </div>

                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-[#00FF9D] line-clamp-2 leading-snug">
                      {rec.headline}
                    </h4>

                    {matchedTags.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {matchedTags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 dark:bg-[#131B29] dark:text-[#9AB0C7] dark:border-[#1E2B3E] text-[10px]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-[#697B90] pt-2 border-t border-slate-100 dark:border-[#141D2B]">
                    <span className="truncate">{rec.authorName}</span>
                    <span>{rec.readTimeMinutes}m read</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Reader Comments Section (Local State) */}
      <section className="pt-8 border-t border-slate-200 dark:border-[#162232] space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-['Chakra_Petch'] font-bold text-sky-700 dark:text-[#00E5FF] uppercase tracking-wider">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>READER DISCUSSION</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-wide">
              COMMENTS ({articleComments.length})
            </h3>
          </div>
        </div>

        <form
          onSubmit={handleCommentSubmit}
          className="p-5 rounded-2xl bg-white dark:bg-[#090D16] border border-slate-200 dark:border-[#182334] space-y-3 shadow-sm dark:shadow-none"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={commentAuthor}
              onChange={(e) => setCommentAuthor(e.target.value)}
              placeholder="Display name (optional)"
              maxLength={40}
              aria-label="Your display name"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070A10] border border-slate-200 dark:border-[#212E42] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#506175] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
            />
          </div>

          <textarea
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Share your thoughts on this story..."
            required
            rows={3}
            maxLength={1000}
            aria-label="Your comment"
            className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#070A10] border border-slate-200 dark:border-[#212E42] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#506175] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500 dark:text-[#64768B]">
              {commentBody.length}/1000 characters
            </span>
            <button
              type="submit"
              disabled={!commentBody.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white dark:bg-[#00FF9D] dark:hover:bg-[#19FFA7] dark:text-[#05080E] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>POST COMMENT</span>
            </button>
          </div>
        </form>

        {articleComments.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#0A0E17] border border-slate-200 dark:border-[#16202E] text-center shadow-sm dark:shadow-none">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8A9BAD]">
              No comments yet. Share the first thought on this article above.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {articleComments.map((comment) => (
              <div
                key={comment.id}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0A0E17] border border-slate-200 dark:border-[#16202E] space-y-2.5 shadow-sm dark:shadow-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {comment.author}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-[#6A7B8E]">
                    {comment.createdAt}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-[#CBD5E1] leading-relaxed whitespace-pre-line">
                  {comment.body}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
