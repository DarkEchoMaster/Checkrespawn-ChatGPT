import React, { useState } from 'react';
import { Article } from '../types.js';
import { Rss, Send, Flame, CheckCircle } from 'lucide-react';
import { getFallbackCoverImage, handleCoverImageError } from '../utils/imageFallback.js';
import { getArticleImageAlt } from '../utils/seo.js';

interface RightRailProps {
  popularArticles: Article[];
  onSelectArticle: (article: Article) => void;
  onOpenRss: () => void;
  onOpenSubscribe: () => void;
}

export const RightRail: React.FC<RightRailProps> = ({
  popularArticles,
  onSelectArticle,
  onOpenRss,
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
      {/* STAY CONNECTED Box */}
      <div className="rounded-xl p-5 bg-white dark:bg-[#090D15] border border-slate-200 dark:border-[#16202F] shadow-sm">
        <h3 className="text-sm font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-wider mb-1">
          STAY CONNECTED
        </h3>
        <p className="text-xs text-slate-600 dark:text-[#8091A4] mb-4">
          News. Reviews. Discussions. Everywhere.
        </p>

        <div className="grid grid-cols-4 gap-2">
          {/* X / Twitter */}
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-sky-400 text-slate-600 hover:text-sky-600 dark:bg-[#0F1522] dark:hover:bg-[#152033] dark:border-[#1B2739] dark:hover:border-[#00E5FF]/40 dark:text-[#9EAFC4] dark:hover:text-[#00E5FF] transition-all group"
          >
            <svg className="w-5 h-5 fill-current transition-transform group-hover:scale-110" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span className="text-[10px] font-['Chakra_Petch'] font-bold mt-1">X</span>
          </a>

          {/* YouTube */}
          <a
            href="https://youtube.com"
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-300 text-slate-600 hover:text-red-600 dark:bg-[#0F1522] dark:hover:bg-[#152033] dark:border-[#1B2739] dark:hover:border-[#FF3B30]/40 dark:text-[#9EAFC4] dark:hover:text-[#FF3B30] transition-all group"
          >
            <svg className="w-5 h-5 fill-current transition-transform group-hover:scale-110" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
            <span className="text-[10px] font-['Chakra_Petch'] font-bold mt-1">YOUTUBE</span>
          </a>

          {/* Discord */}
          <a
            href="https://discord.com"
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-600 dark:bg-[#0F1522] dark:hover:bg-[#152033] dark:border-[#1B2739] dark:hover:border-[#5865F2]/40 dark:text-[#9EAFC4] dark:hover:text-[#5865F2] transition-all group"
          >
            <svg className="w-5 h-5 fill-current transition-transform group-hover:scale-110" viewBox="0 0 24 24">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
            </svg>
            <span className="text-[10px] font-['Chakra_Petch'] font-bold mt-1">DISCORD</span>
          </a>

          {/* RSS Feed */}
          <button
            onClick={onOpenRss}
            className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-slate-600 hover:text-amber-600 dark:bg-[#0F1522] dark:hover:bg-[#152033] dark:border-[#1B2739] dark:hover:border-[#FFA500]/40 dark:text-[#9EAFC4] dark:hover:text-[#FFA500] transition-all group"
          >
            <Rss className="w-5 h-5 transition-transform group-hover:scale-110" />
            <span className="text-[10px] font-['Chakra_Petch'] font-bold mt-1">RSS</span>
          </button>
        </div>
      </div>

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
