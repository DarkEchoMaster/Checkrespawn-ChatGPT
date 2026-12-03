import React from 'react';
import { Flame } from 'lucide-react';

interface TrendingBarProps {
  onTagClick: (tag: string) => void;
  selectedTag?: string;
}

export const TrendingBar: React.FC<TrendingBarProps> = ({ onTagClick, selectedTag }) => {
  const trendingTopics = [
    'GTA VI',
    'PlayStation State of Play',
    'Xbox Next Gen',
    'Nintendo Switch 2',
    'Game Pass',
    'Steam News',
    'Indie Games',
    'Esports',
    'AI in Gaming',
    'FromSoftware',
    'Unreal Engine 5',
  ];

  return (
    <div className="w-full bg-slate-100/80 dark:bg-[#080C12] border-b border-slate-200 dark:border-[#151D2A] py-2.5 overflow-x-auto scrollbar-thin transition-colors">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 flex items-center gap-3 text-xs whitespace-nowrap">
        {/* Flame Badge */}
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-red-600 dark:bg-[#FF3B30]/10 dark:border-[#FF3B30]/30 dark:text-[#FF5A50] font-['Chakra_Petch'] font-bold tracking-wider uppercase">
          <Flame className="w-3.5 h-3.5 text-red-600 dark:text-[#FF5A50] animate-pulse" />
          <span>TRENDING</span>
        </div>

        {/* Tags */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {trendingTopics.map((topic) => {
            const isSelected = selectedTag?.toLowerCase() === topic.toLowerCase();
            return (
              <button
                key={topic}
                onClick={() => onTagClick(topic)}
                className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-emerald-600 text-white font-bold shadow-sm dark:bg-[#00FF9D] dark:text-[#060A10] dark:shadow-[0_0_10px_rgba(0,255,157,0.4)]'
                    : 'text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-200/70 border border-slate-200 dark:text-[#96A6BA] dark:hover:text-white dark:bg-[#0F1622] dark:hover:bg-[#162030] dark:border-[#1A2536]'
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
