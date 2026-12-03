import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface AdminAuthContextValue {
  isAdmin: boolean;
  adminToken: string | null;
  needsSetup: boolean;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  login: (password: string) => Promise<{ ok: boolean; error?: string }>;
  setupAdmin: (password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshStatus: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Token kept strictly in React memory (never persisted to browser storage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  const refreshStatus = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch('/api/admin/status', { headers });
      if (res.ok) {
        const data = await res.json();
        setNeedsSetup(Boolean(data.needsSetup));
        if (!data.isAdmin && adminToken) {
          setAdminToken(null);
        }
      }
    } catch {
      // Ignore transient network check errors
    }
  }, [adminToken]);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const openLoginModal = () => {
    refreshStatus();
    setIsLoginModalOpen(true);
  };

  const closeLoginModal = () => setIsLoginModalOpen(false);

  const login = async (password: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Authentication failed.' };
      }
      setAdminToken(data.token);
      setNeedsSetup(false);
      setIsLoginModalOpen(false);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  };

  const setupAdmin = async (password: string): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Setup failed.' };
      }
      setAdminToken(data.token);
      setNeedsSetup(false);
      setIsLoginModalOpen(false);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach authentication server.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // Ignore network error on logout
    } finally {
      setAdminToken(null);
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{
        isAdmin: Boolean(adminToken),
        adminToken,
        needsSetup,
        isLoginModalOpen,
        openLoginModal,
        closeLoginModal,
        login,
        setupAdmin,
        logout,
        refreshStatus,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return ctx;
}
