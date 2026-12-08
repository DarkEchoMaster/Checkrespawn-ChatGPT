import React from 'react';
import { Article } from '../types.js';
import { ArrowRight, Clock } from 'lucide-react';
import {
  getFallbackCoverImage,
  handleCoverImageError,
  getAvatarSrc,
  handleAvatarImageError,
} from '../utils/imageFallback.js';
import { getArticleImageAlt } from '../utils/seo.js';

interface HeroBannerProps {
  article: Article;
  onSelectArticle: (article: Article) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ article, onSelectArticle }) => {
  return (
    <a
      href={`/article/${encodeURIComponent(article.slug || article.id)}`}
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onSelectArticle(article);
      }}
      aria-label={`Read featured article: ${article.headline}`}
      className="relative block w-full rounded-2xl overflow-hidden cursor-pointer group bg-white dark:bg-[#0A0E17] border border-slate-200 dark:border-[#1C2738] shadow-[0_12px_36px_rgba(15,23,42,0.10)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.6)] transition-all duration-300 hover:border-emerald-500/60 dark:hover:border-[#00FF9D]/40"
    >
      {/* Background Image Layer with Adaptive Vignettes */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-slate-100 dark:bg-[#0A0E17]">
        <img
          src={article.coverImage || getFallbackCoverImage(article.category)}
          alt={getArticleImageAlt(article)}
          referrerPolicy="no-referrer"
          onError={(e) => handleCoverImageError(e, article.category)}
          className="w-full h-full object-cover object-center transform transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Multi-tier gradient overlay tailored for light and dark contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/60 to-transparent dark:from-[#060910] dark:via-[#060910]/70 dark:to-transparent transition-colors duration-300" />
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/55 to-transparent dark:from-[#060910] dark:via-[#060910]/75 dark:to-transparent w-full md:w-2/3 transition-colors duration-300" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(2,132,199,0.08),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(0,229,255,0.15),transparent_60%)]" />
      </div>

      {/* Content Layer in normal flow so it expands naturally and never clips */}
      <div className="relative z-10 min-h-[380px] sm:min-h-[420px] md:min-h-[480px] lg:min-h-[520px] p-5 sm:p-6 md:p-10 lg:p-14 flex flex-col justify-between gap-6 sm:gap-8">
        {/* Top Badges */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded bg-emerald-600 text-white border border-emerald-700 dark:bg-[#00FF9D]/15 dark:border-[#00FF9D]/40 dark:text-[#00FF9D] font-['Chakra_Petch'] font-black text-xs tracking-widest uppercase shadow-sm dark:shadow-[0_0_12px_rgba(0,255,157,0.3)]">
              FEATURED
            </span>
            <span className="px-3 py-1 rounded bg-white/90 backdrop-blur-sm border border-sky-600/30 text-sky-800 dark:bg-[#00E5FF]/10 dark:border-[#00E5FF]/30 dark:text-[#00E5FF] font-['Chakra_Petch'] font-bold text-xs tracking-wider uppercase shadow-sm dark:shadow-none">
              {article.category}
            </span>
          </div>

          {/* Right Side Glowing Motif */}
          <div className="hidden lg:flex flex-col items-end text-right opacity-95 group-hover:opacity-100 transition-opacity bg-white/85 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-sm dark:bg-transparent dark:backdrop-blur-none dark:p-0 dark:border-transparent dark:shadow-none flex-shrink-0">
            <span
              className="text-2xl font-black italic tracking-wide text-sky-600 dark:text-[#00E5FF] dark:drop-shadow-[0_0_15px_rgba(0,229,255,0.6)] font-['Chakra_Petch']"
              style={{ letterSpacing: '0.08em' }}
            >
              EXPLORE • PLAY
            </span>
            <span
              className="text-2xl font-black italic tracking-wide text-emerald-600 dark:text-[#00FF9D] dark:drop-shadow-[0_0_15px_rgba(0,255,157,0.6)] font-['Chakra_Petch']"
              style={{ letterSpacing: '0.08em' }}
            >
              DISCOVER • REPEAT
            </span>
          </div>
        </div>

        {/* Bottom Headline & Call to Action */}
        <div className="max-w-2xl space-y-4">
          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-['Chakra_Petch'] font-black uppercase text-slate-900 group-hover:text-emerald-700 dark:text-white leading-tight tracking-tight dark:group-hover:text-[#00FF9D] transition-colors">
              {article.headline}
            </h1>
            <p className="text-slate-700 dark:text-[#A2B3C8] text-sm md:text-base font-normal leading-relaxed line-clamp-3">
              {article.summary}
            </p>
          </div>

          {/* Metadata & Button Row */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-xs text-slate-600 dark:text-[#8292A6]">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <img
                  src={getAvatarSrc(article.authorAvatar)}
                  alt={`${article.authorName} — Check Respawn contributor portrait`}
                  referrerPolicy="no-referrer"
                  onError={handleAvatarImageError}
                  className="w-6 h-6 rounded-full border border-emerald-600/40 dark:border-[#00FF9D]/40 object-cover"
                />
                <span className="text-slate-900 dark:text-white font-semibold dark:font-medium">{article.authorName}</span>
              </div>

              <span>•</span>

              <div className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-[#00E5FF]" />
                <span>{article.readTimeMinutes} min read</span>
              </div>
            </div>

            <div className="flex-shrink-0">
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-sky-600 to-emerald-600 text-white dark:from-[#00E5FF] dark:to-[#00FF9D] dark:text-[#060A10] font-['Chakra_Petch'] font-black text-xs tracking-wider uppercase shadow-md dark:shadow-[0_0_15px_rgba(0,229,255,0.4)] dark:group-hover:shadow-[0_0_25px_rgba(0,255,157,0.7)] group-hover:translate-x-1 transition-all">
                <span>READ THE FEATURE</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </a>
  );
};
