'use client';

import { useEffect, useState } from 'react';
import { Gift, Save, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ImageUpload } from '@/components/image-upload';
import { useSettings } from '@/hooks/api/use-settings';

type PromotionForm = {
  enabled: boolean;
  title: string;
  message: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl: string;
};

const EMPTY_PROMOTION: PromotionForm = {
  enabled: false,
  title: '',
  message: '',
  ctaText: '',
  ctaUrl: '/courses/academic-leaderboard',
  imageUrl: '',
};

export default function PromotionPage() {
  const { settings, isLoading, updateBulkSettings } = useSettings();
  const [form, setForm] = useState<PromotionForm>(EMPTY_PROMOTION);

  useEffect(() => {
    const setting = settings.find((item: { key: string }) => item.key === 'PROMOTION');
    if (setting?.value) {
      setForm({
        ...EMPTY_PROMOTION,
        ...setting.value,
      });
    }
  }, [settings]);

  const updateField = <K extends keyof PromotionForm>(key: K, value: PromotionForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col gap-6 border-b border-border/50 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-brand-500">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">System</span>
          </div>
          <h1 className="text-4xl font-black uppercase italic leading-none tracking-tighter md:text-6xl">
            Promotion <span className="text-brand-500">Banner</span>
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Turn this on to show a campaign modal on the public landing page, for example a best-student gift program.
          </p>
        </div>
        <Button
          className="h-11 gap-2"
          disabled={updateBulkSettings.isPending || isLoading}
          onClick={() => updateBulkSettings.mutate({ PROMOTION: form })}
        >
          <Save className="h-4 w-4" />
          {updateBulkSettings.isPending ? 'Saving...' : 'Save promotion'}
        </Button>
      </div>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5 rounded-[2rem] border border-border bg-card p-6">
          <label className="flex items-center gap-3 rounded-2xl border border-border px-4 py-3">
            <Checkbox
              checked={form.enabled}
              onCheckedChange={(checked) => updateField('enabled', Boolean(checked))}
            />
            <div>
              <p className="text-sm font-bold">Show promotion in the app</p>
              <p className="text-xs text-muted-foreground">Visitors see this popup on the home/landing page when it is enabled.</p>
            </div>
          </label>

          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={form.title} onChange={(event) => updateField('title', event.target.value)} placeholder="Best Student Gift Program" />
          </div>
          <div className="space-y-2">
            <Label>Message</Label>
            <Textarea
              value={form.message}
              onChange={(event) => updateField('message', event.target.value)}
              placeholder="We are selecting top students for gifts this month."
              className="min-h-32"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Button text</Label>
              <Input value={form.ctaText} onChange={(event) => updateField('ctaText', event.target.value)} placeholder="View rank" />
            </div>
            <div className="space-y-2">
              <Label>Button link</Label>
              <Input value={form.ctaUrl} onChange={(event) => updateField('ctaUrl', event.target.value)} placeholder="/courses/academic-leaderboard" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Optional image</Label>
            <ImageUpload value={form.imageUrl} onChange={(url) => updateField('imageUrl', url)} />
          </div>
        </div>

        <div className="rounded-[2rem] border border-border bg-muted/30 p-6">
          <p className="mb-4 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground">Preview</p>
          <div className="rounded-3xl border border-border bg-background p-6 shadow-xl">
            <Gift className="mb-4 h-8 w-8 text-brand-500" />
            <h2 className="text-2xl font-black">{form.title || 'Promotion title'}</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              {form.message || 'Write the campaign message students should see.'}
            </p>
            {form.imageUrl ? (
              <img src={form.imageUrl} alt="" className="mt-4 h-32 w-full rounded-2xl object-cover" />
            ) : null}
            {form.ctaText ? (
              <Button className="mt-5 w-full" type="button">{form.ctaText}</Button>
            ) : null}
            <p className="mt-4 text-[11px] text-muted-foreground">
              {form.enabled ? 'Currently visible on the landing page.' : 'Currently hidden.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
