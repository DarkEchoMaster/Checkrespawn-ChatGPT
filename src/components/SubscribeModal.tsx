import React from 'react';
import { X, MessageCircle, Users } from 'lucide-react';

interface SubscribeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubscribeModal: React.FC<SubscribeModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="community-dialog-title"
        className="w-full max-w-md bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-[#1E2B3E] rounded-2xl shadow-2xl p-6 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-950 dark:bg-[#121A26] dark:text-[#7E91A6] dark:hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#121A26] flex items-center justify-center text-slate-800 dark:text-white">
            <Users className="w-6 h-6" />
          </div>
          <h3 id="community-dialog-title" className="text-xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white">
            JOIN THE CHECK RESPAWN COMMUNITY
          </h3>
          <p className="text-sm text-slate-600 dark:text-[#8E9EB2] leading-relaxed">
            Connect with other gamers, discuss the latest releases, share indie discoveries, and join the conversation with Check Respawn on Discord.
          </p>
          <a
            href="https://discord.gg/GTHVEA4nkG"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-5 py-3 bg-slate-900 hover:bg-slate-700 text-white dark:bg-white dark:hover:bg-slate-200 dark:text-slate-950 font-['Chakra_Petch'] font-black text-sm uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            JOIN OUR DISCORD
          </a>
        </div>
      </div>
    </div>
  );
};
