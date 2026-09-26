'use client';

import React, { useEffect, useState, useRef } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Shield, 
  History, 
  Contact, 
  BookOpen,
  GraduationCap,
  Activity,
  Zap,
  Cpu,
  Fingerprint,
  FileBadge,
  Terminal,
  Search,
  LayoutGrid,
  UploadCloud,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

import { useQuery, useQueryClient } from '@tanstack/react-query';

export default function StudentProfilePage() {
  const queryClient = useQueryClient();
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordData, setPasswordData] = useState({ oldPass: '', newPass: '' });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [isAcademicModalOpen, setIsAcademicModalOpen] = useState(false);
  const [academicData, setAcademicData] = useState({
    sscRoll: '',
    sscRegistration: '',
    hscRoll: '',
    hscRegistration: '',
    board: '',
    class: '',
    institution: '',
  });
  const [isUpdatingAcademic, setIsUpdatingAcademic] = useState(false);
  
  const { toast } = useToast();

  const { data, isLoading: loading, refetch } = useQuery({
    queryKey: ['student-profile'],
    queryFn: async () => {
      const [profileRes, logsRes] = await Promise.all([
        api.get('/student/profile/me'),
        api.get('/audit-logs/my?limit=20')
      ]);
      return {
        profile: profileRes.data,
        auditLogs: logsRes.data.items
      };
    }
  });

  const profile = data?.profile;
  const auditLogs = data?.auditLogs || [];

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        variant: "destructive",
        title: "Invalid File",
        description: "Please upload a valid image file."
      });
      return;
    }

    try {
      setIsUploadingAvatar(true);
      const formData = new FormData();
      formData.append('file', file);

      // 1. Upload to Cloudinary/Bucket
      const { data: uploadData } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000 
      });

      // 2. Patch Profile
      await api.patch('/student/profile/me', { avatarUrl: uploadData.url });

      // 3. Update Local State
      queryClient.setQueryData(['student-profile'], (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          profile: {
            ...oldData.profile,
            user: {
              ...oldData.profile.user,
              avatarUrl: uploadData.url
            }
          }
        };
      });

      toast({
        title: "Avatar Updated",
        description: "Your profile picture has been successfully changed."
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Uploading Biometric',
        description: error.response?.data?.message || 'Upload failed',
      });
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordData.oldPass || !passwordData.newPass) return;
    setIsChangingPassword(true);
    try {
      await api.patch('/user/password', passwordData);
      toast({
        title: 'Security Protocol Updated',
        description: 'Your password has been successfully changed.',
      });
      setIsPasswordModalOpen(false);
      setPasswordData({ oldPass: '', newPass: '' });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Protocol Error',
        description: error.response?.data?.message || 'Failed to change password.',
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Pre-fill academic modal when opening
  const openAcademicModal = () => {
    if (profile) {
      setAcademicData({
        sscRoll: profile.sscRoll || '',
        sscRegistration: profile.sscRegistration || '',
        hscRoll: profile.hscRoll || '',
        hscRegistration: profile.hscRegistration || '',
        board: profile.board || '',
        class: profile.class || '',
        institution: profile.institution || '',
      });
    }
    setIsAcademicModalOpen(true);
  };

  const handleAcademicChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingAcademic(true);
    try {
      await api.patch('/student/profile/me', academicData);
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      toast({
        title: 'Academic Records Updated',
        description: 'Your clearance information has been updated successfully.',
      });
      setIsAcademicModalOpen(false);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.response?.data?.message || 'Failed to update academic info.',
      });
    } finally {
      setIsUpdatingAcademic(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center animate-pulse">
          <Cpu className="w-8 h-8 text-brand-500" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-500/40">Synchronizing Matrix...</p>
      </div>
    );
  }

  const user = profile?.user || {};

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-brand-500/30 animate-in fade-in duration-1000">
      <div className="max-w-[1400px] mx-auto space-y-8 pb-20">
        
        {/* --- NEXUS IDENTITY HEADER --- */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-card border border-border/50 p-8 md:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
           {/* Background Accents */}
           <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/[0.03] blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
           <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/[0.02] blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />
           
           <div className="relative z-10 flex flex-col lg:flex-row items-center gap-10">
              {/* Profile Biometrics */}
              <div className="relative group cursor-pointer" onClick={() => !isUploadingAvatar && avatarInputRef.current?.click()}>
                 <input 
                   type="file" 
                   ref={avatarInputRef} 
                   onChange={handleAvatarUpload} 
                   className="hidden" 
                   accept="image/*"
                 />
                 <div className="absolute -inset-4 bg-brand-500/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition duration-700" />
                 <div className="relative h-44 w-44 rounded-3xl p-1 bg-gradient-to-br from-brand-500/20 to-white/5">
                    <div className="absolute inset-0 rounded-[1.8rem] overflow-hidden">
                       <Avatar className={cn("h-full w-full border border-border relative z-10 transition-all duration-500", isUploadingAvatar ? "opacity-50 blur-sm scale-95" : "group-hover:scale-105")}>
                          <AvatarImage src={user.avatarUrl} className="object-cover" />
                          <AvatarFallback className="bg-background text-5xl font-black text-brand-500/20">{user.fullName?.[0]}</AvatarFallback>
                       </Avatar>
                       
                       {/* Hover Overlay */}
                       <div className="absolute inset-0 bg-background/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-2 z-20">
                          {isUploadingAvatar ? (
                             <Loader2 className="h-6 w-6 text-brand-500 animate-spin" />
                          ) : (
                             <>
                               <div className="h-10 w-10 rounded-full bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/40">
                                  <UploadCloud className="h-5 w-5 text-black" />
                               </div>
                               <span className="text-[10px] font-black uppercase tracking-widest text-white">Change Avatar</span>
                             </>
                          )}
                       </div>
                    </div>
                 </div>
                 <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-brand-500 text-black text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-[0_5px_15px_rgba(16,185,129,0.4)] z-30 whitespace-nowrap">
                    Verified Learner
                 </div>
              </div>

              {/* Identity Details */}
              <div className="text-center lg:text-left flex-1 space-y-6">
                 <div className="space-y-2">
                    <div className="flex items-center justify-center lg:justify-start gap-3 text-brand-500/60">
                       <Fingerprint size={14} />
                       <span className="text-[10px] font-black uppercase tracking-[0.3em]">Institutional Node Detected</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black tracking-tighter italic uppercase text-foreground drop-shadow-2xl leading-none">
                       {user.fullName}
                    </h1>
                 </div>

                 <div className="flex flex-wrap justify-center lg:justify-start gap-6">
                    <div className="flex flex-col">
                       <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest mb-1">Nexus ID</span>
                       <span className="text-sm font-black text-white/90 font-mono tracking-tighter">{profile.studentId}</span>
                    </div>
                    <div className="w-px h-8 bg-muted hidden md:block self-center" />
                    <div className="flex flex-col">
                       <span className="text-[9px] font-bold text-brand-500/40 uppercase tracking-widest mb-1">OMR Recognition Roll</span>
                       <span className="text-sm font-black text-brand-400 font-mono tracking-tighter">{profile.omrRoll || 'UNALLOCATED'}</span>
                    </div>
                    <div className="w-px h-8 bg-muted hidden md:block self-center" />
                    <div className="flex flex-col">
                       <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-widest mb-1">Communications</span>
                       <span className="text-sm font-black text-white/90 font-mono tracking-tighter">{user.email}</span>
                    </div>
                 </div>
              </div>

              {/* Status HUD */}
              <div className="hidden xl:flex items-center gap-4">
                 <div className="p-6 rounded-[2rem] bg-muted/50 border border-border/50 text-center min-w-[150px] hover:bg-white/[0.04] transition-all group">
                    <p className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.2em] mb-2 group-hover:text-brand-500/50 transition-colors">Cognitive LV</p>
                    <p className="text-4xl font-black italic tracking-tighter text-foreground">12</p>
                 </div>
                 <div className="p-6 rounded-[2rem] bg-muted/50 border border-border/50 text-center min-w-[150px] hover:bg-white/[0.04] transition-all group">
                    <p className="text-[10px] font-black text-muted-foreground/30 uppercase tracking-[0.2em] mb-2 group-hover:text-brand-500/50 transition-colors">Engagement</p>
                    <p className="text-4xl font-black italic tracking-tighter text-foreground">98%</p>
                 </div>
              </div>
           </div>
        </div>

        {/* --- MAIN TACTICAL GRID --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           
           {/* Sidebar: Biometric Data */}
           <div className="lg:col-span-4 space-y-6">
              <Card className="bg-card border-border/50 rounded-[2rem] overflow-hidden shadow-2xl">
                 <CardHeader className="bg-muted/50 border-b border-border/50 px-8 py-6">
                    <CardTitle className="text-xs font-black uppercase tracking-[0.3em] flex items-center gap-3 text-brand-500">
                       <Shield size={16} /> Biometric Records
                    </CardTitle>
                 </CardHeader>
                 <CardContent className="p-8 space-y-6">
                    {[
                      { icon: <Phone size={14} />, label: 'Phone Number', value: user.phoneNumber || 'N/A' },
                      { icon: <MapPin size={14} />, label: 'Geographic Node', value: profile.address || 'N/A' },
                      { icon: <BookOpen size={14} />, label: 'Department', value: profile.institution || 'N/A' },
                      { icon: <Calendar size={14} />, label: 'Active Since', value: format(new Date(user.createdAt || Date.now()), 'MMMM yyyy') }
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center group">
                         <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest flex items-center gap-3 group-hover:text-brand-500/40 transition-colors">
                            {item.icon} {item.label}
                         </span>
                         <span className="text-xs font-black text-foreground/80 tracking-tight text-right truncate max-w-[150px]">{item.value}</span>
                      </div>
                    ))}
                 </CardContent>
              </Card>

              <Card className="bg-card border-border/50 rounded-[2rem] overflow-hidden shadow-2xl">
                 <CardContent className="p-8">
                    <div className="flex items-center gap-4 mb-6">
                       <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                          <Zap size={18} className="text-blue-400" />
                       </div>
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">System Link</span>
                          <span className="text-xs font-bold text-muted-foreground/60">Operational Protocol OK</span>
                       </div>
                    </div>
                    <Button 
                       variant="ghost" 
                       onClick={() => setIsPasswordModalOpen(true)}
                       className="w-full bg-white/[0.03] border border-border/50 hover:bg-muted text-[10px] font-black uppercase tracking-[0.3em] py-6 rounded-2xl"
                    >
                       Change Password
                    </Button>
                 </CardContent>
              </Card>
           </div>

           {/* Main Content: Academic Clearance & Logs */}
           <div className="lg:col-span-8 space-y-8">
              <Tabs defaultValue="academic" className="w-full">
                 <TabsList className="bg-card border border-border/50 p-1.5 rounded-2xl h-auto w-full md:w-auto mb-8 shadow-2xl">
                    <TabsTrigger 
                       value="academic" 
                       className="rounded-xl px-10 py-3 data-[state=active]:bg-brand-500 data-[state=active]:text-black text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                    >
                       Clearance Info
                    </TabsTrigger>
                    <TabsTrigger 
                       value="logs" 
                       className="rounded-xl px-10 py-3 data-[state=active]:bg-brand-500 data-[state=active]:text-black text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                    >
                       Neural Archive
                    </TabsTrigger>
                 </TabsList>

                 <TabsContent value="academic" className="space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                       <div>
                         <h3 className="text-sm font-black uppercase tracking-[0.2em] text-foreground">Academic Profile</h3>
                         <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-1">Manage your institutional credentials</p>
                       </div>
                       <Button 
                         onClick={openAcademicModal}
                         variant="outline" 
                         className="border-brand-500/20 text-brand-500 hover:bg-brand-500 hover:text-black transition-all text-[10px] font-black uppercase tracking-[0.2em] rounded-xl h-10 px-6 w-full sm:w-auto"
                       >
                         Edit Credentials
                       </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="p-8 rounded-[2rem] bg-gradient-to-br from-white/[0.05] to-transparent border border-border/50 space-y-4 hover:border-brand-500/20 transition-all group">
                          <div className="flex items-center justify-between">
                             <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em]">SSC Credentials</span>
                             <FileBadge size={20} className="text-brand-500/20 group-hover:text-brand-500 transition-colors" />
                          </div>
                          <div className="flex items-end justify-between pt-4">
                             <div className="flex flex-col">
                                <span className="text-[8px] font-bold text-muted-foreground/20 uppercase mb-1">Roll Signature</span>
                                <span className="text-4xl font-black italic tracking-tighter text-foreground">{profile.sscRoll || 'N/A'}</span>
                             </div>
                             <div className="text-right">
                                <p className="text-[8px] font-black text-muted-foreground/30 uppercase tracking-widest">{profile.board || 'GENERIC'} BOARD</p>
                             </div>
                          </div>
                       </div>

                       <div className="p-8 rounded-[2rem] bg-gradient-to-br from-white/[0.05] to-transparent border border-border/50 space-y-4 hover:border-blue-500/20 transition-all group">
                          <div className="flex items-center justify-between">
                             <span className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em]">HSC Credentials</span>
                             <FileBadge size={20} className="text-blue-500/20 group-hover:text-blue-500 transition-colors" />
                          </div>
                          <div className="flex items-end justify-between pt-4">
                             <div className="flex flex-col">
                                <span className="text-[8px] font-bold text-muted-foreground/20 uppercase mb-1">Roll Signature</span>
                                <span className="text-4xl font-black italic tracking-tighter text-foreground">{profile.hscRoll || 'N/A'}</span>
                             </div>
                             <div className="text-right">
                                <p className="text-[8px] font-black text-muted-foreground/30 uppercase tracking-widest">{profile.class || 'SENIOR'} PHASE</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    <Card className="bg-card border-border/50 rounded-[2.5rem] overflow-hidden shadow-2xl">
                       <CardHeader className="p-8 pb-0">
                          <CardTitle className="text-xs font-black uppercase tracking-[0.4em] text-brand-500/60">Institutional Mapping</CardTitle>
                       </CardHeader>
                       <CardContent className="p-8 grid grid-cols-2 md:grid-cols-3 gap-10">
                          {[
                            { label: 'Registration Index', value: profile.sscRegistration || 'N/A' },
                            { label: 'Subject Cluster', value: profile.class ? `${profile.class} Phase` : 'Science / Advance' },
                            { label: 'Department', value: profile.institution || 'N/A' }
                          ].map((stat, i) => (
                            <div key={i} className="space-y-2">
                               <p className="text-[8px] font-bold text-muted-foreground/40 uppercase tracking-widest">{stat.label}</p>
                               <p className="text-xs sm:text-sm font-black text-white/90 tracking-tight break-words">{stat.value}</p>
                            </div>
                          ))}
                       </CardContent>
                    </Card>
                 </TabsContent>

                 <TabsContent value="logs">
                    <div className="rounded-[2rem] bg-background border border-border/50 overflow-hidden shadow-2xl">
                       <div className="bg-muted/50 border-b border-border/50 px-8 py-6 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                             <Terminal size={18} className="text-brand-500" />
                             <span className="text-[10px] font-black uppercase tracking-[0.4em] text-foreground">Neural Archive Stream</span>
                          </div>
                          <Badge variant="outline" className="bg-brand-500/10 text-brand-500 border-none uppercase text-[8px] font-black px-3 tracking-widest">Live Sync</Badge>
                       </div>
                       
                       <div className="divide-y divide-white/5 font-mono max-h-[600px] overflow-y-auto custom-scrollbar-emerald">
                          {auditLogs.length > 0 ? (
                            auditLogs.map((log) => (
                              <div key={log._id} className="p-6 flex items-center gap-6 hover:bg-muted/50 transition-all group">
                                 <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/[0.03] border border-border/50 flex items-center justify-center text-muted-foreground/30 group-hover:text-brand-500/50 transition-colors">
                                    <Activity size={14} />
                                 </div>
                                 <div className="flex-1 space-y-1">
                                    <div className="flex items-center gap-3">
                                       <span className="text-[10px] font-black uppercase text-foreground tracking-widest">{log.action.replace(/_/g, ' ')}</span>
                                       <span className="text-[8px] px-2 py-0.5 rounded bg-brand-500/5 text-brand-500/40 uppercase font-black">{log.status}</span>
                                    </div>
                                    <p className="text-[9px] text-muted-foreground/40 uppercase">Node: {log.resource} • {format(new Date(log.createdAt), 'PPpp')}</p>
                                 </div>
                                 <div className="hidden md:block text-right opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button variant="ghost" size="sm" className="text-[8px] font-black uppercase text-brand-500/40 hover:text-brand-500 hover:bg-brand-500/5 h-8">Inspect Frame</Button>
                                 </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-20 text-center space-y-4">
                               <Search size={40} className="mx-auto text-white/5" />
                               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/20">No historical data in neural grid.</p>
                            </div>
                          )}
                       </div>
                    </div>
                 </TabsContent>
              </Tabs>
           </div>
        </div>
      </div>

      <Dialog open={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <DialogContent className="sm:max-w-[425px] border-border/50 bg-card rounded-[2rem] overflow-hidden">
          <DialogHeader className="p-8 pb-4">
            <div className="flex items-center gap-3 text-brand-500 mb-2">
              <Shield className="h-5 w-5" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Security</span>
            </div>
            <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
              Change <span className="text-brand-500">Password</span>
            </DialogTitle>
            <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
              Update your authentication credentials.
            </DialogDescription>
          </DialogHeader>
          <div className="px-8 pb-8">
            <form onSubmit={handlePasswordChange} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Current Password</Label>
                <Input 
                  type="password" 
                  value={passwordData.oldPass}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, oldPass: e.target.value }))}
                  className="h-14 rounded-2xl bg-muted/50 border-border/50 font-mono"
                  placeholder="••••••••"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">New Password</Label>
                <Input 
                  type="password" 
                  value={passwordData.newPass}
                  onChange={(e) => setPasswordData(prev => ({ ...prev, newPass: e.target.value }))}
                  className="h-14 rounded-2xl bg-muted/50 border-border/50 font-mono"
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
              </div>
              <Button 
                type="submit" 
                disabled={isChangingPassword}
                className="w-full h-14 rounded-2xl bg-brand-500 text-black text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-brand-500/20"
              >
                {isChangingPassword ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Update Protocol'}
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    
      {/* Academic Edit Modal */}
      <Dialog open={isAcademicModalOpen} onOpenChange={setIsAcademicModalOpen}>
        <DialogContent className="sm:max-w-[550px] border-border/50 bg-card rounded-[2rem] overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar-emerald">
          <DialogHeader className="p-6 sm:p-8 pb-4">
            <div className="flex items-center gap-3 text-brand-500 mb-2">
              <BookOpen className="h-5 w-5" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em]">Academic Info</span>
            </div>
            <DialogTitle className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter">
              Update <span className="text-brand-500">Credentials</span>
            </DialogTitle>
          </DialogHeader>
          <div className="px-6 sm:px-8 pb-8">
            <form onSubmit={handleAcademicChange} className="space-y-6">
              
              <div className="space-y-4 p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                 <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-500">SSC Credentials</h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">SSC Roll</Label>
                      <Input 
                        value={academicData.sscRoll}
                        onChange={(e) => setAcademicData(prev => ({ ...prev, sscRoll: e.target.value }))}
                        className="bg-background border-border/50 font-mono text-xs h-12 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">SSC Registration</Label>
                      <Input 
                        value={academicData.sscRegistration}
                        onChange={(e) => setAcademicData(prev => ({ ...prev, sscRegistration: e.target.value }))}
                        className="bg-background border-border/50 font-mono text-xs h-12 rounded-xl"
                      />
                    </div>
                 </div>
              </div>

              <div className="space-y-4 p-5 rounded-2xl bg-white/[0.02] border border-white/5">
                 <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">HSC Credentials</h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">HSC Roll</Label>
                      <Input 
                        value={academicData.hscRoll}
                        onChange={(e) => setAcademicData(prev => ({ ...prev, hscRoll: e.target.value }))}
                        className="bg-background border-border/50 font-mono text-xs h-12 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">HSC Registration</Label>
                      <Input 
                        value={academicData.hscRegistration}
                        onChange={(e) => setAcademicData(prev => ({ ...prev, hscRegistration: e.target.value }))}
                        className="bg-background border-border/50 font-mono text-xs h-12 rounded-xl"
                      />
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <Label className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Education Board</Label>
                   <Input 
                     value={academicData.board}
                     onChange={(e) => setAcademicData(prev => ({ ...prev, board: e.target.value }))}
                     placeholder="E.g. Dhaka"
                     className="bg-muted/30 border-border/50 text-xs h-12 rounded-xl"
                   />
                 </div>
                 <div className="space-y-2">
                   <Label className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Class / Phase</Label>
                   <Input 
                     value={academicData.class}
                     onChange={(e) => setAcademicData(prev => ({ ...prev, class: e.target.value }))}
                     placeholder="E.g. HSC 2025"
                     className="bg-muted/30 border-border/50 text-xs h-12 rounded-xl"
                   />
                 </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Institution / College Name</Label>
                <Input 
                  value={academicData.institution}
                  onChange={(e) => setAcademicData(prev => ({ ...prev, institution: e.target.value }))}
                  className="bg-muted/30 border-border/50 text-xs h-12 rounded-xl"
                />
              </div>

              <Button type="submit" disabled={isUpdatingAcademic} className="w-full h-14 rounded-2xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all mt-4">
                {isUpdatingAcademic ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Credentials'}
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
