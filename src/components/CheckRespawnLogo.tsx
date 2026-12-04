import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  className?: string;
  mobileMonogram?: boolean;
}

export const CheckRespawnLogo: React.FC<LogoProps> = ({
  size = 'md',
  showSubtitle = true,
  className = '',
  mobileMonogram = false,
}) => {
  const iconSizes = {
    sm: 32,
    md: 44,
    lg: 56,
    xl: 72,
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  const subtitleSizes = {
    sm: 'text-[9px] tracking-[0.25em]',
    md: 'text-[11px] tracking-[0.3em]',
    lg: 'text-[13px] tracking-[0.35em]',
    xl: 'text-[15px] tracking-[0.4em]',
  };

  const s = iconSizes[size];

  return (
    <div className={`flex items-center gap-3 select-none cursor-pointer group ${className}`}>
      {/* Pixel D-Pad Emblem */}
      <div className="relative flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
        <svg
          width={s}
          height={s}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_0_12px_rgba(0,255,157,0.35)]"
        >
          <defs>
            <linearGradient id="neonRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00FF9D" />
              <stop offset="50%" stopColor="#00E5FF" />
              <stop offset="100%" stopColor="#0088FF" />
            </linearGradient>
            <linearGradient id="respawnTextGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00FFB2" />
              <stop offset="40%" stopColor="#00E5FF" />
              <stop offset="100%" stopColor="#0099FF" />
            </linearGradient>
          </defs>

          {/* Pixelated Ring */}
          {/* Top arch pixels */}
          <rect x="35" y="6" width="30" height="8" fill="url(#neonRingGrad)" />
          <rect x="25" y="14" width="10" height="8" fill="url(#neonRingGrad)" />
          <rect x="65" y="14" width="10" height="8" fill="url(#neonRingGrad)" />
          <rect x="17" y="22" width="8" height="10" fill="url(#neonRingGrad)" />
          <rect x="75" y="22" width="8" height="10" fill="url(#neonRingGrad)" />

          {/* Left & right wall pixels */}
          <rect x="10" y="32" width="7" height="36" fill="url(#neonRingGrad)" />
          <rect x="83" y="32" width="7" height="36" fill="url(#neonRingGrad)" />

          {/* Bottom arch pixels */}
          <rect x="17" y="68" width="8" height="10" fill="url(#neonRingGrad)" />
          <rect x="75" y="68" width="8" height="10" fill="url(#neonRingGrad)" />
          <rect x="25" y="78" width="12" height="8" fill="url(#neonRingGrad)" />
          <rect x="63" y="78" width="12" height="8" fill="url(#neonRingGrad)" />
          {/* Bottom notch break (respawn icon style) */}
          <rect x="37" y="86" width="8" height="8" fill="url(#neonRingGrad)" />
          <rect x="55" y="86" width="8" height="8" fill="url(#neonRingGrad)" />

          {/* Dark Circular Inner Well */}
          <circle cx="50" cy="50" r="30" fill="#090D14" stroke="#16202E" strokeWidth="2" />

          {/* White Pixel D-Pad */}
          {/* Center block */}
          <rect x="42" y="42" width="16" height="16" fill="#FFFFFF" />
          {/* Top arrow arm */}
          <rect x="42" y="30" width="16" height="12" fill="#FFFFFF" rx="1" />
          {/* Bottom arrow arm */}
          <rect x="42" y="58" width="16" height="12" fill="#FFFFFF" rx="1" />
          {/* Left arrow arm */}
          <rect x="30" y="42" width="12" height="16" fill="#FFFFFF" rx="1" />
          {/* Right arrow arm */}
          <rect x="58" y="42" width="12" height="16" fill="#FFFFFF" rx="1" />

          {/* 4 Black Button Pits inside D-Pad */}
          <rect x="46" y="33" width="8" height="7" fill="#0B0F17" rx="1" />
          <rect x="46" y="60" width="8" height="7" fill="#0B0F17" rx="1" />
          <rect x="33" y="46" width="7" height="8" fill="#0B0F17" rx="1" />
          <rect x="60" y="46" width="7" height="8" fill="#0B0F17" rx="1" />
          <rect x="47" y="47" width="6" height="6" fill="#0B0F17" />
        </svg>
      </div>

      {/* Brand Typography */}
      {mobileMonogram && (
        <span className="inline sm:hidden whitespace-nowrap font-['Chakra_Petch'] text-[11px] font-black tracking-tight">
          <span className="text-slate-900 dark:text-white">CHECK</span><span className="ml-0.5 bg-gradient-to-r from-emerald-600 via-sky-600 to-blue-700 dark:from-[#00FFB2] dark:via-[#00E5FF] dark:to-[#0099FF] bg-clip-text text-transparent">RESPAWN</span>
        </span>
      )}
      <div className={`flex flex-col leading-none ${mobileMonogram ? 'hidden sm:flex' : ''}`}>
        <div className="flex flex-col tracking-tight">
          <span
            className={`font-['Chakra_Petch'] font-black uppercase tracking-wider text-slate-900 dark:text-white dark:drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] ${textSizes[size]}`}
            style={{
              letterSpacing: '0.04em',
            }}
          >
            CHECK
          </span>
          <span
            className={`font-['Chakra_Petch'] font-black uppercase tracking-wider bg-gradient-to-r from-emerald-600 via-sky-600 to-blue-700 dark:from-[#00FFB2] dark:via-[#00E5FF] dark:to-[#0099FF] bg-clip-text text-transparent dark:drop-shadow-[0_0_15px_rgba(0,229,255,0.4)] ${textSizes[size]}`}
            style={{
              letterSpacing: '0.04em',
              marginTop: size === 'sm' ? '-3px' : '-5px',
            }}
          >
            RESPAWN
          </span>
        </div>

        {showSubtitle && (
          <span
            className={`font-['Chakra_Petch'] font-bold text-slate-500 group-hover:text-sky-600 dark:text-[#6E7B91] uppercase mt-1 transition-colors dark:group-hover:text-[#00E5FF] ${subtitleSizes[size]}`}
          >
            A GAMING BLOG
          </span>
        )}
      </div>
    </div>
  );
};
