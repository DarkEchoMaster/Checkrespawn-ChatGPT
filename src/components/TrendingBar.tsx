import React from 'react';
import { Flame } from 'lucide-react';

interface TrendingBarProps {
  onTagClick: (tag: string) => void;
  selectedTag?: string;
}

const trendingTopics = [
  'News',
  'Reviews',
  'Indie Games',
  'PC Gaming',
  'PlayStation',
  'Xbox',
  'Nintendo',
  'Steam',
  'Game Releases',
  'Game Updates',
  'Esports',
  'Gaming Hardware',
  'Industry',
  'Guides',
  'Cross-Play',
  'Mods & Community',
  'Game Preservation',
  'Game Development',
];

export const TrendingBar: React.FC<TrendingBarProps> = ({ onTagClick, selectedTag }) => {
  return (
    <div className="w-full bg-slate-100/80 dark:bg-[#080C12] border-b border-slate-200 dark:border-[#151D2A] py-2.5 overflow-x-auto scrollbar-thin transition-colors">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 flex items-center gap-3 text-xs whitespace-nowrap">
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-red-600 dark:bg-[#FF3B30]/10 dark:border-[#FF3B30]/30 dark:text-[#FF5A50] font-['Chakra_Petch'] font-bold tracking-wider uppercase shrink-0">
          <Flame className="w-3.5 h-3.5 text-red-600 dark:text-[#FF5A50]" />
          <span>TRENDING</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onClick={() => onTagClick('')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all border ${
              !selectedTag
                ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-[#00FF9D] dark:text-[#060A10] dark:border-[#00FF9D]'
                : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-200/70 dark:text-[#96A6BA] dark:bg-[#0F1622] dark:border-[#1A2536] dark:hover:bg-[#162030]'
            }`}
          >
            ALL
          </button>
          {trendingTopics.map((topic) => {
            const isSelected = selectedTag?.toLowerCase() === topic.toLowerCase();
            return (
              <button
                key={topic}
                type="button"
                onClick={() => onTagClick(topic)}
                aria-pressed={isSelected}
                className={`px-3 py-1 rounded text-xs font-medium transition-all border ${
                  isSelected
                    ? 'bg-emerald-600 text-white font-bold border-emerald-600 shadow-sm dark:bg-[#00FF9D] dark:text-[#060A10] dark:border-[#00FF9D] dark:shadow-[0_0_10px_rgba(0,255,157,0.4)]'
                    : 'text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-200/70 border-slate-200 dark:text-[#96A6BA] dark:hover:text-white dark:bg-[#0F1622] dark:hover:bg-[#162030] dark:border-[#1A2536]'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
