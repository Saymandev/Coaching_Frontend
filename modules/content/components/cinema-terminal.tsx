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
      <DialogContent className="bg-background/95 border-border p-0 overflow-hidden max-w-[90vw] lg:max-w-5xl rounded-[3rem] shadow-2xl">
        <div className="flex flex-col h-full bg-background">
          {/* Hardware Header */}
          <div className="p-6 border-b border-border/50 bg-muted/50 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                 <Play className="h-5 w-5 text-brand-500 fill-brand-500" />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-white/90">{title}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                   <div className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
                   <span className="text-[8px] font-black uppercase tracking-[0.2em] text-brand-500/60">Cinema Terminal Active</span>
                </div>
              </div>
            </div>
            <Button 
               variant="ghost" 
               size="icon" 
               onClick={() => onOpenChange(false)}
               className="h-10 w-10 rounded-xl hover:bg-muted/50 text-muted-foreground/50"
            >
               <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Imaging Core */}
          <div className="aspect-video bg-background relative group">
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
                <div className="bg-background/40 backdrop-blur-xl border border-border rounded-xl px-3 py-1.5 flex items-center gap-2">
                   <ShieldCheck className="h-3 w-3 text-brand-500" />
                   <span className="text-[8px] font-black uppercase tracking-widest text-foreground/80">Secured Transmission</span>
                </div>
             </div>
          </div>

          {/* Metadata Footer */}
          <div className="p-8 bg-muted/30 border-t border-border/50">
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-6">
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Digital Bitrate</span>
                      <span className="text-xs font-bold text-foreground uppercase italic">Optimal HD</span>
                   </div>
                   <div className="h-8 w-px bg-muted/50" />
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Encryption</span>
                      <span className="text-xs font-bold text-brand-500 uppercase">ACTIVE</span>
                   </div>
                </div>

                <div className="flex gap-3">
                   <div className="px-4 py-2 bg-muted/50 border border-border rounded-xl flex items-center gap-2">
                      <Zap className="h-3 w-3 text-brand-500" />
                      <span className="text-[8px] font-black uppercase text-muted-foreground">Turbo Protocol</span>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
