'use client';

import { Award, Download, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ResultService } from '@/services/result-service';
import { useToast } from '@/hooks/use-toast';

interface Achievement {
  _id: string;
  certificateSerial: string;
  exam: {
    title: string;
  };
  result: {
    totalMarksObtained: number;
  };
  createdAt: string;
}

interface Badge {
  _id: string;
  name: string;
  description: string;
  icon: string;
}

interface NexusAchievementVaultProps {
  achievements?: Achievement[];
  badges?: Badge[];
  isLoading?: boolean;
}

export function NexusAchievementVault({ achievements = [], badges = [], isLoading }: NexusAchievementVaultProps) {
  const { toast } = useToast();

  const downloadCertificate = async (certificate: Achievement) => {
    try {
      const blob = await ResultService.downloadCertificate(certificate._id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `certificate-${certificate.certificateSerial}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast({ title: 'Certificate download failed', description: 'Please try again in a moment.', variant: 'destructive' });
    }
  };
  if (isLoading) {
    return (
      <div className="h-48 sm:h-64 w-full bg-muted/50 border border-border dark:border-border/50 rounded-2xl sm:rounded-[2.5rem] animate-pulse" />
    );
  }

  const hasItems = achievements.length > 0 || badges.length > 0;

  return (
    <div className="space-y-5 sm:space-y-6 md:space-y-8">
       <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
             <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-purple-500/10 border border-purple-500/20">
                <Trophy className="h-4 w-4 sm:h-5 sm:w-5 text-purple-700 dark:text-purple-400" />
             </div>
             <div>
                <h3 className="text-base sm:text-lg md:text-xl font-black uppercase italic tracking-tighter">Your <span className="text-purple-700 dark:text-purple-400">Achievements</span></h3>
                <p className="text-[8px] max-sm:text-xs sm:text-[9px] md:text-[10px] font-bold uppercase tracking-[0.15em] sm:tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground">Certificates & Badges</p>
             </div>
          </div>

          <div className="text-[8px] max-sm:text-xs sm:text-[9px] md:text-[10px] font-black uppercase tracking-widest text-purple-700 dark:text-purple-400/60 px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 rounded-full border border-purple-500/10 bg-purple-500/5 flex-shrink-0">
             {achievements.length + badges.length} EARNED
          </div>
       </div>

       {/* Badges Section (HUD Style) */}
       {badges.length > 0 && (
         <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4">
            {badges.map((badge) => (
              <motion.div
                key={badge._id}
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="aspect-square rounded-xl sm:rounded-2xl bg-muted/10 border border-border flex flex-col items-center justify-center p-2 group cursor-help relative"
              >
                 <div className="text-xl sm:text-2xl mb-1 group-hover:drop-shadow-[0_0_10px_rgba(168,85,247,0.5)] transition-all">
                    {badge.icon || '🏅'}
                 </div>
                 <span className="text-[6px] max-sm:text-xs sm:text-[7px] font-black uppercase tracking-tighter text-center line-clamp-1 opacity-40 group-hover:opacity-100">{badge.name}</span>

                 {/* Tooltip Simulation */}
                 <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-28 sm:w-32 p-2 bg-background border border-border rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all z-50 shadow-2xl hidden sm:block">
                    <p className="text-[7px] max-sm:text-xs sm:text-[8px] font-bold text-center leading-tight">{badge.description}</p>
                 </div>
              </motion.div>
            ))}
         </div>
       )}

       {!hasItems ? (
          <div className="p-10 sm:p-12 md:p-16 rounded-2xl sm:rounded-[2.5rem] border border-dashed border-border dark:border-border/50 bg-muted/30 flex flex-col items-center justify-center gap-3 sm:gap-4 text-center group">
             <div className="p-4 sm:p-6 rounded-full bg-muted/50 border border-border dark:border-border/50 group-hover:bg-purple-500/5 transition-all">
                <Award className="h-8 w-8 sm:h-10 md:h-12 sm:w-10 md:w-12 text-muted-foreground dark:text-muted-foreground/20 max-sm:text-muted-foreground group-hover:text-purple-500/40 transition-all" />
             </div>
             <p className="text-[9px] max-sm:text-xs sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground italic max-w-xs">You haven't earned any certificates or badges yet.</p>
          </div>
       ) : (
          <div className="space-y-3 sm:space-y-4">
             {achievements.map((cert) => (
                <motion.div
                  key={cert._id}
                  className="relative group rounded-2xl sm:rounded-3xl border border-border dark:border-border/50 bg-card p-4 sm:p-5 hover:border-purple-500/30 transition-all overflow-hidden shadow-xl"
                >
                   <div className="flex items-center justify-between relative z-10 gap-3">
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                        <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20 flex-shrink-0">
                           <Award className="h-4 w-4 sm:h-5 sm:w-5 text-purple-700 dark:text-purple-400" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-black uppercase tracking-tight group-hover:text-purple-400 transition-colors truncate">{cert?.exam?.title}</h4>
                          <p className="text-[7px] max-sm:text-xs sm:text-[8px] font-bold text-muted-foreground dark:text-muted-foreground/40 max-sm:text-muted-foreground uppercase tracking-widest truncate">{cert.certificateSerial}</p>
                        </div>
                      </div>
                      <Button onClick={() => downloadCertificate(cert)} aria-label={`Download ${cert.exam?.title || 'certificate'}`} variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-muted/50 hover:bg-purple-500/10 hover:text-purple-400 flex-shrink-0">
                         <Download className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      </Button>
                   </div>
                </motion.div>
             ))}
          </div>
       )}
    </div>
  );
}
