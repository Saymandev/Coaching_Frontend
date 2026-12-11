'use client';

import { useEffect } from 'react';
import { watchServiceWorkerUpdates } from '@/lib/pwa-updates';

export function PwaProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    return watchServiceWorkerUpdates(
      navigator.serviceWorker,
      () => window.location.pathname === '/login',
      () => window.location.reload(),
    );
  }, []);

  useEffect(() => {
    // Suppress automatic install prompts, without removing the PWA manifest,
    // service worker or manual installation through the browser's own menu.
    const suppressInstallPrompt = (event: Event) => event.preventDefault();
    window.addEventListener('beforeinstallprompt', suppressInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', suppressInstallPrompt);
  }, []);

  return <>{children}</>;
}
