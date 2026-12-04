import React, { useState } from 'react';
import { Article } from '../types.js';
import { Send, Flame, CheckCircle } from 'lucide-react';
import { getFallbackCoverImage, handleCoverImageError } from '../utils/imageFallback.js';
import { getArticleImageAlt } from '../utils/seo.js';

interface RightRailProps {
  popularArticles: Article[];
  onSelectArticle: (article: Article) => void;
  onOpenSubscribe: () => void;
}

export const RightRail: React.FC<RightRailProps> = ({
  popularArticles,
  onSelectArticle,
  onOpenSubscribe,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubscribed(true);
    setTimeout(() => {
      setSubscribed(false);
      setEmail('');
    }, 4000);
  };

  return (
    <aside className="w-full space-y-8">

      {/* POPULAR POSTS */}
      <div className="rounded-xl p-5 bg-white dark:bg-[#090D15] border border-slate-200 dark:border-[#16202F] shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-wider flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-sky-600 dark:text-[#00E5FF]" />
            <span>POPULAR STORIES</span>
          </h3>
          <span className="text-[11px] font-mono text-slate-500 dark:text-[#6A7B8E]">24H STATS</span>
        </div>

        <div className="space-y-4">
          {popularArticles.slice(0, 5).map((article, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={article.id}
                onClick={() => onSelectArticle(article)}
                className="group flex items-start gap-3.5 cursor-pointer pb-3 border-b border-slate-100 dark:border-[#141C29] last:border-0 last:pb-0"
              >
                {/* Numeric Rank */}
                <span
                  className={`text-xl font-black font-['Chakra_Petch'] leading-none flex-shrink-0 w-5 pt-0.5 ${
                    rank === 1
                      ? 'text-emerald-600 dark:text-[#00FF9D]'
                      : rank === 2
                      ? 'text-sky-600 dark:text-[#00E5FF]'
                      : rank === 3
                      ? 'text-lime-600 dark:text-[#70E000]'
                      : 'text-slate-400 dark:text-[#445367]'
                  }`}
                >
                  {rank}
                </span>

                {/* Thumbnail Image */}
                <div className="w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-[#121A26] border border-slate-200 dark:border-[#1B2638]">
                  <img
                    src={article.coverImage || getFallbackCoverImage(article.category)}
                    alt={getArticleImageAlt(article)}
                    referrerPolicy="no-referrer"
                    onError={(e) => handleCoverImageError(e, article.category)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Content */}
                <div className="space-y-1 min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-[#00FF9D] transition-colors line-clamp-2 leading-snug">
                    {article.headline}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-[#6E7F93]">
                    <span className="text-sky-600 dark:text-[#00E5FF] font-medium">{article.category}</span>
                    <span>•</span>
                    <span>{(article.views || 12000).toLocaleString()} views</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* NEWSLETTER SIGNUP BOX */}
      <div className="rounded-xl p-5 bg-gradient-to-br from-white to-slate-50 dark:from-[#0F1624] dark:to-[#090D16] border border-slate-200 dark:border-[#1E2B3E] relative overflow-hidden shadow-sm dark:shadow-none">
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-400/10 dark:bg-[#00E5FF]/5 rounded-full blur-2xl pointer-events-none" />

        <h3 className="text-sm font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-wider mb-1">
          CHECK RESPAWN DISPATCH
        </h3>
        <p className="text-xs text-slate-600 dark:text-[#8A9BAD] mb-3 leading-relaxed">
          Zero corporate slop. Curated weekly reviews, hardware benchmarks, and verified indie discoveries.
        </p>

        {subscribed ? (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-xs">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>Welcome to the team. Confirmation dispatched!</span>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="space-y-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address..."
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070A10] border border-slate-200 dark:border-[#222E42] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#58687D] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
            />
            <button
              type="submit"
              className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white dark:bg-[#00E5FF] dark:hover:bg-[#2CE8FF] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm dark:shadow-[0_0_12px_rgba(0,229,255,0.3)]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>JOIN 85,000+ GAMERS</span>
            </button>
          </form>
        )}
      </div>
    </aside>
  );
};
