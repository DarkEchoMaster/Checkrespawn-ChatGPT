import React from 'react';
import { Article } from '../types.js';
import { Clock, Star, Eye } from 'lucide-react';
import {
  getFallbackCoverImage,
  handleCoverImageError,
  getAvatarSrc,
  handleAvatarImageError,
} from '../utils/imageFallback.js';
import { getArticleImageAlt } from '../utils/seo.js';

interface ArticleCardProps {
  article: Article;
  onSelect: (article: Article) => void;
  layout?: 'card' | 'compact' | 'lead';
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  onSelect,
  layout = 'card',
}) => {
  const getCategoryColor = (cat: string, overlay = false) => {
    if (overlay) {
      switch (cat.toLowerCase()) {
        case 'news':
          return 'bg-white/95 text-sky-800 border-sky-300 dark:bg-[#00E5FF]/15 dark:text-[#00E5FF] dark:border-[#00E5FF]/40 backdrop-blur-sm';
        case 'reviews':
          return 'bg-white/95 text-emerald-800 border-emerald-300 dark:bg-[#00FF9D]/15 dark:text-[#00FF9D] dark:border-[#00FF9D]/40 backdrop-blur-sm';
        case 'indie games':
          return 'bg-white/95 text-violet-800 border-violet-300 dark:bg-[#B066FF]/15 dark:text-[#C98BFF] dark:border-[#B066FF]/40 backdrop-blur-sm';
        case 'features':
          return 'bg-white/95 text-amber-800 border-amber-300 dark:bg-[#FFB800]/15 dark:text-[#FFC42E] dark:border-[#FFB800]/40 backdrop-blur-sm';
        case 'guides':
          return 'bg-white/95 text-cyan-800 border-cyan-300 dark:bg-[#00B4D8]/15 dark:text-[#48CAE4] dark:border-[#00B4D8]/40 backdrop-blur-sm';
        case 'hardware':
          return 'bg-white/95 text-teal-800 border-teal-300 dark:bg-[#06D6A0]/15 dark:text-[#06D6A0] dark:border-[#06D6A0]/40 backdrop-blur-sm';
        default:
          return 'bg-white/95 text-slate-800 border-slate-300 dark:bg-[#8E9EB2]/15 dark:text-[#A0B2C6] dark:border-[#8E9EB2]/40 backdrop-blur-sm';
      }
    }

    switch (cat.toLowerCase()) {
      case 'news':
        return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-[#00E5FF]/10 dark:text-[#00E5FF] dark:border-[#00E5FF]/30';
      case 'reviews':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-[#00FF9D]/10 dark:text-[#00FF9D] dark:border-[#00FF9D]/30';
      case 'indie games':
        return 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-[#B066FF]/10 dark:text-[#C98BFF] dark:border-[#B066FF]/30';
      case 'features':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-[#FFB800]/10 dark:text-[#FFC42E] dark:border-[#FFB800]/30';
      case 'guides':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-[#00B4D8]/10 dark:text-[#48CAE4] dark:border-[#00B4D8]/30';
      case 'hardware':
        return 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-[#06D6A0]/10 dark:text-[#06D6A0] dark:border-[#06D6A0]/30';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-[#8E9EB2]/10 dark:text-[#A0B2C6] dark:border-[#8E9EB2]/30';
    }
  };

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Recent';
    }
  };

  if (layout === 'compact') {
    return (
      <a
        href={`/article/${encodeURIComponent(article.slug || article.id)}`}
        onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onSelect(article);
        }}
        aria-label={`Read article: ${article.headline}`}
        className="group flex gap-3 p-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-emerald-500/50 dark:bg-[#0B0F17] dark:hover:bg-[#121824] dark:border-[#17202E] dark:hover:border-[#00FF9D]/30 transition-all cursor-pointer shadow-sm dark:shadow-none"
      >
        <div className="relative w-24 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-[#121A26]">
          <img
            src={article.coverImage || getFallbackCoverImage(article.category)}
            alt={getArticleImageAlt(article)}
            referrerPolicy="no-referrer"
            onError={(e) => handleCoverImageError(e, article.category)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {article.review && (
            <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#05080E] font-['Chakra_Petch'] font-black text-[10px]">
              {article.review.score.toFixed(1)}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between flex-grow min-w-0">
          <div>
            <span
              className={`inline-block text-[10px] font-['Chakra_Petch'] font-bold px-1.5 py-0.5 rounded border mb-1 uppercase ${getCategoryColor(
                article.category
              )}`}
            >
              {article.category}
            </span>
            <h4 className="text-xs font-bold text-slate-900 group-hover:text-sky-700 dark:text-white dark:group-hover:text-[#00E5FF] transition-colors line-clamp-2 leading-snug">
              {article.headline}
            </h4>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-[#7E8E9F] mt-1">
            <span>{article.authorName}</span>
            <span>•</span>
            <span>{formatDate(article.publishedAt)}</span>
            <span>•</span><span className="inline-flex items-center gap-1"><Eye className="w-3 h-3" />{Number(article.views || 0).toLocaleString()}</span>
          </div>
        </div>
      </a>
    );
  }

  return (
    <a
      href={`/article/${encodeURIComponent(article.slug || article.id)}`}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onSelect(article);
      }}
      aria-label={`Read article: ${article.headline}`}
      className="block h-full"
    >
    <article
      className="group flex flex-col rounded-xl overflow-hidden bg-white hover:bg-slate-50/80 border border-slate-200 hover:border-sky-500/60 dark:bg-[#0A0E16] dark:hover:bg-[#0E1420] dark:border-[#172130] dark:hover:border-[#00E5FF]/40 transition-all duration-300 shadow-sm hover:shadow-md dark:shadow-md cursor-pointer h-full"
    >
      {/* Cover Image Container */}
      <div className="relative w-full aspect-video overflow-hidden bg-slate-100 dark:bg-[#111722]">
        <img
          src={article.coverImage || getFallbackCoverImage(article.category)}
          alt={getArticleImageAlt(article)}
          referrerPolicy="no-referrer"
          onError={(e) => handleCoverImageError(e, article.category)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Gradient vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15 dark:from-[#0A0E16] dark:via-transparent dark:to-black/30" />

        {/* Category Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-0.5 rounded text-[11px] font-['Chakra_Petch'] font-bold uppercase tracking-wider border shadow-sm ${getCategoryColor(
              article.category,
              true
            )}`}
          >
            {article.category}
          </span>
        </div>

        {/* Review Score Badge if applicable */}
        {article.review && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-xs shadow-md dark:shadow-[0_0_12px_rgba(0,255,157,0.5)]">
            <Star className="w-3 h-3 fill-current" />
            <span>{article.review.score.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-grow justify-between space-y-4">
        <div className="space-y-2">
          <h3 className="text-base sm:text-lg font-['Chakra_Petch'] font-bold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-[#00FF9D] transition-colors line-clamp-2 leading-snug">
            {article.headline}
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8E9EB2] line-clamp-2 leading-relaxed font-normal">
            {article.summary}
          </p>
        </div>

        {/* Footer Meta */}
        <div className="pt-3 border-t border-slate-100 dark:border-[#16202E] flex items-center justify-between text-xs text-slate-500 dark:text-[#708194]">
          <div className="flex items-center gap-2">
            <img
              src={getAvatarSrc(article.authorAvatar)}
              alt={`${article.authorName} — Check Respawn contributor portrait`}
              referrerPolicy="no-referrer"
              onError={handleAvatarImageError}
              className="w-5 h-5 rounded-full object-cover border border-slate-200 dark:border-[#1E2B3D]"
            />
            <span className="text-slate-700 group-hover:text-slate-950 dark:text-[#A2B1C2] dark:group-hover:text-white transition-colors truncate max-w-[120px] font-medium dark:font-normal">
              {article.authorName}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-sky-600 dark:text-[#00E5FF]" />
              <span>{article.readTimeMinutes}m</span>
            </div>
            <span>•</span>
            <span>{formatDate(article.publishedAt)}</span>
            <span className="inline-flex items-center gap-1"><Eye className="w-3 h-3" />{Number(article.views || 0).toLocaleString()} views</span>
          </div>
        </div>
      </div>
    </article>
    </a>
  );
};
