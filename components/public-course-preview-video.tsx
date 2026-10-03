'use client';

import Hls from 'hls.js';
import { useEffect, useRef, useState } from 'react';

interface PublicCoursePreviewVideoProps {
  source: string;
  isHls?: boolean;
  title: string;
}

/**
 * Plays a free course preview without requiring an authenticated course-player
 * session. HLS needs hls.js in Chromium-based browsers, while Safari can play
 * it directly through the native video element.
 */
export function PublicCoursePreviewVideo({
  source,
  isHls = false,
  title,
}: PublicCoursePreviewVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const hasPlaybackError = failedSource === source;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isHls) return;

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      return;
    }

    if (!Hls.isSupported()) {
      return;
    }

    const hls = new Hls();
    hls.loadSource(source);
    hls.attachMedia(video);
    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) setFailedSource(source);
    });

    return () => hls.destroy();
  }, [isHls, source]);

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-emerald-400/25 bg-black">
      <video
        ref={videoRef}
        controls
        preload="metadata"
        className="aspect-video w-full"
        src={isHls ? undefined : source}
        onError={() => setFailedSource(source)}
        playsInline
      >
        <track kind="captions" />
        Your browser does not support video playback.
      </video>
      {hasPlaybackError && (
        <p className="border-t border-white/10 px-4 py-3 text-xs text-white/60">
          This preview is temporarily unavailable. Please try again shortly.
        </p>
      )}
      <span className="sr-only">Free preview: {title}</span>
    </div>
  );
}
