import React from 'react';
import { CheckRespawnLogo } from './CheckRespawnLogo.js';
import { Rss, ShieldCheck, ExternalLink } from 'lucide-react';

interface FooterProps {
  onNavigateSection: (section: string) => void;
  onOpenRss: () => void;
  onOpenSubscribe: () => void;
  authorsCount?: number;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateSection,
  onOpenRss,
  onOpenSubscribe,
  authorsCount = 40,
}) => {
  return (
    <footer className="w-full bg-white dark:bg-[#06080E] border-t border-slate-200 dark:border-[#141C29] mt-20 pt-14 pb-10 text-xs text-slate-600 dark:text-[#7A8B9E] transition-colors">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 space-y-12">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Col 1: Brand & Ethos */}
          <div className="lg:col-span-2 space-y-4">
            <CheckRespawnLogo size="md" />
            <p className="text-slate-600 dark:text-[#8E9EB2] text-xs leading-relaxed max-w-sm">
              Check Respawn is the gaming community&apos;s home for authentic critiques, independent game discoveries, rigorous playtime disclosures, and hardware breakdowns.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-[11px] font-['Chakra_Petch'] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{authorsCount} Approved Contributors</span>
              </span>
            </div>
          </div>

          {/* Col 2: Content Pillars */}
          <div className="space-y-3">
            <h4 className="text-xs font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              EDITORIAL SECTIONS
            </h4>
            <ul className="space-y-2 text-xs">
              {['News', 'Reviews', 'Indie Games', 'Features', 'Guides', 'Hardware'].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => onNavigateSection(cat)}
                    className="hover:text-emerald-700 dark:hover:text-[#00FF9D] transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Community & Ethics */}
          <div className="space-y-3">
            <h4 className="text-xs font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              TRANSPARENCY &amp; ETHICS
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigateSection('About')}
                  className="hover:text-sky-700 dark:hover:text-[#00E5FF] transition-colors text-left"
                >
                  Scoring Scale &amp; Review Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('About')}
                  className="hover:text-sky-700 dark:hover:text-[#00E5FF] transition-colors text-left"
                >
                  Playtime Disclosures
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('Authors')}
                  className="hover:text-sky-700 dark:hover:text-[#00E5FF] transition-colors text-left"
                >
                  Staff Masthead &amp; Beats
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('About')}
                  className="hover:text-sky-700 dark:hover:text-[#00E5FF] transition-colors text-left"
                >
                  Corrections &amp; Retractions
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigateSection('About')}
                  className="hover:text-sky-700 dark:hover:text-[#00E5FF] transition-colors text-left"
                >
                  Editorial Standards
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Feeds & Synergies */}
          <div className="space-y-3">
            <h4 className="text-xs font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              FEEDS &amp; ARCHIVES
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={onOpenRss}
                  className="inline-flex items-center gap-1.5 hover:text-amber-600 dark:hover:text-[#FFA500] transition-colors"
                >
                  <Rss className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFA500]" />
                  <span>RSS 2.0 Feed</span>
                </button>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-sky-700 dark:hover:text-[#00E5FF] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>XML Sitemap</span>
                </a>
              </li>
              <li>
                <button
                  onClick={onOpenSubscribe}
                  className="text-emerald-700 dark:text-[#00FF9D] hover:underline font-medium"
                >
                  Newsletter Sign-Up
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-200 dark:border-[#111722] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-[#556577]">
          <div>
            &copy; {new Date().getFullYear()} Check Respawn Media Group. All game titles, logos, and trademarks belong to their respective copyright holders.
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span>Built for true gamers</span>
            <span>•</span>
            <span className="font-mono text-emerald-700 dark:text-[#00FF9D]">v2.4.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
