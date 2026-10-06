'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { watchServiceWorkerUpdates } from '@/lib/pwa-updates';

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [installEvent, setInstallEvent] = useState<any>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    return watchServiceWorkerUpdates(
      navigator.serviceWorker,
      () => window.location.pathname === '/login',
      () => window.location.reload(),
    );
  }, []);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      // Let Chrome manage its native install banner. We still retain the
      // event so the in-app Add button can trigger prompt() from a user click.
      setInstallEvent(event);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const install = async () => {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice;
    setVisible(false);
    setInstallEvent(null);
  };

  return (
    <>
      {children}
      {visible && (
        <div className="fixed bottom-20 left-3 right-3 z-[80] flex items-center justify-between gap-3 rounded-[5px] border border-border bg-background p-3 md:left-auto md:right-6 md:bottom-6 md:max-w-sm">
          <p className="text-sm font-medium">Add Zahid Admission Care to your home screen.</p>
          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" className="bg-brand-500 text-black h-8" onClick={install}>
              Add
            </Button>
            <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
