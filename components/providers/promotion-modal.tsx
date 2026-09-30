'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { Gift } from 'lucide-react';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type Promotion = {
  enabled?: boolean;
  title?: string;
  message?: string;
  ctaText?: string;
  ctaUrl?: string;
  imageUrl?: string;
  updatedAt?: string;
};

export function PromotionModal({ enabled = true }: { enabled?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ['public-promotion'],
    queryFn: async () => {
      const { data } = await api.get<Promotion>('/settings/public-promotion');
      return data;
    },
    enabled,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!enabled || !data?.enabled) {
      setOpen(false);
      return;
    }
    const storageKey = `promotion-dismissed-${data.updatedAt || data.title}`;
    if (window.localStorage.getItem(storageKey)) {
      setOpen(false);
      return;
    }
    setOpen(true);
  }, [data, enabled]);

  const dismiss = () => {
    const storageKey = `promotion-dismissed-${data?.updatedAt || data?.title}`;
    window.localStorage.setItem(storageKey, '1');
    setOpen(false);
  };

  const goToAction = () => {
    dismiss();
    if (data?.ctaUrl) {
      if (data.ctaUrl.startsWith('http')) {
        window.open(data.ctaUrl, '_blank', 'noopener,noreferrer');
      } else {
        router.push(data.ctaUrl);
      }
    }
  };

  if (!enabled || !data?.enabled || pathname.includes('/courses/exams/')) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : dismiss())}>
      <DialogContent className="max-w-md overflow-hidden rounded-[2rem]">
        <DialogHeader>
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500">
            <Gift className="h-6 w-6" />
          </div>
          <DialogTitle className="text-2xl font-black">{data.title || 'Promotion'}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            {data.message}
          </DialogDescription>
        </DialogHeader>
        {data.imageUrl ? (
          <img src={data.imageUrl} alt="" className="h-40 w-full rounded-2xl object-cover" />
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row">
          {data.ctaText ? (
            <Button className="flex-1" onClick={goToAction}>{data.ctaText}</Button>
          ) : null}
          <Button variant="outline" className="flex-1" onClick={dismiss}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
