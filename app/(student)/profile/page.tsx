'use client';

import React, { useEffect, useState } from 'react';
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
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [profileRes, logsRes] = await Promise.all([
          api.get('/student/profile/me'),
          api.get('/audit-logs/my?limit=20')
        ]);
        setProfile(profileRes.data);
        setAuditLogs(logsRes.data.items);
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to load profile data',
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
    <div className="container mx-auto p-6 max-w-6xl space-y-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-2xl">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <GraduationCap size={200} />
        </div>
        
        <div className="relative flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <Avatar className="h-32 w-32 border-4 border-white/20 shadow-xl">
              <AvatarImage src={user.avatar} />
              <AvatarFallback className="bg-white/10 text-4xl">{user.fullName?.[0]}</AvatarFallback>
            </Avatar>
            <Badge className="absolute bottom-1 right-1 bg-green-500 hover:bg-green-600 border-2 border-indigo-700 px-3">
              Active
            </Badge>
          </div>

          <div className="text-center md:text-left space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">{user.fullName}</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-white/80">
              <span className="flex items-center gap-1.5"><Mail size={18} /> {user.email}</span>
              <span className="flex items-center gap-1.5"><Contact size={18} /> ID: {profile.studentId}</span>
              <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-md">
                OMR ROLL: {profile.omrRoll || 'NOT ASSIGNED'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Quick Info */}
        <div className="space-y-6">
          <Card className="border-none bg-white/50 backdrop-blur-xl shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User size={20} className="text-primary" /> Personal Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-muted-foreground flex items-center gap-2"><Phone size={16} /> Phone</span>
                <span className="font-medium">{user.phoneNumber || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-muted-foreground flex items-center gap-2"><MapPin size={16} /> Address</span>
                <span className="font-medium text-right max-w-[150px] truncate">{profile.address || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-muted-foreground flex items-center gap-2"><BookOpen size={16} /> Institution</span>
                <span className="font-medium">{profile.institution || 'N/A'}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-white/50 backdrop-blur-xl shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield size={20} className="text-primary" /> Account Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-primary/5 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Last Login</p>
                  <p className="text-sm font-semibold">{user.lastActivity ? format(new Date(user.lastActivity), 'PPP') : 'Never'}</p>
                </div>
                <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">Manage</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Dynamic Content */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="academic" className="w-full">
            <TabsList className="bg-white/50 backdrop-blur-md p-1 rounded-2xl shadow-sm mb-6 border border-gray-100 w-full md:w-auto">
              <TabsTrigger value="academic" className="rounded-xl px-8 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
                Academic Stats
              </TabsTrigger>
              <TabsTrigger value="activity" className="rounded-xl px-8 data-[state=active]:bg-primary data-[state=active]:text-white transition-all">
                Audit Logs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="academic" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-none bg-gradient-to-br from-indigo-50 to-white shadow-md">
                  <CardContent className="pt-6 text-center space-y-2">
                    <p className="text-sm text-muted-foreground uppercase tracking-wider font-bold">SSC Roll</p>
                    <p className="text-3xl font-black text-indigo-700">{profile.sscRoll || 'N/A'}</p>
                  </CardContent>
                </Card>
                <Card className="border-none bg-gradient-to-br from-blue-50 to-white shadow-md">
                  <CardContent className="pt-6 text-center space-y-2">
                    <p className="text-sm text-muted-foreground uppercase tracking-wider font-bold">HSC Roll</p>
                    <p className="text-3xl font-black text-blue-700">{profile.hscRoll || 'N/A'}</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-none bg-white shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <BookOpen size={24} className="text-primary" /> Board Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Education Board</p>
                    <p className="font-semibold">{profile.board || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Current Class</p>
                    <p className="font-semibold">{profile.class || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase font-bold">Registration No.</p>
                    <p className="font-semibold">{profile.sscRegistration || 'N/A'}</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity">
              <Card className="border-none bg-white shadow-xl overflow-hidden">
                <CardHeader className="bg-gray-50/50 border-b">
                  <CardTitle className="text-xl flex items-center gap-2 text-gray-800">
                    <Activity size={24} className="text-primary" /> Activity Stream
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y">
                    {auditLogs.length > 0 ? (
                      auditLogs.map((log) => (
                        <div key={log._id} className="p-4 flex items-start gap-4 hover:bg-gray-50/80 transition-colors">
                          <div className="mt-1 p-2 bg-primary/10 rounded-full text-primary">
                            <History size={16} />
                          </div>
                          <div className="space-y-1 flex-1">
                            <p className="text-sm font-bold text-gray-900">
                              {log.action.replace(/_/g, ' ')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Resource: <span className="text-primary font-medium">{log.resource}</span>
                            </p>
                            <p className="text-[10px] text-muted-foreground italic">
                              {format(new Date(log.createdAt), 'PPpp')}
                            </p>
                          </div>
                          <Badge variant="outline" className={log.status === 'SUCCESS' ? 'text-green-600' : 'text-red-600'}>
                            {log.status}
                          </Badge>
                        </div>
                      ))
                    ) : (
                      <div className="p-12 text-center text-muted-foreground">
                        No activity logs found.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
