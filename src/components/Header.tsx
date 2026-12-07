import React, { useState } from 'react';
import { CheckRespawnLogo } from './CheckRespawnLogo.js';
import { Search, Rss, Sun, Moon, Menu, X, Gamepad2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.js';

interface HeaderProps {
  currentSection: string;
  onSelectSection: (section: string) => void;
  onOpenSearch: () => void;
  onOpenSubscribe: () => void;
  onOpenRss: () => void;
  onSubmitGame: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentSection,
  onSelectSection,
  onOpenSearch,
  onOpenSubscribe,
  onOpenRss,
  onSubmitGame,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { label: 'HOME', section: 'Home' },
    { label: 'NEWS', section: 'News' },
    { label: 'REVIEWS', section: 'Reviews' },
    { label: 'INDIE GAMES', section: 'Indie Games' },
    { label: 'FEATURES', section: 'Features' },
    { label: 'GUIDES', section: 'Guides' },
    { label: 'INDUSTRY', section: 'Industry' },
    { label: 'HARDWARE', section: 'Hardware' },
    { label: 'AUTHORS', section: 'Authors' },
    { label: 'ABOUT', section: 'About' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full overflow-x-hidden bg-white/95 dark:bg-[#080B10]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#1A2332] transition-colors">
      {/* Top utility sub-bar */}
      <div className="border-b border-slate-200/80 dark:border-[#141B26]">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-1.5 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-[#8A99AD] min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-['Chakra_Petch'] font-semibold tracking-wider uppercase text-slate-500 dark:text-[#6E7F93] truncate">
              INDEPENDENT GAMING JOURNALISM
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto shrink-0">
            {/* Social / RSS Icons */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={onOpenRss}
                title="RSS Feed"
                aria-label="Open RSS Feed"
                className="p-1.5 hover:text-sky-600 hover:bg-slate-100 dark:hover:text-[#00E5FF] dark:hover:bg-[#141C28] rounded transition-colors"
              >
                <Rss className="w-3.5 h-3.5" />
              </button>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                title="Twitter / X"
                aria-label="Twitter / X"
                className="p-1.5 hover:text-sky-600 hover:bg-slate-100 dark:hover:text-[#00E5FF] dark:hover:bg-[#141C28] rounded transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                title="YouTube"
                aria-label="YouTube"
                className="p-1.5 hover:text-sky-600 hover:bg-slate-100 dark:hover:text-[#00E5FF] dark:hover:bg-[#141C28] rounded transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                title="Discord"
                aria-label="Discord"
                className="p-1.5 hover:text-sky-600 hover:bg-slate-100 dark:hover:text-[#00E5FF] dark:hover:bg-[#141C28] rounded transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2 lg:gap-4 min-w-0">
        {/* Logo */}
        <div onClick={() => onSelectSection('Home')} className="shrink-0">
          <div className="sm:hidden">
            <CheckRespawnLogo size="sm" />
          </div>
          <div className="hidden sm:block">
            <CheckRespawnLogo size="md" />
          </div>
        </div>

        {/* Desktop Primary Navigation */}
        <nav className="hidden xl:flex items-center justify-center gap-0.5 2xl:gap-1 min-w-0">
          {navItems.map((item) => {
            const isActive = currentSection === item.section;
            return (
              <button
                key={item.section}
                onClick={() => onSelectSection(item.section)}
                className={`px-2 2xl:px-2.5 py-1.5 text-[11px] 2xl:text-xs font-['Chakra_Petch'] font-bold tracking-wide rounded transition-all relative whitespace-nowrap ${
                  isActive
                    ? 'text-slate-950 bg-slate-100 border-b-2 border-emerald-600 dark:text-white dark:bg-[#121A28] dark:border-[#00FF9D] dark:shadow-[0_4px_12px_rgba(0,255,157,0.15)]'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100 dark:text-[#8E9EB2] dark:hover:text-white dark:hover:bg-[#0F1522]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={theme === 'light'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-emerald-700 border border-slate-200 dark:bg-[#111723] dark:hover:bg-[#172030] dark:text-[#8E9EB2] dark:hover:text-[#00FF9D] dark:border-[#1D2738] transition-colors flex items-center gap-1.5 shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#FFB800]" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
            <span className="hidden 2xl:inline text-xs font-['Chakra_Petch'] font-bold uppercase tracking-wider">
              {theme === 'dark' ? 'LIGHT' : 'DARK'}
            </span>
          </button>

          {/* Live Search Trigger */}
          <button
            onClick={onOpenSearch}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-sky-700 border border-slate-200 dark:bg-[#111723] dark:hover:bg-[#172030] dark:text-[#8E9EB2] dark:hover:text-[#00E5FF] dark:border-[#1D2738] transition-colors flex items-center gap-2 shrink-0"
            title="Search articles, authors, guides"
            aria-label="Search articles, authors, guides"
          >
            <Search className="w-4 h-4" />
            <span className="hidden 2xl:inline text-xs font-['Chakra_Petch'] text-slate-500 dark:text-[#637287]">SEARCH...</span>
          </button>

          {/* Submit a Game */}
          <button onClick={onSubmitGame} className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 dark:border-[#00FF9D]/40 dark:bg-[#00FF9D]/10 dark:hover:bg-[#00FF9D]/20 dark:text-[#00FF9D] font-['Chakra_Petch'] font-extrabold text-[10px] sm:text-xs tracking-wide whitespace-nowrap transition-colors"><Gamepad2 className="w-4 h-4" /><span className="hidden sm:inline">SUBMIT A GAME</span><span className="sm:hidden">SUBMIT</span></button>

          {/* Subscribe Button */}
          <button
            onClick={onOpenSubscribe}
            className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-500 hover:to-emerald-500 text-white dark:from-[#00E5FF] dark:to-[#00FF9D] dark:hover:from-[#33EAFF] dark:hover:to-[#2BFFA8] dark:text-[#060A10] font-['Chakra_Petch'] font-extrabold text-[11px] sm:text-xs tracking-wider rounded shadow-sm dark:shadow-[0_0_15px_rgba(0,229,255,0.3)] dark:hover:shadow-[0_0_20px_rgba(0,255,157,0.5)] transition-all uppercase whitespace-nowrap shrink-0"
          >
            SUBSCRIBE
          </button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="xl:hidden p-2 rounded-lg bg-slate-100 text-slate-900 border border-slate-200 dark:bg-[#111723] dark:text-white dark:border-[#1D2738] shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-[#0A0E16] border-t border-slate-200 dark:border-[#1C2636] px-4 py-4">
          <button onClick={() => { onSubmitGame(); setMobileMenuOpen(false); }} className="w-full mb-3 inline-flex items-center justify-center gap-2 px-3 py-3 rounded-lg bg-emerald-600 text-white dark:bg-[#00FF9D] dark:text-[#05080E] text-xs font-['Chakra_Petch'] font-black tracking-wider"><Gamepad2 className="w-4 h-4" /> SUBMIT A GAME</button>
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <button
                key={item.section}
                onClick={() => {
                  onSelectSection(item.section);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 rounded text-xs font-['Chakra_Petch'] font-bold tracking-wider ${
                  currentSection === item.section
                    ? 'bg-emerald-50 text-emerald-700 border-l-2 border-emerald-600 dark:bg-[#152132] dark:text-[#00FF9D] dark:border-[#00FF9D]'
                    : 'text-slate-600 hover:text-slate-950 bg-slate-100 dark:text-[#8E9EB2] dark:hover:text-white dark:bg-[#0E131E]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
