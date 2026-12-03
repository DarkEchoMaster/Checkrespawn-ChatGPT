import React, { useState, useEffect, useId } from 'react';
import { Search, X } from 'lucide-react';
import { Article, Author } from '../types.js';
import { getAvatarSrc, handleAvatarImageError } from '../utils/imageFallback.js';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectArticle: (article: Article) => void;
  onSelectAuthor: (author: Author) => void;
  articles: Article[];
  authors: Author[];
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectArticle,
  onSelectAuthor,
  articles,
  authors,
}) => {
  const [query, setQuery] = useState('');
  const searchInputId = useId();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanQuery = query.toLowerCase().trim();

  const filteredArticles = cleanQuery
    ? articles.filter(
        (a) =>
          a.headline.toLowerCase().includes(cleanQuery) ||
          a.summary.toLowerCase().includes(cleanQuery) ||
          a.category.toLowerCase().includes(cleanQuery) ||
          a.tags.some((t) => t.toLowerCase().includes(cleanQuery)) ||
          a.authorName.toLowerCase().includes(cleanQuery)
      )
    : [];

  const filteredAuthors = cleanQuery
    ? authors.filter(
        (auth) =>
          auth.name.toLowerCase().includes(cleanQuery) ||
          auth.role.toLowerCase().includes(cleanQuery) ||
          auth.specialties.some((s) => s.toLowerCase().includes(cleanQuery))
      )
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-[#202C3E] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-slate-200 dark:border-[#1A2536] flex items-center gap-3 bg-slate-50 dark:bg-[#080C13]">
          <Search className="w-5 h-5 text-emerald-600 dark:text-[#00FF9D]" />
          <input
            id={searchInputId}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stories, reviews, tags, or staff writers..."
            autoFocus
            className="flex-grow bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#5D6F85] focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-slate-500 hover:text-slate-900 dark:text-[#687B91] dark:hover:text-white p-1 text-xs"
            >
              Clear
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-[#141C28] dark:hover:bg-[#1E2838] dark:text-[#8697AB] dark:hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Body */}
        <div className="overflow-y-auto p-4 space-y-6 flex-grow">
          {cleanQuery === '' ? (
            <div className="text-center py-10 text-xs text-slate-500 dark:text-[#6A7B8F] space-y-3">
              <p>Type to search across Check Respawn editorial database.</p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <span className="text-[11px] text-slate-400 dark:text-[#4F6075]">Quick suggestions:</span>
                {['GTA VI', 'Reviews', 'Switch 2', 'Indie Games', 'Elden Ring', 'Hardware'].map(
                  (tag) => (
                    <button
                      key={tag}
                      onClick={() => setQuery(tag)}
                      className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-950 border border-slate-200 dark:bg-[#131A26] dark:hover:bg-[#1C2638] dark:text-[#93A5BA] dark:hover:text-white text-[11px] dark:border-[#1E293B]"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Authors matched */}
              {filteredAuthors.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-['Chakra_Petch'] font-bold text-sky-600 dark:text-[#00E5FF] uppercase tracking-wider">
                    STAFF CONTRIBUTORS ({filteredAuthors.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredAuthors.slice(0, 4).map((auth) => (
                      <div
                        key={auth.id}
                        onClick={() => {
                          onSelectAuthor(auth);
                          onClose();
                        }}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-sky-400 dark:bg-[#101724] dark:hover:bg-[#172133] dark:border-[#1A2536] dark:hover:border-[#00E5FF]/40 cursor-pointer transition-all"
                      >
                        <img
                          src={getAvatarSrc(auth.avatar)}
                          alt={`${auth.name}, ${auth.role} at Check Respawn`}
                          referrerPolicy="no-referrer"
                          onError={handleAvatarImageError}
                          className="w-9 h-9 rounded-full object-cover border border-sky-400/50 dark:border-[#00E5FF]/30"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{auth.name}</div>
                          <div className="text-[11px] text-slate-600 dark:text-[#7A8B9E] truncate">{auth.role}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Articles matched */}
              <div className="space-y-2">
                <h4 className="text-[11px] font-['Chakra_Petch'] font-bold text-emerald-700 dark:text-[#00FF9D] uppercase tracking-wider">
                  ARTICLES &amp; REVIEWS ({filteredArticles.length})
                </h4>
                {filteredArticles.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-[#6A7B8F] py-4 text-center">
                    No articles found matching &quot;{query}&quot;.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {filteredArticles.map((article) => (
                      <div
                        key={article.id}
                        onClick={() => {
                          onSelectArticle(article);
                          onClose();
                        }}
                        className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-emerald-400 dark:bg-[#0E131E] dark:hover:bg-[#141C2B] dark:border-[#182333] dark:hover:border-[#00FF9D]/30 cursor-pointer transition-all flex items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 text-[10px]">
                            <span className="text-sky-600 dark:text-[#00E5FF] font-['Chakra_Petch'] font-bold uppercase">
                              {article.category}
                            </span>
                            <span className="text-slate-400 dark:text-[#516377]">•</span>
                            <span className="text-slate-600 dark:text-[#7A8B9E]">{article.authorName}</span>
                          </div>
                          <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                            {article.headline}
                          </h5>
                        </div>
                        {article.review && (
                          <div className="px-2 py-0.5 rounded bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#05080E] font-['Chakra_Petch'] font-black text-xs flex-shrink-0">
                            {article.review.score.toFixed(1)}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
