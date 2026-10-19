'use client';

import React, { useRef, useState } from 'react';
import {
  Phone,
  MapPin,
  Calendar,
  Shield,
  BookOpen,
  Activity,
  Zap,
  Cpu,
  Fingerprint,
  FileBadge,
  Terminal,
  Search,
  UploadCloud,
  Loader2,
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';

import { cn } from '@/lib/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { OmrProtectionSettings } from '@/modules/student/components/omr-protection-settings';

export default function StudentProfilePage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isAcademicModalOpen, setIsAcademicModalOpen] = useState(false);
  const [isUpdatingAcademic, setIsUpdatingAcademic] = useState(false);

  const [passwordData, setPasswordData] = useState({
    oldPass: '',
    newPass: '',
  });

  const [academicData, setAcademicData] = useState({
    sscRoll: '',
    sscRegistration: '',
    hscRoll: '',
    hscRegistration: '',
    board: '',
    class: '',
    institution: '',
  });

  const { data, isLoading: loading } = useQuery({
    queryKey: ['student-profile'],
    queryFn: async () => {
      const [profileRes, logsRes] = await Promise.all([
        api.get('/student/profile/me'),
        api.get('/audit-logs/my?limit=20'),
      ]);

      return {
        profile: profileRes.data,
        auditLogs: logsRes.data.items,
      };
    },
  });

  const profile = data?.profile;
  const auditLogs = data?.auditLogs || [];
  const user = profile?.user || {};

  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: 'Invalid File',
        description: 'Please upload a valid image file.',
      });

      return;
    }

    try {
      setIsUploadingAvatar(true);

      const formData = new FormData();
      formData.append('file', file);

      const { data: uploadData } = await api.post(
        '/upload',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 60000,
        },
      );

      await api.patch('/student/profile/me', {
        avatarUrl: uploadData.url,
      });

      queryClient.setQueryData(
        ['student-profile'],
        (oldData: any) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            profile: {
              ...oldData.profile,
              user: {
                ...oldData.profile.user,
                avatarUrl: uploadData.url,
              },
            },
          };
        },
      );

      toast({
        title: 'Avatar Updated',
        description:
          'Your profile picture has been successfully changed.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Uploading Avatar',
        description:
          error.response?.data?.message || 'Upload failed.',
      });
    } finally {
      setIsUploadingAvatar(false);

      if (avatarInputRef.current) {
        avatarInputRef.current.value = '';
      }
    }
  };

  const handlePasswordChange = async (
    e: React.FormEvent,
  ) => {
    e.preventDefault();

    if (
      !passwordData.oldPass ||
      !passwordData.newPass
    ) {
      return;
    }

    setIsChangingPassword(true);

    try {
      await api.patch('/user/password', passwordData);

      toast({
        title: 'Security Protocol Updated',
        description:
          'Your password has been successfully changed.',
      });

      setIsPasswordModalOpen(false);

      setPasswordData({
        oldPass: '',
        newPass: '',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Protocol Error',
        description:
          error.response?.data?.message ||
          'Failed to change password.',
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const openAcademicModal = () => {
    if (profile) {
      setAcademicData({
        sscRoll: profile.sscRoll || '',
        sscRegistration:
          profile.sscRegistration || '',
        hscRoll: profile.hscRoll || '',
        hscRegistration:
          profile.hscRegistration || '',
        board: profile.board || '',
        class: profile.class || '',
        institution:
          profile.institution || '',
      });
    }

    setIsAcademicModalOpen(true);
  };

  const handleAcademicChange = async (
    e: React.FormEvent,
  ) => {
    e.preventDefault();

    setIsUpdatingAcademic(true);

    try {
      await api.patch(
        '/student/profile/me',
        academicData,
      );

      queryClient.invalidateQueries({
        queryKey: ['student-profile'],
      });

      toast({
        title: 'Academic Records Updated',
        description:
          'Your academic information has been updated successfully.',
      });

      setIsAcademicModalOpen(false);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description:
          error.response?.data?.message ||
          'Failed to update academic info.',
      });
    } finally {
      setIsUpdatingAcademic(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-500/20 bg-brand-500/10 sm:h-16 sm:w-16">
            <Cpu className="h-7 w-7 text-brand-700 dark:text-brand-500 sm:h-8 sm:w-8" />
          </div>

          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-500/40 sm:text-[10px] sm:tracking-[0.4em]">
            Synchronizing Matrix...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-background text-foreground selection:bg-brand-500/30">
      <div
        className="
          mx-auto
          w-full
          max-w-[1400px]
          px-3
          py-3
          sm:px-5
          sm:py-5
          md:px-6
          lg:px-8
          lg:py-8
          xl:px-10
        "
      >
        <div className="space-y-5 pb-10 sm:space-y-6 sm:pb-14 lg:space-y-8 lg:pb-20">

          {/* =========================================================
              PROFILE HEADER
          ========================================================= */}

          <section
            className="
              relative
              overflow-hidden
              rounded-[1.5rem]
              border
              border-border dark:border-border/50
              bg-card
              p-4
              shadow-[0_15px_40px_rgba(0,0,0,0.35)]
              sm:rounded-[2rem]
              sm:p-6
              md:p-8
              lg:rounded-[2.5rem]
              lg:p-12
            "
          >
            {/* Background accents */}

            <div className="pointer-events-none absolute right-0 top-0 h-48 w-48 translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/[0.04] blur-[70px] sm:h-72 sm:w-72 lg:h-[500px] lg:w-[500px] lg:blur-[120px]" />

            <div className="pointer-events-none absolute bottom-0 left-0 h-40 w-40 -translate-x-1/2 translate-y-1/2 rounded-full bg-blue-500/[0.02] blur-[70px] sm:h-60 sm:w-60 lg:h-[300px] lg:w-[300px] lg:blur-[100px]" />

            <div className="relative z-10 flex flex-col items-center gap-7 lg:flex-row lg:gap-10">

              {/* Avatar */}

              <div
                className="group relative shrink-0 cursor-pointer"
                onClick={() =>
                  !isUploadingAvatar &&
                  avatarInputRef.current?.click()
                }
              >
                <input
                  ref={avatarInputRef}
                  type="file"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  accept="image/*"
                />

                <div className="absolute -inset-2 rounded-full bg-brand-500/10 opacity-0 blur-xl transition duration-700 group-hover:opacity-100 sm:-inset-4" />

                <div
                  className="
                    relative
                    h-28
                    w-28
                    rounded-2xl
                    bg-gradient-to-br
                    from-brand-500/20
                    to-white/5
                    p-1
                    sm:h-36
                    sm:w-36
                    sm:rounded-3xl
                    md:h-40
                    md:w-40
                    lg:h-44
                    lg:w-44
                  "
                >
                  <div className="absolute inset-0 overflow-hidden rounded-[1.15rem] sm:rounded-[1.7rem]">
                    <Avatar
                      className={cn(
                        'relative z-10 h-full w-full border border-border transition-all duration-500',
                        isUploadingAvatar
                          ? 'scale-95 opacity-50 blur-sm'
                          : 'group-hover:scale-105',
                      )}
                    >
                      <AvatarImage
                        src={user.avatarUrl}
                        className="object-cover"
                      />

                      <AvatarFallback className="bg-background text-4xl font-black text-brand-700 dark:text-brand-500/20 sm:text-5xl">
                        {user.fullName?.[0] || 'S'}
                      </AvatarFallback>
                    </Avatar>

                    {/* Upload overlay */}

                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-1.5 bg-background/60 px-2 text-center opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                      {isUploadingAvatar ? (
                        <Loader2 className="h-5 w-5 animate-spin text-brand-700 dark:text-brand-500" />
                      ) : (
                        <>
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 shadow-lg shadow-brand-500/40 sm:h-10 sm:w-10">
                            <UploadCloud className="h-4 w-4 text-black sm:h-5 sm:w-5" />
                          </div>

                          <span className="text-[8px] font-black uppercase tracking-widest text-foreground sm:text-[9px]">
                            Change Avatar
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="absolute -bottom-2 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-500 px-3 py-1 text-[7px] font-black uppercase tracking-widest text-black shadow-[0_5px_15px_rgba(16,185,129,0.4)] sm:-bottom-3 sm:px-4 sm:py-1.5 sm:text-[9px]">
                  Verified Learner
                </div>
              </div>

              {/* Identity */}

              <div className="w-full min-w-0 flex-1 space-y-5 text-center lg:text-left">
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 text-brand-700 dark:text-brand-500/60 lg:justify-start">
                    <Fingerprint size={13} />

                    <span className="text-[8px] font-black uppercase tracking-[0.2em] sm:text-[10px] sm:tracking-[0.3em]">
                      Institutional Node Detected
                    </span>
                  </div>

                  <h1
                    className="
                      break-words
                      text-3xl
                      font-black
                      italic
                      leading-[0.95]
                      tracking-tighter
                      text-foreground
                      drop-shadow-2xl
                      sm:text-4xl
                      md:text-5xl
                      lg:text-6xl
                    "
                  >
                    {user.fullName || 'Student'}
                  </h1>
                </div>

                {/* Student information */}

                <div
                  className="
                    grid
                    grid-cols-1
                    gap-4
                    rounded-2xl
                    border
                    border-border/40
                    bg-background/20
                    p-4
                    text-left
                    sm:grid-cols-2
                    sm:gap-x-5
                    sm:gap-y-4
                    sm:p-5
                    lg:grid-cols-3
                    lg:border-0
                    lg:bg-transparent
                    lg:p-0
                  "
                >
                  <div className="min-w-0">
                    <span className="mb-1 block text-[8px] font-bold uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">
                      Nexus ID
                    </span>

                    <span className="block break-all font-mono text-xs font-black tracking-tight text-foreground sm:text-sm">
                      {profile?.studentId || 'N/A'}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="mb-1 block text-[8px] font-bold uppercase tracking-widest text-brand-700 dark:text-brand-500/40">
                      OMR Recognition Roll
                    </span>

                    <span className="block break-all font-mono text-xs font-black tracking-tight text-brand-700 dark:text-brand-400 sm:text-sm">
                      {profile?.omrRoll || 'UNALLOCATED'}
                    </span>
                  </div>

                  <div className="min-w-0 sm:col-span-2 lg:col-span-1">
                    <span className="mb-1 block text-[8px] font-bold uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40">
                      Communications
                    </span>

                    <span className="block break-all font-mono text-xs font-black tracking-tight text-foreground sm:text-sm">
                      {user.email || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid w-full grid-cols-2 gap-3 sm:max-w-sm lg:w-auto lg:shrink-0 lg:max-w-none lg:grid-cols-2">
                <div className="rounded-2xl border border-border dark:border-border/50 bg-muted/50 p-4 text-center transition-all hover:bg-white/[0.04] sm:rounded-[1.75rem] sm:p-5 lg:min-w-[130px] lg:p-6">
                  <p className="mb-1 text-[8px] font-black uppercase tracking-[0.15em] text-muted-foreground dark:text-muted-foreground/30 sm:text-[10px] sm:tracking-[0.2em]">
                    Cognitive LV
                  </p>

                  <p className="text-2xl font-black italic tracking-tighter text-foreground sm:text-3xl lg:text-4xl">
                    12
                  </p>
                </div>

                <div className="rounded-2xl border border-border dark:border-border/50 bg-muted/50 p-4 text-center transition-all hover:bg-white/[0.04] sm:rounded-[1.75rem] sm:p-5 lg:min-w-[130px] lg:p-6">
                  <p className="mb-1 text-[8px] font-black uppercase tracking-[0.15em] text-muted-foreground dark:text-muted-foreground/30 sm:text-[10px] sm:tracking-[0.2em]">
                    Engagement
                  </p>

                  <p className="text-2xl font-black italic tracking-tighter text-foreground sm:text-3xl lg:text-4xl">
                    98%
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* =========================================================
              MAIN CONTENT
          ========================================================= */}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8">

            {/* =====================================================
                SIDEBAR
            ===================================================== */}

            <div className="space-y-5 lg:col-span-4 lg:space-y-6">

              {/* Personal information */}

              <Card className="overflow-hidden rounded-[1.5rem] border-border dark:border-border/50 bg-card shadow-xl sm:rounded-[2rem]">
                <CardHeader className="border-b border-border dark:border-border/50 bg-muted/50 px-5 py-4 sm:px-7 sm:py-5 md:px-8">
                  <CardTitle className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.25em] text-brand-700 dark:text-brand-500 sm:text-xs sm:tracking-[0.3em]">
                    <Shield size={15} />
                    Personal Records
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-5 p-5 sm:p-7 md:p-8">
                  {[
                    {
                      icon: <Phone size={14} />,
                      label: 'Phone Number',
                      value: user.phoneNumber || 'N/A',
                    },
                    {
                      icon: <MapPin size={14} />,
                      label: 'Geographic Node',
                      value: profile?.address || 'N/A',
                    },
                    {
                      icon: <BookOpen size={14} />,
                      label: 'Institution',
                      value: profile?.institution || 'N/A',
                    },
                    {
                      icon: <Calendar size={14} />,
                      label: 'Active Since',
                      value: user.createdAt
                        ? format(
                            new Date(user.createdAt),
                            'MMMM yyyy',
                          )
                        : 'N/A',
                    },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex min-w-0 items-start justify-between gap-4"
                    >
                      <span className="flex shrink-0 items-center gap-2 text-[8px] font-bold uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40 sm:text-[9px]">
                        {item.icon}
                        <span className="hidden sm:inline">
                          {item.label}
                        </span>
                      </span>

                      <span className="min-w-0 max-w-[62%] break-words text-right text-[11px] font-black tracking-tight text-foreground/80 sm:text-xs">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Security */}

              <Card className="overflow-hidden rounded-[1.5rem] border-border dark:border-border/50 bg-card shadow-xl sm:rounded-[2rem]">
                <CardContent className="p-5 sm:p-7 md:p-8">
                  <div className="mb-5 flex items-center gap-3 sm:mb-6 sm:gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 sm:h-10 sm:w-10">
                      <Zap
                        size={17}
                        className="text-blue-700 dark:text-blue-400"
                      />
                    </div>

                    <div className="min-w-0">
                      <span className="block text-[9px] font-black uppercase tracking-widest text-blue-700 dark:text-blue-400 sm:text-[10px]">
                        System Link
                      </span>

                      <span className="block text-[9px] font-bold text-muted-foreground dark:text-muted-foreground/60 sm:text-xs">
                        Operational Protocol OK
                      </span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setIsPasswordModalOpen(true)
                    }
                    className="h-12 w-full rounded-xl border border-border dark:border-border/50 bg-muted/40 dark:bg-white/[0.03] px-4 text-[9px] font-black uppercase tracking-[0.22em] hover:bg-muted sm:h-14 sm:rounded-2xl sm:text-[10px] sm:tracking-[0.3em]"
                  >
                    Change Password
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* =====================================================
                MAIN PANEL
            ===================================================== */}

            <div className="min-w-0 space-y-6 lg:col-span-8 lg:space-y-8">

              <Tabs
                defaultValue="academic"
                className="w-full min-w-0"
              >
                {/* Mobile-safe tabs */}

                <div className="mb-5 w-full overflow-x-auto pb-1 sm:mb-7">
                  <TabsList
                    className="
                      flex
                      h-auto
                      w-full
                      min-w-0
                      justify-start
                      rounded-xl
                      border
                      border-border dark:border-border/50
                      bg-card
                      p-1
                      shadow-xl
                      sm:w-fit
                      sm:min-w-0
                      sm:rounded-2xl
                      sm:p-1.5
                    "
                  >
                    <TabsTrigger
                      value="academic"
                      className="
                        min-w-0
                        flex-1
                        whitespace-nowrap
                        rounded-lg
                        px-3
                        py-2.5
                        text-[8px]
                        font-black
                        uppercase
                        tracking-[0.15em]
                        transition-all
                        data-[state=active]:bg-brand-500
                        data-[state=active]:text-black
                        sm:flex-none
                        sm:rounded-xl
                        sm:px-8
                        sm:py-3
                        sm:text-[10px]
                        sm:tracking-[0.2em]
                      "
                    >
                      Clearance Info
                    </TabsTrigger>

                    <TabsTrigger
                      value="logs"
                      className="
                        min-w-0
                        flex-1
                        whitespace-nowrap
                        rounded-lg
                        px-3
                        py-2.5
                        text-[8px]
                        font-black
                        uppercase
                        tracking-[0.15em]
                        transition-all
                        data-[state=active]:bg-brand-500
                        data-[state=active]:text-black
                        sm:flex-none
                        sm:rounded-xl
                        sm:px-8
                        sm:py-3
                        sm:text-[10px]
                        sm:tracking-[0.2em]
                      "
                    >
                      Neural Archive
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* =================================================
                    ACADEMIC
                ================================================= */}

                <TabsContent
                  value="academic"
                  className="mt-0 space-y-5 sm:space-y-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="text-xs font-black uppercase tracking-[0.17em] text-foreground sm:text-sm sm:tracking-[0.2em]">
                        Academic Profile
                      </h3>

                      <p className="mt-1 text-[8px] uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60 sm:text-[10px]">
                        Manage your institutional credentials
                      </p>
                    </div>

                    <Button
                      type="button"
                      onClick={openAcademicModal}
                      variant="outline"
                      className="h-11 w-full rounded-xl border-brand-500/20 px-5 text-[9px] font-black uppercase tracking-[0.18em] text-brand-700 dark:text-brand-500 transition-all hover:bg-brand-500 hover:text-black sm:w-auto sm:px-6 sm:text-[10px] sm:tracking-[0.2em]"
                    >
                      Edit Academic Info
                    </Button>
                  </div>

                  {/* SSC/HSC cards */}

                  <OmrProtectionSettings
                    periods={profile?.omrProtectionPeriods}
                    onSaved={() => queryClient.invalidateQueries({ queryKey: ['student-profile'] })}
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">

                    {/* SSC */}

                    <div className="group rounded-[1.5rem] border border-border dark:border-border/50 bg-gradient-to-br from-white/[0.05] to-transparent p-5 transition-all hover:border-brand-500/20 sm:rounded-[2rem] sm:p-7 md:p-8">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-black uppercase tracking-[0.25em] text-muted-foreground dark:text-muted-foreground/40 sm:text-[10px] sm:tracking-[0.3em]">
                          SSC Credentials
                        </span>

                        <FileBadge
                          size={18}
                          className="text-brand-700 dark:text-brand-500/20 transition-colors group-hover:text-brand-500 sm:h-5 sm:w-5"
                        />
                      </div>

                      <div className="flex items-end justify-between gap-4 pt-7">
                        <div className="min-w-0">
                          <span className="mb-1 block text-[7px] font-bold uppercase text-muted-foreground dark:text-muted-foreground/20 sm:text-[8px]">
                            Roll Signature
                          </span>

                          <span className="block break-all text-2xl font-black italic tracking-tighter text-foreground sm:text-3xl md:text-4xl">
                            {profile?.sscRoll || 'N/A'}
                          </span>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/30 sm:text-[8px]">
                            {profile?.board || 'GENERIC'} BOARD
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* HSC */}

                    <div className="group rounded-[1.5rem] border border-border dark:border-border/50 bg-gradient-to-br from-white/[0.05] to-transparent p-5 transition-all hover:border-blue-500/20 sm:rounded-[2rem] sm:p-7 md:p-8">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-black uppercase tracking-[0.25em] text-muted-foreground dark:text-muted-foreground/40 sm:text-[10px] sm:tracking-[0.3em]">
                          HSC Credentials
                        </span>

                        <FileBadge
                          size={18}
                          className="text-blue-700 dark:text-blue-500/20 transition-colors group-hover:text-blue-500 sm:h-5 sm:w-5"
                        />
                      </div>

                      <div className="flex items-end justify-between gap-4 pt-7">
                        <div className="min-w-0">
                          <span className="mb-1 block text-[7px] font-bold uppercase text-muted-foreground dark:text-muted-foreground/20 sm:text-[8px]">
                            Roll Signature
                          </span>

                          <span className="block break-all text-2xl font-black italic tracking-tighter text-foreground sm:text-3xl md:text-4xl">
                            {profile?.hscRoll || 'N/A'}
                          </span>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-[7px] font-black uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/30 sm:text-[8px]">
                            {profile?.class || 'SENIOR'} PHASE
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Institutional mapping */}

                  <Card className="overflow-hidden rounded-[1.5rem] border-border dark:border-border/50 bg-card shadow-xl sm:rounded-[2.5rem]">
                    <CardHeader className="px-5 pb-0 pt-5 sm:px-7 sm:pt-7 md:px-8">
                      <CardTitle className="text-[9px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-500/60 sm:text-xs sm:tracking-[0.4em]">
                        Institutional Mapping
                      </CardTitle>
                    </CardHeader>

                    <CardContent
                      className="
                        grid
                        grid-cols-1
                        gap-6
                        p-5
                        sm:grid-cols-2
                        sm:gap-7
                        sm:p-7
                        md:grid-cols-3
                        md:p-8
                      "
                    >
                      {[
                        {
                          label: 'Registration Index',
                          value:
                            profile?.sscRegistration ||
                            'N/A',
                        },
                        {
                          label: 'Subject Cluster',
                          value: profile?.class
                            ? `${profile.class} Phase`
                            : 'Science / Advance',
                        },
                        {
                          label: 'Department',
                          value:
                            profile?.institution ||
                            'N/A',
                        },
                      ].map((stat, index) => (
                        <div
                          key={index}
                          className="min-w-0 space-y-2"
                        >
                          <p className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/40 sm:text-[8px]">
                            {stat.label}
                          </p>

                          <p className="break-words text-xs font-black tracking-tight text-foreground sm:text-sm">
                            {stat.value}
                          </p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* =================================================
                    LOGS
                ================================================= */}

                <TabsContent
                  value="logs"
                  className="mt-0"
                >
                  <div className="overflow-hidden rounded-[1.5rem] border border-border dark:border-border/50 bg-background shadow-xl sm:rounded-[2rem]">
                    <div className="flex items-center justify-between gap-3 border-b border-border dark:border-border/50 bg-muted/50 px-4 py-4 sm:px-7 sm:py-5 md:px-8 md:py-6">
                      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <Terminal
                          size={16}
                          className="shrink-0 text-brand-700 dark:text-brand-500 sm:h-[18px] sm:w-[18px]"
                        />

                        <span className="truncate text-[8px] font-black uppercase tracking-[0.25em] text-foreground sm:text-[10px] sm:tracking-[0.4em]">
                          Neural Archive Stream
                        </span>
                      </div>

                      <Badge
                        variant="outline"
                        className="shrink-0 border-none bg-brand-500/10 px-2 py-1 text-[7px] font-black uppercase tracking-widest text-brand-700 dark:text-brand-500 sm:px-3 sm:text-[8px]"
                      >
                        Live Sync
                      </Badge>
                    </div>

                    <div className="max-h-[600px] overflow-y-auto font-mono">
                      {auditLogs.length > 0 ? (
                        <div className="divide-y divide-white/5">
                          {auditLogs.map((log: any) => (
                            <div
                              key={log._id}
                              className="flex gap-3 p-4 transition-all hover:bg-muted/50 sm:gap-5 sm:p-6"
                            >
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border dark:border-border/50 bg-muted/40 dark:bg-white/[0.03] text-muted-foreground dark:text-muted-foreground/30 transition-colors group-hover:text-brand-500/50 sm:h-10 sm:w-10">
                                <Activity size={14} />
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="break-words text-[9px] font-black uppercase tracking-widest text-foreground sm:text-[10px]">
                                    {log.action?.replace(
                                      /\_/g,
                                      ' ',
                                    )}
                                  </span>

                                  <span className="rounded bg-brand-500/5 px-2 py-0.5 text-[7px] font-black uppercase text-brand-700 dark:text-brand-500/40">
                                    {log.status}
                                  </span>
                                </div>

                                <p className="break-words text-[8px] uppercase text-muted-foreground dark:text-muted-foreground/40 sm:text-[9px]">
                                  Node: {log.resource} •{' '}
                                  {format(
                                    new Date(log.createdAt),
                                    'PPpp',
                                  )}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="px-5 py-16 text-center sm:py-20">
                          <Search
                            size={36}
                            className="mx-auto mb-4 text-muted-foreground dark:text-white/5"
                          />

                          <p className="text-[8px] font-black uppercase tracking-[0.3em] text-muted-foreground dark:text-muted-foreground/20 sm:text-[10px] sm:tracking-[0.4em]">
                            No historical data in neural grid.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>

      {/* ===========================================================
          PASSWORD DIALOG
      =========================================================== */}

      <Dialog
        open={isPasswordModalOpen}
        onOpenChange={setIsPasswordModalOpen}
      >
        <DialogContent
          className="
            w-[calc(100%-1rem)]
            max-w-[425px]
            overflow-hidden
            rounded-[1.5rem]
            border-border dark:border-border/50
            bg-card
            p-0
            sm:rounded-[2rem]
          "
        >
          <DialogHeader className="p-5 pb-3 sm:p-8 sm:pb-4">
            <div className="mb-2 flex items-center gap-3 text-brand-700 dark:text-brand-500">
              <Shield className="h-5 w-5" />

              <span className="text-[9px] font-black uppercase tracking-[0.3em]">
                Security
              </span>
            </div>

            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter sm:text-3xl">
              Change{' '}
              <span className="text-brand-700 dark:text-brand-500">
                Password
              </span>
            </DialogTitle>

            <DialogDescription className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground dark:text-muted-foreground/60 sm:text-[10px]">
              Update your authentication credentials.
            </DialogDescription>
          </DialogHeader>

          <div className="px-5 pb-5 sm:px-8 sm:pb-8">
            <form
              onSubmit={handlePasswordChange}
              className="space-y-5 sm:space-y-6"
            >
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                  Current Password
                </Label>

                <Input
                  type="password"
                  value={passwordData.oldPass}
                  onChange={(e) =>
                    setPasswordData((prev) => ({
                      ...prev,
                      oldPass: e.target.value,
                    }))
                  }
                  className="h-12 rounded-xl border-border dark:border-border/50 bg-muted/50 font-mono sm:h-14 sm:rounded-2xl"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                  New Password
                </Label>

                <Input
                  type="password"
                  value={passwordData.newPass}
                  onChange={(e) =>
                    setPasswordData((prev) => ({
                      ...prev,
                      newPass: e.target.value,
                    }))
                  }
                  className="h-12 rounded-xl border-border dark:border-border/50 bg-muted/50 font-mono sm:h-14 sm:rounded-2xl"
                  placeholder="••••••••"
                  minLength={6}
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={isChangingPassword}
                className="h-12 w-full rounded-xl bg-brand-500 text-[9px] font-black uppercase tracking-[0.25em] text-black shadow-2xl shadow-brand-500/20 sm:h-14 sm:rounded-2xl sm:text-[11px] sm:tracking-[0.3em]"
              >
                {isChangingPassword ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  'Update Protocol'
                )}
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* ===========================================================
          ACADEMIC DIALOG
      =========================================================== */}

      <Dialog
        open={isAcademicModalOpen}
        onOpenChange={setIsAcademicModalOpen}
      >
        <DialogContent
          className="
            max-h-[92vh]
            w-[calc(100%-1rem)]
            max-w-[550px]
            overflow-y-auto
            rounded-[1.5rem]
            border-border dark:border-border/50
            bg-card
            p-0
            sm:rounded-[2rem]
          "
        >
          <DialogHeader className="p-5 pb-3 sm:p-8 sm:pb-4">
            <div className="mb-2 flex items-center gap-3 text-brand-700 dark:text-brand-500">
              <BookOpen className="h-5 w-5" />

              <span className="text-[9px] font-black uppercase tracking-[0.3em]">
                Academic Info
              </span>
            </div>

            <DialogTitle className="text-2xl font-black uppercase italic tracking-tighter sm:text-3xl">
              Update{' '}
              <span className="text-brand-700 dark:text-brand-500">
                Credentials
              </span>
            </DialogTitle>
          </DialogHeader>

          <div className="px-5 pb-5 sm:px-8 sm:pb-8">
            <form
              onSubmit={handleAcademicChange}
              className="space-y-4 sm:space-y-6"
            >
              {/* SSC */}

              <div className="space-y-4 rounded-2xl border border-white/5 bg-muted/40 dark:bg-white/[0.02] p-4 sm:p-5">
                <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-brand-700 dark:text-brand-500">
                  SSC Credentials
                </h4>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      SSC Roll
                    </Label>

                    <Input
                      value={academicData.sscRoll}
                      onChange={(e) =>
                        setAcademicData((prev) => ({
                          ...prev,
                          sscRoll: e.target.value,
                        }))
                      }
                      className="h-11 rounded-xl border-border dark:border-border/50 bg-background font-mono text-xs sm:h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      SSC Registration
                    </Label>

                    <Input
                      value={
                        academicData.sscRegistration
                      }
                      onChange={(e) =>
                        setAcademicData((prev) => ({
                          ...prev,
                          sscRegistration:
                            e.target.value,
                        }))
                      }
                      className="h-11 rounded-xl border-border dark:border-border/50 bg-background font-mono text-xs sm:h-12"
                    />
                  </div>
                </div>
              </div>

              {/* HSC */}

              <div className="space-y-4 rounded-2xl border border-white/5 bg-muted/40 dark:bg-white/[0.02] p-4 sm:p-5">
                <h4 className="text-[9px] font-black uppercase tracking-[0.3em] text-blue-700 dark:text-blue-500">
                  HSC Credentials
                </h4>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      HSC Roll
                    </Label>

                    <Input
                      value={academicData.hscRoll}
                      onChange={(e) =>
                        setAcademicData((prev) => ({
                          ...prev,
                          hscRoll: e.target.value,
                        }))
                      }
                      className="h-11 rounded-xl border-border dark:border-border/50 bg-background font-mono text-xs sm:h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      HSC Registration
                    </Label>

                    <Input
                      value={
                        academicData.hscRegistration
                      }
                      onChange={(e) =>
                        setAcademicData((prev) => ({
                          ...prev,
                          hscRegistration:
                            e.target.value,
                        }))
                      }
                      className="h-11 rounded-xl border-border dark:border-border/50 bg-background font-mono text-xs sm:h-12"
                    />
                  </div>
                </div>
              </div>

              {/* Board / Class */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                    Education Board
                  </Label>

                  <Input
                    value={academicData.board}
                    onChange={(e) =>
                      setAcademicData((prev) => ({
                        ...prev,
                        board: e.target.value,
                      }))
                    }
                    placeholder="E.g. Dhaka"
                    className="h-11 rounded-xl border-border dark:border-border/50 bg-muted/30 text-xs sm:h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                    Class / Phase
                  </Label>

                  <Input
                    value={academicData.class}
                    onChange={(e) =>
                      setAcademicData((prev) => ({
                        ...prev,
                        class: e.target.value,
                      }))
                    }
                    placeholder="E.g. HSC 2025"
                    className="h-11 rounded-xl border-border dark:border-border/50 bg-muted/30 text-xs sm:h-12"
                  />
                </div>
              </div>

              {/* Institution */}

              <div className="space-y-2">
                <Label className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Institution / College Name
                </Label>

                <Input
                  value={academicData.institution}
                  onChange={(e) =>
                    setAcademicData((prev) => ({
                      ...prev,
                      institution:
                        e.target.value,
                    }))
                  }
                  className="h-11 rounded-xl border-border dark:border-border/50 bg-muted/30 text-xs sm:h-12"
                />
              </div>

              <Button
                type="submit"
                disabled={isUpdatingAcademic}
                className="mt-2 h-12 w-full rounded-xl bg-brand-500 text-[9px] font-black uppercase tracking-[0.25em] text-black transition-all hover:bg-brand-600 sm:h-14 sm:rounded-2xl sm:text-[11px] sm:tracking-[0.3em]"
              >
                {isUpdatingAcademic ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  'Save Credentials'
                )}
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
