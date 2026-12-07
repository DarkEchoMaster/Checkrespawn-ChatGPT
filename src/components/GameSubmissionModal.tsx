import React, { useState } from 'react';
import { X, Gamepad2, CheckCircle2, Loader2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  standalone?: boolean;
}

const initial = { gameTitle: '', developer: '', platform: 'PC', genre: '', releaseDate: '', website: '', trailerUrl: '', contactEmail: '', description: '' };

export const GameSubmissionModal: React.FC<Props> = ({ isOpen, onClose, standalone = false }) => {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const update = (key: keyof typeof initial, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const close = () => { setSubmitted(false); setError(''); onClose(); };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/game-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Submission failed');
      setSubmitted(true);
      setForm(initial);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-[#263448] dark:bg-[#0B111B] dark:text-white';
  const label = 'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#9AABC0]';

  return (
    <div className={standalone ? 'w-full' : 'fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 sm:p-6'} onMouseDown={(event) => { if (!standalone && event.target === event.currentTarget) close(); }}>
      <div className={standalone ? 'relative mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-[#1C2A3D] dark:bg-[#0B111B] sm:p-8' : 'relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-[#1C2A3D] dark:bg-[#0B111B] sm:p-7'}>
        {!standalone && <button onClick={close} aria-label="Close" className="absolute right-4 top-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-[#172233]"><X className="h-5 w-5" /></button>}
        {submitted ? (
          <div className="py-12 text-center">
            <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-emerald-500" />
            <h2 className="mb-2 text-2xl font-black text-slate-900 dark:text-white">GAME SUBMITTED</h2>
            <p className="mx-auto mb-6 max-w-md text-sm text-slate-600 dark:text-[#9AABC0]">Thanks for introducing us to your game. Our editorial team has received it for review.</p>
            <button onClick={close} className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white dark:bg-[#00FF9D] dark:text-[#07100D]">DONE</button>
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-[#00FF9D]/10 dark:text-[#00FF9D]"><Gamepad2 className="h-6 w-6" /></div>
              <div><p className="text-[10px] font-bold tracking-[0.2em] text-emerald-700 dark:text-[#00FF9D]">CHECK RESPAWN COMMUNITY</p><h2 className="text-xl font-black text-slate-900 dark:text-white sm:text-2xl">Game details</h2></div>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {([['gameTitle', 'Game title *', 'Your game name'], ['developer', 'Developer / studio *', 'Studio or creator'], ['genre', 'Genre *', 'Action, RPG, strategy'], ['contactEmail', 'Contact email', 'you@studio.com'], ['website', 'Steam game link *', 'https://store.steampowered.com/app/...'], ['trailerUrl', 'Trailer / gameplay link', 'https://']] as const).map(([key, title, placeholder]) => (
                  <label key={key}><span className={label}>{title}</span><input required={['gameTitle', 'developer', 'genre', 'contactEmail', 'website'].includes(key)} type={key === 'contactEmail' ? 'email' : key === 'website' || key === 'trailerUrl' ? 'url' : 'text'} maxLength={key === 'contactEmail' ? 254 : 300} className={field} value={form[key]} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} /></label>
                ))}
                <label><span className={label}>Platform *</span><select className={field} value={form.platform} onChange={(event) => update('platform', event.target.value)}>{['PC', 'PlayStation 5', 'Xbox Series X|S', 'Nintendo Switch', 'Mobile', 'Multi-platform', 'Other'].map((platform) => <option key={platform}>{platform}</option>)}</select></label>
                <label><span className={label}>Release date</span><input type="date" className={field} value={form.releaseDate} onChange={(event) => update('releaseDate', event.target.value)} /></label>
              </div>
              <label className="block"><span className={label}>Tell us about the game * (minimum 40 characters)</span><textarea required minLength={40} maxLength={3000} rows={5} className={field} value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Describe the game, its development status, and what makes it stand out..." /></label>
              {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                {standalone && <button type="button" onClick={close} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 dark:border-[#29384D] dark:text-[#B5C3D3]"><X className="h-4 w-4" /> BACK</button>}
                {!standalone && <button type="button" onClick={close} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 dark:border-[#29384D] dark:text-[#B5C3D3]">CANCEL</button>}
                <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-black text-white disabled:opacity-60 dark:bg-[#00FF9D] dark:text-[#06100C]">{loading && <Loader2 className="h-4 w-4 animate-spin" />}SEND SUBMISSION</button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
