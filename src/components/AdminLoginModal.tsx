import React, { useState, useId } from 'react';
import { X, Shield, Lock, KeyRound, AlertCircle } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext.js';

interface AdminLoginModalProps {
  onSuccess?: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ onSuccess }) => {
  const { isLoginModalOpen, closeLoginModal, needsSetup, login, setupAdmin } = useAdminAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordId = useId();
  const confirmId = useId();

  if (!isLoginModalOpen) return null;

  const handleClose = () => {
    setPassword('');
    setConfirmPassword('');
    setError(null);
    closeLoginModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsSetup) {
      if (password.trim().length < 8) {
        setError('Please choose an admin passcode of at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passcodes do not match.');
        return;
      }
      setSubmitting(true);
      const result = await setupAdmin(password.trim());
      setSubmitting(false);
      if (!result.ok) {
        setError(result.error || 'Failed to claim admin access.');
        return;
      }
    } else {
      if (!password.trim()) {
        setError('Enter the admin passcode.');
        return;
      }
      setSubmitting(true);
      const result = await login(password.trim());
      setSubmitting(false);
      if (!result.ok) {
        setError(result.error || 'Invalid admin passcode.');
        return;
      }
    }

    setPassword('');
    setConfirmPassword('');
    setError(null);
    onSuccess?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#0B0F17] border border-slate-200 dark:border-[#1E2B3E] rounded-2xl shadow-2xl p-6 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close admin login"
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-950 dark:bg-[#121A26] dark:text-[#7E91A6] dark:hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-[11px] font-['Chakra_Petch'] font-bold uppercase">
            <Shield className="w-3.5 h-3.5" />
            <span>{needsSetup ? 'FIRST-RUN ADMIN SETUP' : 'EDITORIAL ACCESS'}</span>
          </div>

          <h3 className="text-xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white">
            {needsSetup ? 'CLAIM ADMIN PASSCODE' : 'ADMIN SIGN IN'}
          </h3>

          <p className="text-xs text-slate-600 dark:text-[#8E9EB2] leading-relaxed">
            {needsSetup
              ? 'No admin passcode is configured yet. Set an initial passcode (at least 8 characters) to unlock the Editorial Dashboard and pipeline tools.'
              : 'Enter the editorial admin passcode to view internal slot details and access the publishing dashboard.'}
          </p>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 dark:bg-[#FF3B30]/10 dark:border-[#FF3B30]/40 dark:text-[#FF5252] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label
                htmlFor={passwordId}
                className="text-[11px] font-['Chakra_Petch'] font-bold text-slate-700 dark:text-[#A2B4C8] uppercase"
              >
                {needsSetup ? 'New Admin Passcode' : 'Admin Passcode'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-[#5D6F85] absolute left-3 top-3" />
                <input
                  id={passwordId}
                  type="password"
                  required
                  autoFocus
                  minLength={needsSetup ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={needsSetup ? 'Minimum 8 characters...' : 'Enter admin passcode...'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070A11] border border-slate-200 dark:border-[#222E42] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#526377] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
                />
              </div>
            </div>

            {needsSetup && (
              <div className="space-y-1.5">
                <label
                  htmlFor={confirmId}
                  className="text-[11px] font-['Chakra_Petch'] font-bold text-slate-700 dark:text-[#A2B4C8] uppercase"
                >
                  Confirm Passcode
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 dark:text-[#5D6F85] absolute left-3 top-3" />
                  <input
                    id={confirmId}
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter admin passcode..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070A11] border border-slate-200 dark:border-[#222E42] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#526377] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gradient-to-r from-sky-600 to-emerald-600 text-white dark:from-[#00E5FF] dark:to-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl shadow-md dark:shadow-[0_0_15px_rgba(0,229,255,0.3)] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Shield className="w-4 h-4" />
              <span>
                {submitting
                  ? 'VERIFYING...'
                  : needsSetup
                  ? 'SET PASSCODE & ENTER'
                  : 'UNLOCK ADMIN DASHBOARD'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
