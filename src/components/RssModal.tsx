import React, { useState } from 'react';
import { X, Rss, Copy, Check, ExternalLink, Code } from 'lucide-react';

interface RssModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RssModal: React.FC<RssModalProps> = ({ isOpen, onClose }) => {
  const [copiedRss, setCopiedRss] = useState(false);
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  if (!isOpen) return null;

  const origin = window.location.origin;
  const rssUrl = `${origin}/rss.xml`;
  const sitemapUrl = `${origin}/sitemap.xml`;

  const copyToClipboard = (text: string, type: 'rss' | 'sitemap') => {
    navigator.clipboard.writeText(text);
    if (type === 'rss') {
      setCopiedRss(true);
      setTimeout(() => setCopiedRss(false), 2000);
    } else {
      setCopiedSitemap(true);
      setTimeout(() => setCopiedSitemap(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-[#1E2B3E] rounded-2xl shadow-2xl p-6 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-950 dark:bg-[#121A26] dark:text-[#7E91A6] dark:hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600 dark:bg-[#FFA500]/10 dark:text-[#FFA500]">
              <Rss className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white">
                CHECK RESPAWN SYNDICATION FEEDS
              </h3>
              <p className="text-xs text-slate-600 dark:text-[#7F91A6]">
                Pure, unthrottled RSS 2.0 and Search Engine XML endpoints.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* RSS 2.0 Feed Box */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#090D15] border border-slate-200 dark:border-[#172334] space-y-2">
              <div className="flex items-center justify-between text-xs font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white">
                <span className="flex items-center gap-1.5 text-amber-600 dark:text-[#FFA500]">
                  <Rss className="w-3.5 h-3.5" />
                  <span>OFFICIAL RSS 2.0 FEED</span>
                </span>
                <a
                  href="/rss.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-600 dark:text-[#00E5FF] hover:underline flex items-center gap-1"
                >
                  <span>Open Feed</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={rssUrl}
                  className="flex-grow px-3 py-1.5 rounded bg-white dark:bg-[#06080F] border border-slate-200 dark:border-[#1B273A] text-xs font-mono text-emerald-700 dark:text-[#00FF9D] select-all"
                />
                <button
                  onClick={() => copyToClipboard(rssUrl, 'rss')}
                  className="p-2 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-[#152132] dark:hover:bg-[#1E2E44] dark:text-[#A5B7CD] dark:hover:text-white transition-colors flex-shrink-0"
                  title="Copy URL"
                >
                  {copiedRss ? <Check className="w-4 h-4 text-emerald-600 dark:text-[#00FF9D]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-[#718296]">
                Compatible with Feedly, NetNewsWire, Inoreader, NewsBlur, and custom Discord RSS webhooks.
              </p>
            </div>

            {/* XML Sitemap Box */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#090D15] border border-slate-200 dark:border-[#172334] space-y-2">
              <div className="flex items-center justify-between text-xs font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white">
                <span className="flex items-center gap-1.5 text-sky-600 dark:text-[#00E5FF]">
                  <Code className="w-3.5 h-3.5" />
                  <span>SITEMAPS.ORG XML ENDPOINT</span>
                </span>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-600 dark:text-[#00E5FF] hover:underline flex items-center gap-1"
                >
                  <span>Open XML</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={sitemapUrl}
                  className="flex-grow px-3 py-1.5 rounded bg-white dark:bg-[#06080F] border border-slate-200 dark:border-[#1B273A] text-xs font-mono text-sky-700 dark:text-[#00E5FF] select-all"
                />
                <button
                  onClick={() => copyToClipboard(sitemapUrl, 'sitemap')}
                  className="p-2 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-[#152132] dark:hover:bg-[#1E2E44] dark:text-[#A5B7CD] dark:hover:text-white transition-colors flex-shrink-0"
                  title="Copy URL"
                >
                  {copiedSitemap ? <Check className="w-4 h-4 text-emerald-600 dark:text-[#00FF9D]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-[#718296]">
                Full index of published articles, contributor profile URLs, and category hubs.
              </p>
            </div>
          </div>

          <div className="pt-2 text-right">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 dark:bg-[#162132] dark:hover:bg-[#1F2F46] dark:text-white font-['Chakra_Petch'] text-xs uppercase transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
