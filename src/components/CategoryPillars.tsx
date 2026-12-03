import React from 'react';
import { Gamepad2, Newspaper, Users, Trophy, ArrowRight, Sparkles } from 'lucide-react';

interface CategoryPillarsProps {
  onNavigateSection: (section: string) => void;
  onOpenSubscribe: () => void;
}

export const CategoryPillars: React.FC<CategoryPillarsProps> = ({
  onNavigateSection,
  onOpenSubscribe,
}) => {
  const pillars = [
    {
      title: 'Game Reviews',
      subtitle: 'Honest Opinions',
      desc: 'Transparent scoring, tested platforms, and rigorous playtime disclosures. If our writers did not personally play it, it never bears their byline.',
      icon: Gamepad2,
      color: 'text-emerald-600 dark:text-[#00FF9D]',
      borderColor: 'border-emerald-200 dark:border-[#00FF9D]/25',
      bgGlow: 'group-hover:bg-emerald-50/60 dark:group-hover:bg-[#00FF9D]/5',
      section: 'Reviews',
    },
    {
      title: 'Industry News',
      subtitle: 'Stay Informed',
      desc: 'Sourced journalism backed by verified investor briefings, corporate filings, and developer interviews. Zero invented announcements or fake dates.',
      icon: Newspaper,
      color: 'text-sky-600 dark:text-[#00E5FF]',
      borderColor: 'border-sky-200 dark:border-[#00E5FF]/25',
      bgGlow: 'group-hover:bg-sky-50/60 dark:group-hover:bg-[#00E5FF]/5',
      section: 'News',
    },
    {
      title: 'Our Masthead',
      subtitle: '40 Approved Authors',
      desc: 'A diverse, dedicated roster of specialized editors across RPGs, fighting games, PC hardware, and indie ecosystems rotating daily.',
      icon: Users,
      color: 'text-violet-600 dark:text-[#C98BFF]',
      borderColor: 'border-violet-200 dark:border-[#C98BFF]/25',
      bgGlow: 'group-hover:bg-violet-50/60 dark:group-hover:bg-[#C98BFF]/5',
      section: 'Authors',
    },
    {
      title: 'Guides & Tips',
      subtitle: 'Play Smarter',
      desc: 'Mechanical deep dives, build scaling, and Scadutree routes tested by competitive players to help you conquer challenging worlds.',
      icon: Trophy,
      color: 'text-amber-600 dark:text-[#FFB800]',
      borderColor: 'border-amber-200 dark:border-[#FFB800]/25',
      bgGlow: 'group-hover:bg-amber-50/60 dark:group-hover:bg-[#FFB800]/5',
      section: 'Guides',
    },
  ];

  return (
    <section className="w-full space-y-8 pt-8">
      {/* 4 Pillars Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              onClick={() => onNavigateSection(pillar.section)}
              className={`group p-6 rounded-2xl bg-white dark:bg-[#090D15] border ${pillar.borderColor} ${pillar.bgGlow} transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4 hover:translate-y-[-2px] shadow-sm dark:shadow-none`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl bg-slate-100 dark:bg-[#111724] ${pillar.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-['Chakra_Petch'] font-bold text-slate-500 dark:text-[#57667A] uppercase tracking-wider">
                    {pillar.subtitle}
                  </span>
                </div>

                <h3 className="text-base font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white">
                  {pillar.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-[#8A9BAD] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>

              <div className="pt-2 flex items-center gap-1.5 text-xs font-['Chakra_Petch'] font-bold text-slate-500 group-hover:text-slate-950 dark:text-[#6D7F94] dark:group-hover:text-white transition-colors">
                <span>EXPLORE SECTION</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* "GOOD GAMES BRIGHTER PEOPLE" Banner */}
      <div className="relative rounded-2xl overflow-hidden p-8 md:p-12 bg-gradient-to-r from-white via-slate-50 to-white dark:from-[#0C121D] dark:via-[#0E1624] dark:to-[#0A0E18] border border-slate-200 dark:border-[#1F2C3F] flex flex-col md:flex-row items-center justify-between gap-6 shadow-md dark:shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
        {/* Glow ambient */}
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-sky-400/10 dark:bg-[#00E5FF]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-emerald-400/10 dark:bg-[#00FF9D]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-xs font-['Chakra_Petch'] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>COMMUNITY-DRIVEN GAMING ETHOS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-tight">
            GOOD GAMES.{' '}
            <span className="bg-gradient-to-r from-emerald-600 via-sky-600 to-blue-700 dark:from-[#00FF9D] dark:via-[#00E5FF] dark:to-[#00A3FF] bg-clip-text text-transparent">
              BRIGHTER PEOPLE.
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8E9EB2] max-w-xl">
            Join the Check Respawn network. Honest reviews, developer masterclasses, and an antidote to algorithmic noise.
          </p>
        </div>

        <div className="relative z-10 flex-shrink-0 flex items-center gap-3">
          <button
            onClick={onOpenSubscribe}
            className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-sky-600 text-white dark:from-[#00FF9D] dark:to-[#00E5FF] dark:text-[#05080E] font-['Chakra_Petch'] font-extrabold text-xs tracking-wider rounded-xl uppercase shadow-md dark:shadow-[0_0_20px_rgba(0,255,157,0.4)] dark:hover:shadow-[0_0_30px_rgba(0,255,157,0.7)] transition-all hover:scale-105"
          >
            JOIN OUR COMMUNITY
          </button>
        </div>
      </div>
    </section>
  );
};
