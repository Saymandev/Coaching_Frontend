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
  Contact
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';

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
          title: 'Error',
          description: 'Failed to load teacher profile',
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
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const user = profile?.user || {};

  return (
    <div className="container mx-auto p-6 max-w-6xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Teacher Banner Card */}
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-10 text-white shadow-2xl">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        
        <div className="relative flex flex-col md:flex-row items-center gap-10">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-indigo-400 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <Avatar className="h-40 w-40 border-4 border-white/10 shadow-2xl relative">
              <AvatarImage src={user.avatarUrl} />
              <AvatarFallback className="bg-slate-700 text-5xl">{user.fullName?.[0]}</AvatarFallback>
            </Avatar>
          </div>

          <div className="text-center md:text-left space-y-4 flex-1">
            <div className="space-y-1">
              <Badge variant="outline" className="text-indigo-400 border-indigo-400/30 uppercase tracking-[0.2em] text-[10px] font-bold px-3 py-1">
                Verified Faculty
              </Badge>
              <h1 className="text-5xl font-black tracking-tighter">{user.fullName}</h1>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-6 text-white/60 font-medium">
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full"><Mail size={20} className="text-primary" /> {user.email}</span>
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full"><Shield size={20} className="text-primary" /> Senior Instructor</span>
            </div>
          </div>

          <div className="hidden lg:grid grid-cols-2 gap-4">
             <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 text-center">
                <p className="text-3xl font-black text-primary">{stats?.activeStudents || 0}</p>
                <p className="text-[10px] uppercase text-white/40 tracking-widest font-bold">Total Students</p>
             </div>
             <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 text-center">
                <p className="text-3xl font-black text-primary">{stats?.assignedBatches || 0}</p>
                <p className="text-[10px] uppercase text-white/40 tracking-widest font-bold">Active Batches</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Faculty Profile Details */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none bg-white shadow-2xl rounded-3xl">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-3">
                <Contact size={24} className="text-primary" /> Faculty Dossier
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
               {[
                 { icon: <Phone size={18} />, label: 'Phone', value: user.phoneNumber || 'N/A' },
                 { icon: <UserRoundSearch size={18} />, label: 'Designation', value: profile.designation || 'Lecturer' },
                 { icon: <Users size={18} />, label: 'Department', value: profile.department || 'Science' },
                 { icon: <Clock size={18} />, label: 'Member Since', value: format(new Date(user.createdAt), 'MMMM yyyy') }
               ].map((item, idx) => (
                 <div key={idx} className="group flex justify-between items-center p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                    <span className="text-muted-foreground flex items-center gap-3 text-sm font-medium">
                      <span className="p-2 bg-slate-100 rounded-lg group-hover:bg-primary/10 group-hover:text-primary transition-colors">{item.icon}</span>
                      {item.label}
                    </span>
                    <span className="font-bold text-slate-800">{item.value}</span>
                 </div>
               ))}
            </CardContent>
          </Card>
        </div>

        {/* Dynamic Activity and Intelligence */}
        <div className="lg:col-span-8">
           <Tabs defaultValue="activity" className="w-full">
            <TabsList className="bg-slate-100/50 backdrop-blur-md p-1.5 rounded-2xl shadow-inner mb-8 w-full md:w-auto">
              <TabsTrigger value="activity" className="rounded-xl px-10 py-3 data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-primary font-bold transition-all">
                Audit Logs
              </TabsTrigger>
              <TabsTrigger value="academic" className="rounded-xl px-10 py-3 data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:text-primary font-bold transition-all">
                Assigned Sectors
              </TabsTrigger>
            </TabsList>

            <TabsContent value="activity">
              <Card className="border-none bg-white shadow-2xl rounded-3xl overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl flex items-center gap-3 text-slate-800">
                      <Activity size={26} className="text-primary" /> System Interactions
                    </CardTitle>
                    <Badge variant="secondary" className="bg-primary/5 text-primary">Last 20 Actions</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-50">
                    {auditLogs.length > 0 ? (
                      auditLogs.map((log) => (
                        <div key={log._id} className="p-5 flex items-center gap-5 hover:bg-slate-50/50 transition-all cursor-default">
                          <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-indigo-50 rounded-2xl text-indigo-600">
                            <History size={20} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-black text-slate-800 uppercase tracking-tight">
                                {log.action.replace(/_/g, ' ')}
                              </p>
                              <Badge className={`text-[10px] font-bold px-2 py-0 ${log.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                                {log.status}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">
                              Resource Node: <span className="text-indigo-500 font-bold">{log.resource}</span> • {format(new Date(log.createdAt), 'PPp')}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-20 text-center">
                        <Activity size={48} className="mx-auto text-slate-200 mb-4" />
                        <p className="text-slate-400 font-medium">No system interactions logged yet.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="academic" className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {stats?.curriculumChannels?.map((batch: any) => (
                 <Card key={batch.id} className="border-none bg-white shadow-xl rounded-3xl hover:translate-y-[-4px] transition-transform duration-300 overflow-hidden group">
                    <div className="h-2 bg-gradient-to-r from-primary to-indigo-400" />
                    <CardContent className="p-6 space-y-4">
                       <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-lg font-black text-slate-800 leading-tight group-hover:text-primary transition-colors">{batch.name}</h3>
                            <p className="text-xs text-slate-400 font-bold">{batch.courseTitle}</p>
                          </div>
                          <Badge className="bg-indigo-50 text-indigo-600 border-none capitalize">{batch.status}</Badge>
                       </div>
                       <div className="pt-4 border-t border-slate-50 flex items-center gap-4">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                             <Users size={16} className="text-primary" /> {batch.studentCount} Students
                          </div>
                       </div>
                    </CardContent>
                 </Card>
               ))}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
