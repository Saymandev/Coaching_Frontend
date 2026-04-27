'use client';

import { 
  X, 
  Maximize, 
  Play, 
  Volume2, 
  Settings,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface VideoPlayerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  videoUrl: string;
}

export const CinemaTerminal = ({ open, onOpenChange, title, videoUrl }: VideoPlayerProps) => {
  // Simple check for YouTube embed
  const isYoutube = videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be');
  const embedUrl = isYoutube 
    ? videoUrl.replace('watch?v=', 'embed/').split('&')[0]
    : videoUrl;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-black/95 border-white/10 p-0 overflow-hidden max-w-[90vw] lg:max-w-5xl rounded-[3rem] shadow-2xl">
        <div className="flex flex-col h-full bg-black">
          {/* Hardware Header */}
          <div className="p-6 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                 <Play className="h-5 w-5 text-emerald-500 fill-emerald-500" />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-white/90">{title}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                   <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                   <span className="text-[8px] font-black uppercase tracking-[0.2em] text-emerald-500/60">Cinema Terminal Active</span>
                </div>
              </div>
            </div>
            <Button 
               variant="ghost" 
               size="icon" 
               onClick={() => onOpenChange(false)}
               className="h-10 w-10 rounded-xl hover:bg-white/5 text-white/40"
            >
               <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Imaging Core */}
          <div className="aspect-video bg-black relative group">
             {isYoutube ? (
               <iframe 
                 src={embedUrl}
                 className="w-full h-full"
                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                 allowFullScreen
               />
             ) : (
               <video 
                 src={videoUrl}
                 controls
                 className="w-full h-full"
                 controlsList="nodownload"
               />
             )}

             {/* HUD Overlays */}
             <div className="absolute top-4 left-4 pointer-events-none">
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl px-3 py-1.5 flex items-center gap-2">
                   <ShieldCheck className="h-3 w-3 text-emerald-500" />
                   <span className="text-[8px] font-black uppercase tracking-widest text-white/80">Secured Transmission</span>
                </div>
             </div>
          </div>

          {/* Metadata Footer */}
          <div className="p-8 bg-white/[0.01] border-t border-white/5">
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-6">
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Digital Bitrate</span>
                      <span className="text-xs font-bold text-white uppercase italic">Optimal HD</span>
                   </div>
                   <div className="h-8 w-px bg-white/5" />
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Encryption</span>
                      <span className="text-xs font-bold text-emerald-500 uppercase">ACTIVE</span>
                   </div>
                </div>

                <div className="flex gap-3">
                   <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl flex items-center gap-2">
                      <Zap className="h-3 w-3 text-emerald-500" />
                      <span className="text-[8px] font-black uppercase text-white/60">Turbo Protocol</span>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
