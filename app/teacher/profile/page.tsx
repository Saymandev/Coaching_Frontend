'use client';

import React, { useEffect, useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Shield, 
  History, 
  UserRoundSearch,
  Users,
  CircleHelp,
  Activity,
  Clock,
  Contact,
  Zap,
  Terminal,
  Cpu,
  ShieldCheck,
  IdCard,
  Briefcase
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { motion, AnimatePresence } from 'framer-motion';

export default function TeacherProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [profileRes, statsRes, logsRes] = await Promise.all([
          api.get('/teacher/profile'),
          api.get('/teacher/stats'),
          api.get('/audit-logs/my?limit=20')
        ]);
        setProfile(profileRes.data);
        setStats(statsRes.data);
        setAuditLogs(logsRes.data.items);
      } catch (error) {
        toast({
          title: 'Nexus Synchronization Failed',
          description: 'Failed to authenticate faculty node.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [toast]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center animate-pulse">
          <ShieldCheck className="w-8 h-8 text-indigo-500" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500/40">Authenticating Faculty Node...</p>
      </div>
    );
  }

  const user = profile?.user || {};

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-indigo-500/30 animate-in fade-in duration-1000">
      <div className="max-w-[1400px] mx-auto space-y-10 pb-20 p-6 md:p-12">
        
        {/* --- TACTICAL FACULTY BANNER --- */}
        <div className="relative overflow-hidden rounded-[3rem] bg-card border border-border/50 p-10 md:p-16 shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
           {/* Background Atmosphere */}
           <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/[0.04] blur-[140px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
           <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-600/[0.02] blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />
           
           <div className="relative z-10 flex flex-col xl:flex-row items-center gap-14">
              {/* Mentor Biometrics */}
              <div className="relative group">
                 <div className="absolute -inset-6 bg-indigo-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition duration-1000" />
                 <div className="relative h-52 w-52 rounded-[2.5rem] p-1 bg-gradient-to-br from-indigo-500/20 to-white/5">
                    <div className="absolute inset-0 rounded-[2.2rem] overflow-hidden">
                       <Avatar className="h-full w-full border border-border relative z-10 shadow-2xl">
                          <AvatarImage src={user.avatarUrl} className="object-cover" />
                          <AvatarFallback className="bg-slate-900 text-6xl font-black text-indigo-500/20">{user.fullName?.[0]}</AvatarFallback>
                       </Avatar>
                       <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                 </div>
                 <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-6 py-2 rounded-full shadow-[0_10px_20px_rgba(79,70,229,0.4)] whitespace-nowrap z-20">
                    Verified Mentor Node
                 </div>
              </div>

              {/* Mentor Credentials */}
              <div className="text-center xl:text-left flex-1 space-y-8">
                 <div className="space-y-3">
                    <div className="flex items-center justify-center xl:justify-start gap-3 text-indigo-400/60">
                       <ShieldCheck size={16} />
                       <span className="text-[11px] font-black uppercase tracking-[0.4em]">Tactical Faculty Clearance Authorized</span>
                    </div>
                    <h1 className="text-6xl md:text-7xl font-black tracking-tighter italic uppercase text-foreground drop-shadow-2xl leading-none">
                       {user.fullName}
                    </h1>
                 </div>

                 <div className="flex flex-wrap justify-center xl:justify-start gap-10">
                    <div className="flex flex-col">
                       <span className="text-[10px] font-bold text-muted-foreground/30 uppercase tracking-widest mb-1">Communication Link</span>
                       <span className="text-base font-black text-white/90 font-mono tracking-tighter">{user.email}</span>
                    </div>
                    <div className="w-px h-10 bg-muted hidden md:block self-center" />
                    <div className="flex flex-col">
                       <span className="text-[10px] font-bold text-muted-foreground/30 uppercase tracking-widest mb-1">Sector Assigned</span>
                       <span className="text-base font-black text-white/90 font-mono tracking-tighter">{profile.department || 'General Science'}</span>
                    </div>
                    <div className="w-px h-10 bg-muted hidden md:block self-center" />
                    <div className="flex flex-col">
                       <span className="text-[10px] font-bold text-indigo-400/40 uppercase tracking-widest mb-1">Faculty Protocol</span>
                       <span className="text-base font-black text-indigo-400 font-mono tracking-tighter">Level 04 • Lead Instructor</span>
                    </div>
                 </div>
              </div>

              {/* Deployment Stats */}
              <div className="grid grid-cols-2 gap-6 w-full xl:w-auto">
                 <div className="p-8 rounded-[2.5rem] bg-muted/50 border border-border/50 text-center flex-1 hover:bg-white/[0.04] transition-all group">
                    <p className="text-[11px] font-black text-muted-foreground/20 uppercase tracking-[0.2em] mb-2 group-hover:text-indigo-400/50">Students</p>
                    <p className="text-5xl font-black italic tracking-tighter text-foreground">{stats?.activeStudents || 0}</p>
                 </div>
                 <div className="p-8 rounded-[2.5rem] bg-muted/50 border border-border/50 text-center flex-1 hover:bg-white/[0.04] transition-all group">
                    <p className="text-[11px] font-black text-muted-foreground/20 uppercase tracking-[0.2em] mb-2 group-hover:text-indigo-400/50">Batches</p>
                    <p className="text-5xl font-black italic tracking-tighter text-foreground">{stats?.assignedBatches || 0}</p>
                 </div>
              </div>
           </div>
        </div>

        {/* --- FACULTY OPERATIONS MATRIX --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
           
           {/* Left: Administrative Dossier */}
           <div className="lg:col-span-4 space-y-8">
              <Card className="bg-card border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl">
                 <CardHeader className="bg-muted/50 border-b border-border/50 px-10 py-8">
                    <CardTitle className="text-xs font-black uppercase tracking-[0.4em] flex items-center gap-4 text-indigo-400">
                       <IdCard size={18} /> Faculty Dossier
                    </CardTitle>
                 </CardHeader>
                 <CardContent className="p-10 space-y-8">
                    {[
                      { icon: <Phone size={16} />, label: 'Neural Link', value: user.phoneNumber || 'N/A' },
                      { icon: <Briefcase size={16} />, label: 'Designation', value: profile.designation || 'Senior Lecturer' },
                      { icon: <Users size={16} />, label: 'Academy Sector', value: profile.department || 'Science' },
                      { icon: <Clock size={16} />, label: 'Active Service', value: format(new Date(user.createdAt || Date.now()), 'MMMM yyyy') }
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center group">
                         <span className="text-[11px] font-bold text-muted-foreground/30 uppercase tracking-widest flex items-center gap-4 group-hover:text-indigo-400/40 transition-colors">
                            {item.icon} {item.label}
                         </span>
                         <span className="text-sm font-black text-white/90 tracking-tight">{item.value}</span>
                      </div>
                    ))}
                 </CardContent>
              </Card>

              <Card className="bg-card border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl">
                 <CardContent className="p-10">
                    <div className="flex items-center gap-5 mb-8">
                       <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                          <Zap size={22} className="text-indigo-400" />
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[11px] font-black uppercase tracking-widest text-indigo-400">System Link</span>
                          <span className="text-xs font-bold text-muted-foreground/40">Identity Protocol Synchronized</span>
                       </div>
                    </div>
                    <Button variant="ghost" className="w-full bg-white/[0.03] border border-border/50 hover:bg-muted text-[11px] font-black uppercase tracking-[0.4em] py-8 rounded-[1.8rem] transition-all">
                       Recalibrate Neural Link
                    </Button>
                 </CardContent>
              </Card>
           </div>

           {/* Right: Sector Channels & Activity Archive */}
           <div className="lg:col-span-8 space-y-10">
              <Tabs defaultValue="activity" className="w-full">
                 <TabsList className="bg-card border border-border/50 p-2 rounded-2xl h-auto w-full md:w-auto mb-10 shadow-2xl">
                    <TabsTrigger 
                       value="activity" 
                       className="rounded-xl px-12 py-4 data-[state=active]:bg-indigo-600 data-[state=active]:text-foreground text-[11px] font-black uppercase tracking-[0.3em] transition-all"
                    >
                       Activity Archive
                    </TabsTrigger>
                    <TabsTrigger 
                       value="sectors" 
                       className="rounded-xl px-12 py-4 data-[state=active]:bg-indigo-600 data-[state=active]:text-foreground text-[11px] font-black uppercase tracking-[0.3em] transition-all"
                    >
                       Assigned Sectors
                    </TabsTrigger>
                 </TabsList>

                 <TabsContent value="activity">
                    <div className="rounded-[3rem] bg-[#050505] border border-border/50 overflow-hidden shadow-2xl">
                       <div className="bg-muted/50 border-b border-border/50 px-10 py-8 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                             <Terminal size={22} className="text-indigo-500" />
                             <span className="text-xs font-black uppercase tracking-[0.5em] text-foreground">Neural Archive Stream</span>
                          </div>
                          <Badge variant="outline" className="bg-indigo-500/10 text-indigo-500 border-none uppercase text-[9px] font-black px-4 py-1 tracking-widest">Live Sync</Badge>
                       </div>
                       
                       <div className="divide-y divide-white/5 font-mono max-h-[600px] overflow-y-auto custom-scrollbar-indigo">
                          {auditLogs.length > 0 ? (
                            auditLogs.map((log) => (
                              <div key={log._id} className="p-8 flex items-center gap-8 hover:bg-muted/50 transition-all group">
                                 <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-white/[0.03] border border-border/50 flex items-center justify-center text-muted-foreground/20 group-hover:text-indigo-500/50 transition-colors">
                                    <Activity size={18} />
                                 </div>
                                 <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-4">
                                       <span className="text-xs font-black uppercase text-foreground tracking-[0.2em] leading-none">{log.action.replace(/_/g, ' ')}</span>
                                       <span className="text-[9px] px-2.5 py-0.5 rounded bg-indigo-500/5 text-indigo-500/40 uppercase font-black">{log.status}</span>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground/30 uppercase tracking-widest leading-none">Node: {log.resource} • {format(new Date(log.createdAt), 'PPpp')}</p>
                                 </div>
                                 <div className="hidden xl:block text-right opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button variant="ghost" size="sm" className="text-[9px] font-black uppercase text-indigo-500/30 hover:text-indigo-500 hover:bg-indigo-500/5 h-10 px-6 rounded-xl">Inspect Frame</Button>
                                 </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-32 text-center space-y-6 opacity-20">
                               <Activity size={60} className="mx-auto" />
                               <p className="text-xs font-black uppercase tracking-[0.5em]">No archive entries detected.</p>
                            </div>
                          )}
                       </div>
                    </div>
                 </TabsContent>

                 <TabsContent value="sectors" className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {stats?.curriculumChannels?.map((batch: any) => (
                      <div key={batch.id} className="p-10 rounded-[2.5rem] bg-card border border-border/50 space-y-6 hover:border-indigo-500/30 transition-all group relative overflow-hidden">
                         <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/[0.02] blur-3xl rounded-full" />
                         
                         <div className="flex justify-between items-start relative z-10">
                            <div className="space-y-1">
                               <h3 className="text-xl font-black italic tracking-tighter text-foreground group-hover:text-indigo-400 transition-colors uppercase leading-tight">{batch.name}</h3>
                               <p className="text-[10px] text-muted-foreground/40 font-black uppercase tracking-widest">{batch.courseTitle}</p>
                            </div>
                            <Badge className="bg-indigo-500/10 text-indigo-500 border-none uppercase text-[8px] font-black px-3 py-1">{batch.status}</Badge>
                         </div>
                         
                         <div className="pt-6 border-t border-border/50 flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-3">
                               <Users size={16} className="text-indigo-500/40" />
                               <span className="text-[11px] font-black text-muted-foreground tracking-widest">{batch.studentCount} Students Linked</span>
                            </div>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl bg-white/[0.03] border border-border/50 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                               <Zap size={14} />
                            </Button>
                         </div>
                      </div>
                    ))}
                 </TabsContent>
              </Tabs>
           </div>
        </div>
      </div>
    </div>
  );
}
