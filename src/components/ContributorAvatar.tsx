import React from 'react';
interface ContributorAvatarProps { id: string; name: string; size?: 'sm' | 'md' | 'lg'; className?: string; }
export const ContributorAvatar: React.FC<ContributorAvatarProps> = ({ id, name, size = 'md', className = '' }) => {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = (seed * 31 + id.charCodeAt(i)) >>> 0;
  const palettes = [['#00E5FF','#00FF9D'],['#A78BFA','#22D3EE'],['#F59E0B','#F472B6'],['#34D399','#60A5FA'],['#FB7185','#FBBF24'],['#818CF8','#2DD4BF'],['#38BDF8','#A3E635'],['#C084FC','#FB7185']];
  const [a,b] = palettes[seed % palettes.length];
  const initials = name.trim().split(/\s+/).slice(0,2).map(p => p[0] || '').join('').toUpperCase();
  const variant = seed % 4;
  const dimensions = size === 'lg' ? 'w-16 h-16' : size === 'sm' ? 'w-5 h-5' : 'w-12 h-12';
  const gradientId = 'grad-' + id.replace(/[^a-zA-Z0-9_-]/g,'');
  return <svg viewBox="0 0 64 64" role="img" aria-label={name + ' contributor emblem'} className={dimensions + ' shrink-0 rounded-full border border-slate-300 dark:border-[#26364A] ' + className}>
    <defs><linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={a}/><stop offset="100%" stopColor={b}/></linearGradient><clipPath id={gradientId+'-clip'}><circle cx="32" cy="32" r="32"/></clipPath></defs>
    <g clipPath={'url(#'+gradientId+'-clip)'}><rect width="64" height="64" fill="#0B1220"/>
      <circle cx="32" cy="32" r="26" fill="none" stroke={a} strokeOpacity=".28" strokeWidth="1.5"/>
      {variant===0 && <><path d="M32 5 58 32 32 59 6 32Z" fill="none" stroke={'url(#'+gradientId+')'} strokeWidth="3"/><path d="M32 14 50 32 32 50 14 32Z" fill={a} fillOpacity=".15"/></>}
      {variant===1 && <><circle cx="32" cy="32" r="23" fill="none" stroke={'url(#'+gradientId+')'} strokeWidth="4" strokeDasharray="7 4"/><path d="M10 32h44M32 10v44" stroke={b} strokeOpacity=".45" strokeWidth="1.5"/></>}
      {variant===2 && <><path d="M32 7 54 19v26L32 57 10 45V19Z" fill={a} fillOpacity=".13" stroke={'url(#'+gradientId+')'} strokeWidth="2.5"/><path d="m15 22 17-10 17 10v20L32 52 15 42Z" fill="none" stroke={b} strokeOpacity=".65"/></>}
      {variant===3 && <><path d="M8 18 32 7 56 18 56 46 32 57 8 46Z" fill="none" stroke={'url(#'+gradientId+')'} strokeWidth="3"/><circle cx="32" cy="32" r="15" fill={b} fillOpacity=".12" stroke={a} strokeOpacity=".65"/></>}
      <circle cx="11" cy="11" r="2" fill={b}/><circle cx="53" cy="53" r="2" fill={a}/><text x="32" y="38" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="17" fontWeight="800" letterSpacing="-1" fill="#F1F7FC">{initials}</text>
    </g></svg>;
};