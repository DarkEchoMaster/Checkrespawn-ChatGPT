import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Gamepad2, Loader2, Send, Link2 } from 'lucide-react';

interface Props { onBack: () => void; }

export const GameSubmissionPage: React.FC<Props> = ({ onBack }) => {
  const [steamLink, setSteamLink] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const field = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-400/20 dark:border-[#33465D] dark:bg-[#0B111B] dark:text-white dark:focus:border-[#8EA4BE]';
  const label = 'mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-slate-600 dark:text-[#A7B7CA]';

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/game-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ steamLink: steamLink.trim(), contactEmail: email.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to submit your game. Please try again.');
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your game. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-[70vh] bg-[#F4F7FB] px-4 py-12 text-slate-900 dark:bg-[#090C10] dark:text-[#E6EDF3] sm:py-16">
      <div className="mx-auto max-w-3xl">
        <button type="button" onClick={onBack} className="mb-8 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-950 dark:text-[#9AABC0] dark:hover:bg-[#172233] dark:hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Check Respawn
        </button>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-[#1D2A3B] dark:bg-[#0D1420]">
          <div className="border-b border-slate-200 bg-[#E8EDF3] px-6 py-8 dark:border-[#27364A] dark:bg-[#182536] sm:px-10 sm:py-10">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#AAB9C9] bg-[#D7E0E9] text-[#536B84] dark:border-[#50647D] dark:bg-[#26394F] dark:text-[#C1D0E0]">
              <Gamepad2 className="h-6 w-6" />
            </div>
            <p className="mb-2 text-[11px] font-black uppercase tracking-[0.2em] text-[#647B94] dark:text-[#A7B9CD]">CHECK RESPAWN · COMMUNITY</p>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">Submit Your Game</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-[#A2B1C3]">Have a game on Steam you think our readers should know about? Send us its Steam store page and the best email to reach you.</p>
          </div>
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto mb-4 h-14 w-14 text-emerald-500" />
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">Submission received</h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600 dark:text-[#A2B1C3]">Thanks for sending your game to Check Respawn. Our editorial team will review the Steam page and contact you if we need more information.</p>
                <button type="button" onClick={onBack} className="mt-7 rounded-lg bg-[#647B94] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#526A84] dark:bg-[#526A84] dark:hover:bg-[#647B94]">RETURN TO HOME</button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-6">
                <label className="block">
                  <span className={label}>Steam store link</span>
                  <span className="relative block">
                    <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-[#8194AA]" />
                    <input required type="url" inputMode="url" autoComplete="url" maxLength={300} value={steamLink} onChange={event => setSteamLink(event.target.value)} placeholder="https://store.steampowered.com/app/..." className={field + ' pl-11'} />
                  </span>
                  <span className="mt-2 block text-xs text-slate-500 dark:text-[#71839A]">Paste the public Steam store page for your game.</span>
                </label>
                <label className="block">
                  <span className={label}>Contact email</span>
                  <input required type="email" autoComplete="email" maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="you@yourstudio.com" className={field} />
                  <span className="mt-2 block text-xs text-slate-500 dark:text-[#71839A]">We'll only use this address to follow up about your submission.</span>
                </label>
                {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
                <div className="border-t border-slate-200 pt-5 dark:border-[#26364A]">
                  <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#647B94] px-5 py-3.5 text-sm font-black tracking-wide text-white transition hover:bg-[#526A84] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#526A84] dark:hover:bg-[#647B94] sm:w-auto">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {loading ? 'SENDING...' : 'SUBMIT GAME'}
                  </button>
                  <p className="mt-3 text-xs text-slate-500 dark:text-[#71839A]">All submissions are reviewed by our editorial team before any coverage is published.</p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
