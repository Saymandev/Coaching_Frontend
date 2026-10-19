'use client';

import { FormEvent, useRef, useState } from 'react';
import { ImagePlus, Loader2, Star, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { UploadService } from '@/services/upload-service';
import { useMyReviews, useReviewActions } from '@/hooks/api/use-reviews';

export default function StudentReviewsPage() {
  const { data: reviews = [], isLoading } = useMyReviews();
  const { submit } = useReviewActions();
  const [comment, setComment] = useState(''); const [rating, setRating] = useState(5);
  const [photoUrl, setPhotoUrl] = useState(''); const [videoUrl, setVideoUrl] = useState('');
  const [uploading, setUploading] = useState<'photo' | 'video' | null>(null);
  const photoInput = useRef<HTMLInputElement>(null); const videoInput = useRef<HTMLInputElement>(null);
  const upload = async (file: File, kind: 'photo' | 'video') => { setUploading(kind); try { const { url } = await UploadService.uploadFile(file); if (kind === 'photo') setPhotoUrl(url); else setVideoUrl(url); } finally { setUploading(null); } };
  const handleSubmit = (event: FormEvent) => { event.preventDefault(); if (!comment.trim()) return; submit.mutate({ comment, rating, photoUrl: photoUrl || undefined, videoUrl: videoUrl || undefined }, { onSuccess: () => { setComment(''); setPhotoUrl(''); setVideoUrl(''); setRating(5); } }); };
  return <div className="mx-auto max-w-4xl space-y-8"><div><p className="text-xs font-bold uppercase tracking-widest text-brand-700 dark:text-brand-500">Student voice</p><h1 className="mt-2 text-3xl font-black">Share your experience</h1><p className="mt-2 text-sm text-muted-foreground">Your review is sent to the team for moderation before it is displayed on the homepage.</p></div>
    <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border bg-card p-5 shadow-sm sm:p-8"><div><p className="mb-2 text-sm font-bold">Your rating</p><div className="flex gap-1">{[1,2,3,4,5].map(value => <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} stars`}><Star className={`h-7 w-7 ${value <= rating ? 'fill-amber-400 text-amber-700 dark:text-amber-400' : 'text-muted-foreground dark:text-muted-foreground/30'}`} /></button>)}</div></div><Textarea value={comment} onChange={event => setComment(event.target.value)} placeholder="Tell future students about your learning experience..." className="min-h-32" required />
      <div className="grid gap-3 sm:grid-cols-2"><input ref={photoInput} type="file" accept="image/*" className="hidden" onChange={event => event.target.files?.[0] && upload(event.target.files[0], 'photo')} /><input ref={videoInput} type="file" accept="video/*" className="hidden" onChange={event => event.target.files?.[0] && upload(event.target.files[0], 'video')} /><Button type="button" variant="outline" onClick={() => photoInput.current?.click()} disabled={!!uploading}>{uploading === 'photo' ? <Loader2 className="mr-2 animate-spin" /> : <ImagePlus className="mr-2" />}{photoUrl ? 'Photo attached' : 'Attach a photo'}</Button><Button type="button" variant="outline" onClick={() => videoInput.current?.click()} disabled={!!uploading}>{uploading === 'video' ? <Loader2 className="mr-2 animate-spin" /> : <Video className="mr-2" />}{videoUrl ? 'Video attached' : 'Attach a video'}</Button></div>
      {videoUrl && <video src={videoUrl} controls className="aspect-video w-full rounded-2xl bg-black" />}<Button type="submit" disabled={submit.isPending || !!uploading}>{submit.isPending && <Loader2 className="mr-2 animate-spin" />}Submit for approval</Button></form>
    <section><h2 className="mb-4 text-xl font-black">My submissions</h2>{isLoading ? <Loader2 className="animate-spin text-brand-700 dark:text-brand-500" /> : <div className="space-y-3">{reviews.map(review => <article key={review._id} className="rounded-2xl border p-4"><div className="flex items-start justify-between gap-3"><p className="text-sm">{review.comment}</p><span className="rounded-full bg-muted px-3 py-1 text-xs font-bold capitalize">{review.status}</span></div>{review.videoUrl && <video src={review.videoUrl} controls className="mt-3 aspect-video max-w-md rounded-xl bg-black" />}</article>)}{reviews.length === 0 && <p className="text-sm text-muted-foreground">You have not submitted a review yet.</p>}</div>}</section></div>;
}
