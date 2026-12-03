import React, { useState, useId } from 'react';
import { X, Send, CheckCircle, Mail, ShieldCheck, Sparkles } from 'lucide-react';

interface SubscribeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubscribeModal: React.FC<SubscribeModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [prefs, setPrefs] = useState({
    dailySlots: true,
    weeklyReviews: true,
    indieSpotlight: true,
    breakingNews: true,
  });
  const emailInputId = useId();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail('');
      onClose();
    }, 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-[#1E2B3E] rounded-2xl shadow-2xl p-6 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-950 dark:bg-[#121A26] dark:text-[#7E91A6] dark:hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-[11px] font-['Chakra_Petch'] font-bold uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>VIP READER DISPATCH</span>
          </div>

          <h3 className="text-xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white">
            SUBSCRIBE TO CHECK RESPAWN
          </h3>

          <p className="text-xs text-slate-600 dark:text-[#8E9EB2] leading-relaxed">
            Join 85,000+ gamers receiving unvarnished review verdicts, early indie gems, and daily editorial roundups directly to your inbox. Zero sponsored spam.
          </p>

          {submitted ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-[#00FF9D]/15 dark:border-[#00FF9D]/40 dark:text-[#00FF9D] text-xs flex items-center gap-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <div>
                <p className="font-bold">You&apos;re officially on the roster!</p>
                <p className="text-[11px] text-emerald-700 dark:text-[#A2EAD1]">Check your inbox for your inaugural welcome digest.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label htmlFor={emailInputId} className="text-[11px] font-['Chakra_Petch'] font-bold text-slate-700 dark:text-[#A2B4C8] uppercase">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 dark:text-[#5D6F85] absolute left-3 top-3" />
                  <input
                    id={emailInputId}
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="player1@checkrespawn.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070A11] border border-slate-200 dark:border-[#222E42] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#526377] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
                  />
                </div>
              </div>

              {/* Preferences */}
              <div className="space-y-2 pt-1 border-t border-slate-200 dark:border-[#162130]">
                <span className="text-[10px] font-['Chakra_Petch'] font-bold text-slate-500 dark:text-[#6D7F94] uppercase tracking-wider block">
                  DELIVERY PREFERENCES
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 dark:text-[#9BB0C7]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefs.dailySlots}
                      onChange={(e) => setPrefs({ ...prefs, dailySlots: e.target.checked })}
                      className="accent-emerald-600 dark:accent-[#00FF9D]"
                    />
                    <span>Daily 10-Slot Digest</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefs.weeklyReviews}
                      onChange={(e) => setPrefs({ ...prefs, weeklyReviews: e.target.checked })}
                      className="accent-emerald-600 dark:accent-[#00FF9D]"
                    />
                    <span>Weekly Review Recaps</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefs.indieSpotlight}
                      onChange={(e) => setPrefs({ ...prefs, indieSpotlight: e.target.checked })}
                      className="accent-emerald-600 dark:accent-[#00FF9D]"
                    />
                    <span>Indie Spotlights</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefs.breakingNews}
                      onChange={(e) => setPrefs({ ...prefs, breakingNews: e.target.checked })}
                      className="accent-emerald-600 dark:accent-[#00FF9D]"
                    />
                    <span>Breaking Bulletins</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-sky-600 to-emerald-600 text-white dark:from-[#00E5FF] dark:to-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl shadow-md dark:shadow-[0_0_15px_rgba(0,229,255,0.3)] dark:hover:shadow-[0_0_20px_rgba(0,255,157,0.5)] transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>CONFIRM SUBSCRIPTION</span>
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 dark:text-[#55677B] pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00FF9D]" />
                <span>1-click unsubscribe anytime. We respect your attention span.</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
