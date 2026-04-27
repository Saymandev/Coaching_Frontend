'use client';

import { Award, ShieldCheck, ExternalLink, Download, Trophy, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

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
  if (isLoading) {
    return (
      <div className="h-64 w-full bg-white/[0.02] border border-white/5 rounded-[2.5rem] animate-pulse" />
    );
  }

  const hasItems = achievements.length > 0 || badges.length > 0;

  return (
    <div className="space-y-8">
       <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <Trophy className="h-5 w-5 text-purple-400" />
             </div>
             <div>
                <h3 className="text-xl font-black uppercase italic tracking-tighter">Achievement <span className="text-purple-400">Vault</span></h3>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">Credential Archive</p>
             </div>
          </div>
          
          <div className="text-[10px] font-black uppercase tracking-widest text-purple-400/60 px-4 py-2 rounded-full border border-purple-500/10 bg-purple-500/5">
             {achievements.length + badges.length} ASSETS SECURED
          </div>
       </div>

       {/* Badges Section (HUD Style) */}
       {badges.length > 0 && (
         <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
            {badges.map((badge) => (
              <motion.div 
                key={badge._id}
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="aspect-square rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col items-center justify-center p-2 group cursor-help relative"
              >
                 <div className="text-2xl mb-1 group-hover:drop-shadow-[0_0_10px_rgba(168,85,247,0.5)] transition-all">
                    {badge.icon || '🏅'}
                 </div>
                 <span className="text-[7px] font-black uppercase tracking-tighter text-center line-clamp-1 opacity-40 group-hover:opacity-100">{badge.name}</span>
                 
                 {/* Tooltip Simulation */}
                 <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-32 p-2 bg-black border border-white/10 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all z-50 shadow-2xl">
                    <p className="text-[8px] font-bold text-center leading-tight">{badge.description}</p>
                 </div>
              </motion.div>
            ))}
         </div>
       )}

       {!hasItems ? (
          <div className="p-16 rounded-[2.5rem] border border-dashed border-white/5 bg-white/[0.01] flex flex-col items-center justify-center gap-4 text-center group">
             <div className="p-6 rounded-full bg-white/[0.02] border border-white/5 group-hover:bg-purple-500/5 transition-all">
                <Award className="h-12 w-12 text-muted-foreground/20 group-hover:text-purple-500/40 transition-all" />
             </div>
             <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/40 italic">No academic credentials archived in this session matrix.</p>
          </div>
       ) : (
          <div className="space-y-4">
             {achievements.map((cert) => (
                <motion.div 
                  key={cert._id}
                  className="relative group rounded-3xl border border-white/5 bg-[#0a0a0a] p-5 hover:border-purple-500/30 transition-all overflow-hidden shadow-xl"
                >
                   <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                           <Award className="h-5 w-5 text-purple-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black uppercase tracking-tight group-hover:text-purple-400 transition-colors">{cert.exam.title}</h4>
                          <p className="text-[8px] font-bold text-muted-foreground/40 uppercase tracking-widest">{cert.certificateSerial}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg bg-white/5 hover:bg-purple-500/10 hover:text-purple-400">
                         <Download className="h-3.5 w-3.5" />
                      </Button>
                   </div>
                </motion.div>
             ))}
          </div>
       )}
    </div>
  );
}
