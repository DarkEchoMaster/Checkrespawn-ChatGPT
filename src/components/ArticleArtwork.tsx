import React from 'react';
import { Article } from '../types.js';

interface ArticleArtworkProps { article: Article; className?: string; }

/** Locally rendered editorial SVG artwork, independent of uploaded raster covers. */
export const ArticleArtwork: React.FC<ArticleArtworkProps> = ({ article, className = '' }) => {
  const palettes: Record<string, [string, string]> = {
    news: ['#00E5FF', '#2563EB'], reviews: ['#00FF9D', '#047857'],
    'indie games': ['#C084FC', '#6D28D9'], hardware: ['#38BDF8', '#0F766E'],
    guides: ['#FBBF24', '#B45309'], features: ['#FB7185', '#9D174D'],
    industry: ['#A3E635', '#3F6212'],
  };
  const [accent, secondary] = palettes[String(article.category).toLowerCase()] || ['#00E5FF', '#047857'];
  const words = (article.headline || 'CHECK RESPAWN').toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  for (let i = 0; i < words.length && lines.length < 3; i += 4) lines.push(words.slice(i, i + 4).join(' '));
  const id = 'art-' + String(article.id || article.headline).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 36);
  return <div role="img" aria-label={article.headline + ' — ' + article.category + ' editorial artwork'} className={'relative overflow-hidden bg-[#07111C] ' + className}>
    <svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
      <defs>
        <linearGradient id={id+'-bg'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#07111C"/><stop offset="1" stopColor={secondary}/></linearGradient>
        <linearGradient id={id+'-glow'} x1="0" y1="0" x2="1" y2="1"><stop stopColor={accent}/><stop offset="1" stopColor={secondary}/></linearGradient>
        <pattern id={id+'-grid'} width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke={accent} strokeOpacity=".12"/></pattern>
      </defs>
      <rect width="1200" height="675" fill={'url(#'+id+'-bg)'}/><rect width="1200" height="675" fill={'url(#'+id+'-grid)'}/>
      <circle cx="970" cy="300" r="280" fill={accent} opacity=".09"/><circle cx="970" cy="300" r="205" fill="none" stroke={accent} strokeOpacity=".45" strokeWidth="3"/>
      <circle cx="970" cy="300" r="155" fill="none" stroke={accent} strokeOpacity=".25" strokeWidth="2" strokeDasharray="12 16"/>
      <path d="M700 520 970 70 1240 520Z" fill="none" stroke={'url(#'+id+'-glow)'} strokeWidth="5" opacity=".65"/>
      <path d="M0 560 430 430 720 675H0Z" fill={secondary} opacity=".22"/><path d="M760 0H1200V210Z" fill={accent} opacity=".12"/>
      <path d="M70 80H420M70 96H300" stroke={accent} strokeOpacity=".55" strokeWidth="4"/>
      <text x="72" y="145" fill={accent} fontFamily="Arial,sans-serif" fontSize="25" fontWeight="700" letterSpacing="8">{String(article.category).toUpperCase()}</text>
      {lines.map((line,index)=><text key={index} x="72" y={250+index*76} fill="#F8FAFC" fontFamily="Arial,sans-serif" fontSize="58" fontWeight="900" letterSpacing="-1">{line.slice(0,27)}</text>)}
      <text x="72" y="610" fill="#B8C8D8" fontFamily="Arial,sans-serif" fontSize="20" fontWeight="700" letterSpacing="7">CHECK RESPAWN / PLAY • EXPLORE • DISCOVER</text>
    </svg>
    <div className="absolute inset-0 bg-gradient-to-r from-[#07111C]/35 via-transparent to-[#07111C]/10"/>
  </div>;
};
