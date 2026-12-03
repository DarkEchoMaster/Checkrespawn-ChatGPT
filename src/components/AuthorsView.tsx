import React, { useState } from 'react';
import { Author, Article } from '../types.js';
import { Search, ShieldCheck, Gamepad2 } from 'lucide-react';
import {
  getFallbackCoverImage,
  handleCoverImageError,
  getAvatarSrc,
  handleAvatarImageError,
} from '../utils/imageFallback.js';
import { getArticleImageAlt } from '../utils/seo.js';

interface AuthorsViewProps {
  authors: Author[];
  articles: Article[];
  onSelectArticle: (article: Article) => void;
}

export const AuthorsView: React.FC<AuthorsViewProps> = ({ authors, articles, onSelectArticle }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [activeAuthor, setActiveAuthor] = useState<Author | null>(null);

  // Extract all unique specialties
  const allSpecialties = ['All', ...Array.from(new Set(authors.flatMap((a) => a.specialties)))].slice(0, 14);

  const filteredAuthors = authors.filter((auth) => {
    const matchSearch =
      auth.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      auth.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      auth.bio.toLowerCase().includes(searchQuery.toLowerCase());
    const matchSpec =
      selectedSpecialty === 'All' ||
      auth.specialties.some((s) => s.toLowerCase() === selectedSpecialty.toLowerCase());
    return matchSearch && matchSpec;
  });

  // Get articles authored by the activeAuthor
  const authorArticles = activeAuthor
    ? articles.filter((a) => a.authorId === activeAuthor.id || a.authorName === activeAuthor.name)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="rounded-2xl p-8 bg-gradient-to-r from-white via-slate-50 to-white dark:from-[#0C111C] dark:via-[#0E1624] dark:to-[#0A0D16] border border-slate-200 dark:border-[#1C283B] space-y-3 relative overflow-hidden shadow-sm dark:shadow-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 dark:bg-[#00FF9D]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-xs font-['Chakra_Petch'] font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>EDITORIAL MASTHEAD &amp; BEATS</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-tight">
          MEET OUR <span className="text-emerald-600 dark:text-[#00FF9D]">{authors.length} APPROVED EDITORS</span> &amp; WRITERS
        </h1>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8E9EB2] max-w-2xl leading-relaxed">
          Check Respawn is powered by a diverse newsroom of seasoned critics, hardware engineers, indie scouts, and competitive champions. Every review is produced by someone who personally completed and stress-tested the game.
        </p>

        {/* Quick Stats Bar */}
        <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-[#7F91A5] border-t border-slate-200 dark:border-[#182335]">
          <div>
            <span className="font-['Chakra_Petch'] font-black text-slate-900 dark:text-white text-base mr-1.5">{authors.length}</span>
            <span>Contributors</span>
          </div>
          <div>
            <span className="font-['Chakra_Petch'] font-black text-emerald-600 dark:text-[#00FF9D] text-base mr-1.5">
              {authors.filter((a) => a.permissions.canPublishReviews).length}
            </span>
            <span>Accredited Reviewers</span>
          </div>
          <div>
            <span className="font-['Chakra_Petch'] font-black text-sky-600 dark:text-[#00E5FF] text-base mr-1.5">100%</span>
            <span>Disclosure Rate</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 dark:text-[#5D6F85] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, beat, or bio..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#090D15] border border-slate-200 dark:border-[#1A2536] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#506175] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
            />
          </div>

          {/* Specialty Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full py-1">
            {allSpecialties.map((spec) => (
              <button
                key={spec}
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-3 py-1.5 rounded-lg text-xs font-['Chakra_Petch'] font-bold whitespace-nowrap transition-all uppercase ${
                  selectedSpecialty === spec
                    ? 'bg-emerald-600 text-white shadow-sm dark:bg-[#00FF9D] dark:text-[#06090F] dark:shadow-[0_0_12px_rgba(0,255,157,0.4)]'
                    : 'bg-white text-slate-600 hover:text-slate-950 hover:bg-slate-100 border border-slate-200 dark:bg-[#0E1420] dark:text-[#8697AA] dark:hover:text-white dark:hover:bg-[#162030] dark:border-[#1A2536]'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Authors Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredAuthors.map((author) => {
          const isSelected = activeAuthor?.id === author.id;
          return (
            <div
              key={author.id}
              onClick={() => setActiveAuthor(isSelected ? null : author)}
              className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4 shadow-sm dark:shadow-none ${
                isSelected
                  ? 'bg-emerald-50/40 border-emerald-500 shadow-md dark:border-[#00FF9D] dark:shadow-[0_0_20px_rgba(0,255,157,0.2)] dark:bg-[#0C121F]'
                  : 'bg-white border-slate-200 hover:border-sky-400 hover:bg-slate-50/70 dark:bg-[#090D16] dark:border-[#172132] dark:hover:border-[#00E5FF]/40 dark:hover:bg-[#0E1522]'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={getAvatarSrc(author.avatar)}
                    alt={`${author.name}, ${author.role} at Check Respawn`}
                    referrerPolicy="no-referrer"
                    onError={handleAvatarImageError}
                    className="w-12 h-12 rounded-full object-cover border-2 border-slate-200 dark:border-[#1E2B3E] flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white truncate">
                      {author.name}
                    </h3>
                    <p className="text-[11px] text-sky-600 dark:text-[#00E5FF] truncate font-medium">{author.role}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-[#8293A6] line-clamp-2 leading-relaxed">{author.bio}</p>

                {/* Specialties chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {author.specialties.slice(0, 3).map((spec) => (
                    <span
                      key={spec}
                      className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 dark:bg-[#121926] dark:text-[#A0B0C4] text-[10px] font-mono dark:border-[#1C2739]"
                    >
                      {spec}
                    </span>
                  ))}
                  {author.specialties.length > 3 && (
                    <span className="text-[10px] text-slate-500 dark:text-[#55697F] self-center">
                      +{author.specialties.length - 3}
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom Meta */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#151E2D] flex items-center justify-between text-[11px] text-slate-500 dark:text-[#63768B]">
                <div className="flex items-center gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00FF9D]" />
                  <span>{author.totalArticles || 12} stories</span>
                </div>
                {author.permissions.canPublishReviews && (
                  <span className="text-emerald-700 dark:text-[#00FF9D] font-bold text-[10px]">VERIFIED REVIEWER</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Author Detail Overlay or Drawer */}
      {activeAuthor && (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#090E17] border border-emerald-400 dark:border-[#00FF9D]/40 space-y-6 animate-in slide-in-from-top duration-300 shadow-lg dark:shadow-none">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-[#172335]">
            <div className="flex items-center gap-4">
              <img
                src={getAvatarSrc(activeAuthor.avatar)}
                alt={`${activeAuthor.name}, ${activeAuthor.role} at Check Respawn`}
                referrerPolicy="no-referrer"
                onError={handleAvatarImageError}
                className="w-16 h-16 rounded-full object-cover border-2 border-emerald-500 dark:border-[#00FF9D]"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white">
                    {activeAuthor.name}
                  </h3>
                  {activeAuthor.permissions.canPublishReviews && (
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-[#00FF9D]/15 dark:text-[#00FF9D] text-[10px] font-bold dark:border-[#00FF9D]/30">
                      APPROVED REVIEWER
                    </span>
                  )}
                </div>
                <p className="text-xs text-sky-600 dark:text-[#00E5FF] font-medium">{activeAuthor.role}</p>
                <p className="text-xs text-slate-600 dark:text-[#8A9BAD] mt-1 max-w-xl">{activeAuthor.bio}</p>
              </div>
            </div>

            <button
              onClick={() => setActiveAuthor(null)}
              className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-['Chakra_Petch'] font-bold text-slate-700 hover:text-slate-950 dark:bg-[#141D2B] dark:text-[#A5B7CC] dark:hover:text-white transition-colors"
            >
              CLOSE DOSSIER
            </button>
          </div>

          {/* Published Articles by this author */}
          <div className="space-y-3">
            <h4 className="text-xs font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              COVERAGE BY {activeAuthor.name.toUpperCase()}
            </h4>

            {authorArticles.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-[#6A7B8E]">
                No recent stories published in current cycle for this writer. Check back as daily slots rotate.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {authorArticles.map((art) => (
                  <div
                    key={art.id}
                    onClick={() => onSelectArticle(art)}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-[#0D131F] dark:hover:bg-[#131B2A] border border-slate-200 hover:border-emerald-400 dark:border-[#192435] dark:hover:border-[#00FF9D]/30 cursor-pointer transition-all space-y-2"
                  >
                    <div className="aspect-video rounded-lg overflow-hidden bg-slate-200 dark:bg-[#121A26]">
                      <img
                        src={art.coverImage || getFallbackCoverImage(art.category)}
                        alt={getArticleImageAlt(art)}
                        referrerPolicy="no-referrer"
                        onError={(e) => handleCoverImageError(e, art.category)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[10px] font-['Chakra_Petch'] font-bold text-sky-600 dark:text-[#00E5FF] uppercase">
                      {art.category}
                    </span>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">{art.headline}</h5>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
