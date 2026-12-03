import React from 'react';
import { ShieldCheck, Star, Award } from 'lucide-react';

export const AboutView: React.FC = () => {
  const scoringTiers = [
    { score: '10 / 10', tier: 'Masterpiece', desc: 'An era-defining achievement that redefines its genre and is essential for every gamer.' },
    { score: '9.0 - 9.9', tier: 'Outstanding', desc: 'Deeply impressive, highly polished with negligible shortcomings and exceptional mechanical depth.' },
    { score: '8.0 - 8.9', tier: 'Great', desc: 'A thoroughly enjoyable adventure well worth full price, held back only by minor design flaws.' },
    { score: '7.0 - 7.9', tier: 'Good', desc: 'Solid foundations and enjoyable moments that will delight genre enthusiasts despite repetitive loops.' },
    { score: '5.0 - 6.9', tier: 'Mediocre', desc: 'Notable gameplay friction, uninspired storytelling, or performance stuttering dampening fun.' },
    { score: 'Below 5.0', tier: 'Broken / Unfinished', desc: 'Severe technical dysfunction, anti-consumer microtransactions, or fundamental structural failure.' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-12 animate-in fade-in duration-300">
      {/* Intro Header */}
      <div className="rounded-2xl p-8 bg-white dark:bg-[#0A0E18] border border-slate-200 dark:border-[#1C2739] space-y-4 shadow-sm dark:shadow-none">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-xs font-['Chakra_Petch'] font-bold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>EDITORIAL CHARTER &amp; ETHICS</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-tight">
          THE CHECK RESPAWN COMMITMENT
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-[#9EB0C6] leading-relaxed">
          Founded on uncompromised criticism, Check Respawn exists to serve players, not corporate PR calendars. We hold gaming journalism to the highest standard of accountability, transparency, and mechanical honesty.
        </p>
      </div>

      {/* Principle Pillars */}
      <div className="space-y-6">
        <h2 className="text-xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-wide flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-600 dark:text-[#00FF9D]" />
          <span>CORE EDITORIAL PRINCIPLES</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-white dark:bg-[#090D15] border border-slate-200 dark:border-[#162132] space-y-2 shadow-sm dark:shadow-none">
            <h3 className="text-sm font-['Chakra_Petch'] font-bold text-emerald-700 dark:text-[#00FF9D] uppercase">
              1. MANDATORY PLAYTIME DISCLOSURES
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8B9DB1] leading-relaxed">
              Every single game review published under our masthead must include a platform declaration, hours logged, and whether the reviewer reached the campaign credits. If our writer did not personally play it, it is rejected by the CMS.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#090D15] border border-slate-200 dark:border-[#162132] space-y-2 shadow-sm dark:shadow-none">
            <h3 className="text-sm font-['Chakra_Petch'] font-bold text-sky-700 dark:text-[#00E5FF] uppercase">
              2. ZERO EMBARGO TRADE-OFFS
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8B9DB1] leading-relaxed">
              We never agree to editorial restrictions that prevent us from discussing performance bugs, monetization practices, or technical frame drops in day-one releases.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#090D15] border border-slate-200 dark:border-[#162132] space-y-2 shadow-sm dark:shadow-none">
            <h3 className="text-sm font-['Chakra_Petch'] font-bold text-amber-600 dark:text-[#FFB800] uppercase">
              3. INDEPENDENT HARDWARE BENCHMARKS
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8B9DB1] leading-relaxed">
              Hardware tests are conducted on real-world retail silicon and benchmarked across multiple thermal profiles. We do not accept manufacturer-curated synthetic test runs.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-[#090D15] border border-slate-200 dark:border-[#162132] space-y-2 shadow-sm dark:shadow-none">
            <h3 className="text-sm font-['Chakra_Petch'] font-bold text-violet-700 dark:text-[#C98BFF] uppercase">
              4. PUBLIC CORRECTIONS LOG
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8B9DB1] leading-relaxed">
              Factual errors are rectified immediately with transparent inline correction notices detailing the original text, corrected information, and timestamp. We never stealth-edit stories.
            </p>
          </div>
        </div>
      </div>

      {/* Review Scoring Guide */}
      <div className="space-y-6">
        <h2 className="text-xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-wide flex items-center gap-2">
          <Star className="w-5 h-5 text-sky-600 dark:text-[#00E5FF]" />
          <span>OUR 10-POINT SCORING SCALE</span>
        </h2>

        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-[#172234] bg-white dark:bg-[#090D16] shadow-sm dark:shadow-none">
          <div className="divide-y divide-slate-200 dark:divide-[#131B29]">
            {scoringTiers.map((tier) => (
              <div key={tier.score} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#0D1420] transition-colors">
                <div className="flex items-center gap-3 sm:w-1/3">
                  <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-900 border border-slate-200 dark:bg-[#131B2A] dark:text-white font-['Chakra_Petch'] font-black text-xs min-w-[70px] text-center dark:border-[#1F2C3F]">
                    {tier.score}
                  </span>
                  <span className="font-['Chakra_Petch'] font-bold text-sm text-emerald-700 dark:text-[#00FF9D] uppercase">
                    {tier.tier}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-[#8A9BAD] sm:w-2/3 leading-relaxed">
                  {tier.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Editorial Contact and Masthead Inquiry */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#0B1019] border border-slate-200 dark:border-[#1E2B3E] space-y-3 shadow-sm dark:shadow-none">
        <h3 className="text-sm font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white uppercase">
          PRESS INQUIRIES &amp; PITCHES
        </h3>
        <p className="text-xs text-slate-600 dark:text-[#8E9EB2] leading-relaxed">
          Are you an independent game developer with a preview build, or a publisher issuing official review keys? Reach our assignments desk at <span className="text-emerald-700 dark:text-[#00FF9D] font-mono">editorial@checkrespawn.com</span>. We read every indie query.
        </p>
      </div>
    </div>
  );
};
