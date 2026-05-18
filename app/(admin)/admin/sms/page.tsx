'use client';

import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SmsService, SmsLog, SmsStats } from '@/services/sms-service';
import { BatchService } from '@/services/batch-service';
import { useToast } from '@/hooks/use-toast';

// Styling UI Elements
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

// Icons
import {
  MessageSquare,
  Send,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Server,
  Wifi,
  User,
  Smartphone,
  TrendingUp,
  Loader2,
  Trash2,
  ExternalLink,
  Activity,
} from 'lucide-react';

export default function SmsOutboxPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Active Ledger state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [logsLimit] = useState(15);

  // Manual Broadcaster Form state
  const [message, setMessage] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [rawNumbers, setRawNumbers] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isRegisteringWebhook, setIsRegisteringWebhook] = useState(false);

  const handleRegisterWebhook = async () => {
    setIsRegisteringWebhook(true);
    try {
      const data = await SmsService.registerWebhook();
      if (data.success) {
        toast({
          title: 'Webhook Registered ✅',
          description: 'SMS Gate server successfully configured to send delivery reports to this application!',
        });
        refetchStats();
      } else {
        toast({
          title: 'Registration Failed',
          description: data.error || 'Gateway returned an error.',
          variant: 'destructive',
        });
      }
    } catch (e) {
      toast({
        title: 'Network Error',
        description: 'Failed to contact backend to register the webhook.',
        variant: 'destructive',
      });
    } finally {
      setIsRegisteringWebhook(false);
    }
  };

  // --- Real-time Socket.io updates for Logs ---
  const [localLogs, setLocalLogs] = useState<SmsLog[]>([]);
  const [localStats, setLocalStats] = useState<SmsStats | null>(null);

  // Queries
  const { data: logsData, isLoading: isLogsLoading, refetch: refetchLogs } = useQuery({
    queryKey: ['sms-logs', page, search, statusFilter],
    queryFn: () => SmsService.getLogs(page, logsLimit, search, statusFilter),
    refetchInterval: 15000, // Fallback query sync
  });

  const { data: statsData, refetch: refetchStats } = useQuery({
    queryKey: ['sms-stats'],
    queryFn: SmsService.getStats,
    refetchInterval: 15000,
  });

  const { data: batches = [] } = useQuery({
    queryKey: ['batches-list-sms'],
    queryFn: () => BatchService.getAll(),
  });

  // Sync state with React Query responses
  useEffect(() => {
    if (logsData?.data) {
      setLocalLogs(logsData.data);
    }
  }, [logsData]);

  useEffect(() => {
    if (statsData) {
      setLocalStats(statsData);
    }
  }, [statsData]);

  // Real-time socket listener
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const nsSocket = io(`${socketUrl}/notifications`, {
      auth: { token },
      transports: ['websocket'],
    });

    nsSocket.on('connect', () => {
      console.log('⚡ SMS Outbox Live Socket Connected');
    });

    nsSocket.on('sms-log-updated', (updatedLog: SmsLog) => {
      // 1. Update the state item immediately
      setLocalLogs((prev) => {
        const index = prev.findIndex((log) => log._id === updatedLog._id);
        if (index > -1) {
          const next = [...prev];
          next[index] = updatedLog;
          return next;
        } else {
          return [updatedLog, ...prev];
        }
      });
      // 2. Request a fresh stats update
      refetchStats();
    });

    return () => {
      nsSocket.disconnect();
    };
  }, [refetchStats]);

  // --- Handlers ---
  const handleResend = async (id: string) => {
    try {
      toast({
        title: 'Retransmission Dispatching',
        description: 'Re-queuing SMS to Android gateway...',
      });
      const data = await SmsService.resend(id);
      if (data.success) {
        toast({
          title: 'SMS Sent Successfully',
          description: 'Gateway successfully dispatched retry.',
        });
      } else {
        toast({
          title: 'Retransmission Failed',
          description: 'Gateway returned an error.',
          variant: 'destructive',
        });
      }
    } catch (e) {
      toast({
        title: 'Resend Interrupted',
        description: 'Failed to contact dispatcher backend.',
        variant: 'destructive',
      });
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast({
        title: 'Validation Failed',
        description: 'Please input an SMS message body.',
        variant: 'destructive',
      });
      return;
    }

    if (!selectedBatchId && !rawNumbers.trim()) {
      toast({
        title: 'Validation Failed',
        description: 'Please select a batch or input custom contact numbers.',
        variant: 'destructive',
      });
      return;
    }

    setIsSending(true);
    try {
      const response = await SmsService.sendBulk({
        message,
        batchId: selectedBatchId || undefined,
        rawNumbers: rawNumbers || undefined,
      });

      if (response.success) {
        toast({
          title: 'Broadcast Dispatched',
          description: `Successfully enqueued message for ${response.recipientCount} contact(s).`,
        });
        setMessage('');
        setSelectedBatchId('');
        setRawNumbers('');
        refetchLogs();
        refetchStats();
      } else {
        toast({
          title: 'Broadcast Refused',
          description: 'Server failed to process dispatch.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Broadcast Error',
        description: 'Server error encountered during broadcast.',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  // SMS character length segments helper
  const smsSegments = Math.ceil(message.length / 160) || 0;

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner Branding */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white flex items-center gap-3">
            <span className="h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center">
              <MessageSquare className="text-black h-5 w-5" />
            </span>
            SMS Outbox & Diagnostics
          </h1>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Real-time delivery tracking, manual retransmissions, and custom bulk broadcasters
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => {
              refetchLogs();
              refetchStats();
            }}
            variant="outline"
            className="border-white/5 bg-white/[0.02] hover:bg-white/[0.05] rounded-xl font-bold uppercase tracking-widest text-[10px]"
          >
            <RefreshCw className="h-4.5 w-4.5 mr-2 animate-spin" />
            Force Re-Sync
          </Button>
        </div>
      </div>

      {/* Dynamic Statistics Display Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white/[0.01] border-white/5 backdrop-blur-md rounded-2xl overflow-hidden relative group hover:border-emerald-500/20 transition-all duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500/0 via-emerald-500/30 to-emerald-500/0" />
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Successful Delivery</span>
              <span className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="text-emerald-500 h-4.5 w-4.5" />
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black">{localStats?.sent ?? 0}</span>
              <span className="text-[10px] font-bold text-muted-foreground/50">SMS</span>
            </div>
            <p className="text-[10px] font-bold text-emerald-500 mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              {localStats?.successRate ?? 100}% delivery success rate
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/[0.01] border-white/5 backdrop-blur-md rounded-2xl overflow-hidden relative group hover:border-red-500/20 transition-all duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-red-500/0 via-red-500/30 to-red-500/0" />
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Failed Dispatches</span>
              <span className="h-8 w-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                <AlertCircle className="text-red-500 h-4.5 w-4.5" />
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black">{localStats?.failed ?? 0}</span>
              <span className="text-[10px] font-bold text-muted-foreground/50">SMS</span>
            </div>
            <p className="text-[10px] font-bold text-red-400 mt-2">
              Manual retransmissions available below
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/[0.01] border-white/5 backdrop-blur-md rounded-2xl overflow-hidden relative group hover:border-amber-500/20 transition-all duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-amber-500/0 via-amber-500/30 to-amber-500/0" />
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Today's Traffic</span>
              <span className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Clock className="text-amber-500 h-4.5 w-4.5" />
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black">{localStats?.todayCount ?? 0}</span>
              <span className="text-[10px] font-bold text-muted-foreground/50">SMS</span>
            </div>
            <p className="text-[10px] font-bold text-muted-foreground/50 mt-2">
              Total sent since 12:00 AM today
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/[0.01] border-white/5 backdrop-blur-md rounded-2xl overflow-hidden relative group hover:border-blue-500/20 transition-all duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500/0 via-blue-500/30 to-blue-500/0" />
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Gateway Status</span>
              <span className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Wifi className="text-blue-500 h-4.5 w-4.5" />
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Badge className={localStats?.gatewayConfigured ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 py-1" : "bg-red-500/10 text-red-400 border-red-500/20 py-1"}>
                {localStats?.gatewayConfigured ? 'Android SIM Online' : 'Simulation Only'}
              </Badge>
            </div>
            <p className="text-[9px] font-bold text-muted-foreground/60 mt-3 truncate">
              URL: {localStats?.gatewayUrl || 'https://api.sms-gate.app'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Workspace Worksheets */}
      <Tabs defaultValue="ledger" className="w-full">
        <TabsList className="bg-white/[0.02] border border-white/5 p-1 rounded-xl gap-2">
          <TabsTrigger value="ledger" className="rounded-lg px-6 py-2 uppercase tracking-widest font-black text-[10px]">
            📋 Outbox Ledger
          </TabsTrigger>
          <TabsTrigger value="broadcaster" className="rounded-lg px-6 py-2 uppercase tracking-widest font-black text-[10px]">
            📣 Custom Broadcaster
          </TabsTrigger>
          <TabsTrigger value="diagnostics" className="rounded-lg px-6 py-2 uppercase tracking-widest font-black text-[10px]">
            ⚙️ Gateway Diagnostics
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Ledger outbox */}
        <TabsContent value="ledger" className="space-y-6 mt-6">
          <Card className="bg-white/[0.01] border-white/5 backdrop-blur-md rounded-2xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-black uppercase tracking-wider text-white">Outbox Ledger</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                    Live delivery report. Updated in real-time via Socket.io broadcasts.
                  </CardDescription>
                </div>

                {/* Filter and Search controls */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Input
                      placeholder="Search phone or name..."
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      className="pl-10 pr-4 bg-white/[0.02] border-white/5 rounded-xl text-xs placeholder:text-muted-foreground/30 focus:border-emerald-500/30"
                    />
                  </div>
                  <Select
                    value={statusFilter}
                    onValueChange={(val) => {
                      setStatusFilter(val === 'ALL' ? '' : val);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[170px] bg-white/[0.02] border-white/5 rounded-xl text-xs">
                      <SelectValue placeholder="Filter Status" />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-900 border-white/5 rounded-xl">
                      <SelectItem value="ALL" className="text-xs">All Statuses</SelectItem>
                      <SelectItem value="SENT" className="text-xs text-blue-400">Sent to Gateway</SelectItem>
                      <SelectItem value="DELIVERED" className="text-xs text-emerald-400">Delivered to Recipient</SelectItem>
                      <SelectItem value="PENDING" className="text-xs text-amber-400">Pending</SelectItem>
                      <SelectItem value="FAILED" className="text-xs text-red-400">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="border-b border-white/5">
                    <TableRow className="hover:bg-transparent border-white/5">
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 pl-6">Recipient</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Phone</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Message Body</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Status</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Tries</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Timestamp</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 text-right pr-6">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLogsLoading && localLogs.length === 0 ? (
                      <TableRow className="border-white/5 hover:bg-transparent">
                        <TableCell colSpan={7} className="h-32 text-center text-muted-foreground/50">
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Querying Outbox...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : localLogs.length === 0 ? (
                      <TableRow className="border-white/5 hover:bg-transparent">
                        <TableCell colSpan={7} className="h-32 text-center text-muted-foreground/30 text-xs pl-6">
                          No matching logs found in delivery database.
                        </TableCell>
                      </TableRow>
                    ) : (
                      localLogs.map((log) => (
                        <TableRow key={log._id} className="border-white/5 hover:bg-white/[0.01]">
                          {/* Recipient Details */}
                          <TableCell className="pl-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className="h-7 w-7 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                                <User className="h-3.5 w-3.5" />
                              </span>
                              <div>
                                <h4 className="text-xs font-black text-white">{log.recipientName || 'Dynamic Alert'}</h4>
                                <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/40">{log.recipientRole || 'System Event'}</p>
                              </div>
                            </div>
                          </TableCell>

                          {/* Phone */}
                          <TableCell className="text-xs font-mono font-bold text-muted-foreground">{log.phone}</TableCell>

                          {/* Message Body */}
                          <TableCell className="max-w-[320px] text-xs font-semibold text-muted-foreground/80 truncate">
                            {log.message}
                          </TableCell>

                          {/* Status */}
                          <TableCell>
                            {log.status === 'SENT' && (
                              <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest">
                                Sent to Gateway
                              </Badge>
                            )}
                            {log.status === 'DELIVERED' && (
                              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest">
                                Delivered ✅
                              </Badge>
                            )}
                            {log.status === 'PENDING' && (
                              <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest">
                                Pending
                              </Badge>
                            )}
                            {log.status === 'FAILED' && (
                              <div className="flex flex-col gap-1">
                                <Badge className="bg-red-500/10 text-red-400 border-red-500/20 rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest w-fit">
                                  Failed
                                </Badge>
                                {log.error && (
                                  <p className="text-[8px] font-semibold text-red-400/70 max-w-[150px] truncate">{log.error}</p>
                                )}
                              </div>
                            )}
                          </TableCell>

                          {/* Attempts count */}
                          <TableCell className="text-xs font-mono font-bold text-muted-foreground">{log.attempts ?? 1}</TableCell>

                          {/* Time */}
                          <TableCell className="text-xs font-semibold text-muted-foreground/50">
                            {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            <span className="block text-[8px] opacity-60 mt-0.5">
                              {new Date(log.createdAt).toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}
                            </span>
                          </TableCell>

                          {/* Actions */}
                          <TableCell className="text-right pr-6">
                            {log.status === 'FAILED' ? (
                              <Button
                                onClick={() => handleResend(log._id)}
                                variant="outline"
                                size="sm"
                                className="border-red-500/20 hover:border-red-500 bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded-lg uppercase tracking-widest font-black text-[9px]"
                              >
                                <RefreshCw className="h-3 w-3 mr-1.5" />
                                Retry
                              </Button>
                            ) : (
                              <Button
                                disabled
                                variant="ghost"
                                size="sm"
                                className="opacity-20 text-[9px] uppercase tracking-widest font-black"
                              >
                                Locked
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination Controls */}
              {logsData && logsData.totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-white/5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                    Page {page} of {logsData.totalPages} ({logsData.total} logs)
                  </span>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      variant="outline"
                      className="border-white/5 bg-white/[0.02] hover:bg-white/[0.05] rounded-lg text-xs"
                    >
                      Previous
                    </Button>
                    <Button
                      onClick={() => setPage((p) => Math.min(p + 1, logsData.totalPages))}
                      disabled={page === logsData.totalPages}
                      variant="outline"
                      className="border-white/5 bg-white/[0.02] hover:bg-white/[0.05] rounded-lg text-xs"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Custom Broadcaster */}
        <TabsContent value="broadcaster" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Broadcaster form */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-white/[0.01] border-white/5 backdrop-blur-md rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-lg font-black uppercase tracking-wider text-white">Broadcaster Command Center</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                    Send custom administrative text announcements.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleBroadcast} className="space-y-6">
                    {/* Target Selector */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Option 1: Target Specific Academic Batch</label>
                      <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
                        <SelectTrigger className="bg-white/[0.02] border-white/5 rounded-xl text-xs py-5">
                          <SelectValue placeholder="Choose batch to target students & guardians..." />
                        </SelectTrigger>
                        <SelectContent className="bg-neutral-900 border-white/5 rounded-xl">
                          {batches.map((batch: any) => (
                            <SelectItem key={batch._id} value={batch._id} className="text-xs">
                              {batch.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-wider">
                        Sends a copy to BOTH the student phone number and guardian phone number.
                      </p>
                    </div>

                    {/* Option 2: Comma separated custom contacts */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Option 2: Input Custom Contacts (Comma-Separated)</label>
                      <Input
                        placeholder="e.g. 01712345678, 01812345678"
                        value={rawNumbers}
                        onChange={(e) => setRawNumbers(e.target.value)}
                        className="bg-white/[0.02] border-white/5 rounded-xl text-xs py-5"
                      />
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-wider">
                        Use this to test specific contact numbers or send alerts outside academic batches.
                      </p>
                    </div>

                    {/* Message input */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">SMS Notification Body</label>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${message.length > 160 ? 'text-amber-500' : 'text-muted-foreground/60'}`}>
                          {message.length} chars / {smsSegments} segment(s)
                        </span>
                      </div>
                      <Textarea
                        placeholder="Write announcement text here..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={5}
                        className="bg-white/[0.02] border-white/5 rounded-xl text-xs focus:border-emerald-500/30"
                      />
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-wider">
                        Standard Bangla/Unicode characters will consume character allocations differently than Latin characters.
                      </p>
                    </div>

                    {/* Action button */}
                    <Button
                      type="submit"
                      disabled={isSending}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl font-bold py-6 uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-500/10"
                    >
                      {isSending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Enqueuing Broadcast...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send SMS Broadcast
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Quick tips panel */}
            <div className="space-y-6">
              <Card className="bg-white/[0.01] border-white/5 backdrop-blur-md rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-emerald-500/30" />
                <CardHeader>
                  <CardTitle className="text-sm font-black uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                    <Smartphone className="h-4.5 w-4.5" />
                    SIM Carrier Best Practices
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-xs font-semibold text-muted-foreground/80 leading-relaxed">
                  <p>
                    Since your system routes notifications using a regular physical SIM card, telecom operators have strict daily rate limits.
                  </p>
                  <ul className="list-disc pl-4 space-y-2 text-[11px]">
                    <li>Avoid sending the exact same bulk text messages to more than 200 numbers in rapid succession to bypass spam blockers.</li>
                    <li>Always verify that your spare phone is turned on, fully charged, and has a functional internet/Wi-Fi connection.</li>
                    <li>Ensure that your physical SIM has active prepaid balance before attempting large result dispatches.</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Diagnostics */}
        <TabsContent value="diagnostics" className="mt-6">
          <Card className="bg-white/[0.01] border-white/5 backdrop-blur-md rounded-2xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-black uppercase tracking-wider text-white">Gateway Setup & Diagnostics</CardTitle>
              <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                Connection monitoring and primary API credentials overview.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Connection details */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <Server className="h-4 w-4 text-emerald-400" />
                    Infrastructure Mapping
                  </h3>
                  <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl space-y-3 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground/50">Primary Provider:</span>
                      <span className="text-white font-bold">SMS Gate for Android</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground/50">Sync Service URL:</span>
                      <span className="text-white font-bold truncate max-w-[200px]">{localStats?.gatewayUrl || 'https://api.sms-gate.app'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground/50">Cloud Sync Status:</span>
                      <span className={localStats?.gatewayConfigured ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                        {localStats?.gatewayConfigured ? 'CONNECTED' : 'STANDBY'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Setup documentation */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-emerald-400" />
                    Modulation Protocol
                  </h3>
                  <p className="text-xs font-semibold text-muted-foreground/80 leading-relaxed">
                    To modify the credentials of the physical Android SMS Gateway or switch to standard paid corporate SMS networks (e.g. BulkSMSBD), simply update your system’s `.env` configuration file.
                  </p>
                  <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl font-mono text-[10px] text-emerald-500/80 space-y-1">
                    <p>SMSGATE_USERNAME=your_username</p>
                    <p>SMSGATE_PASSWORD=your_password</p>
                    <p>SMSGATE_DEVICE_ID=specific_device_id</p>
                  </div>
                </div>
              </div>

              {/* Real-time Delivery Reports (Webhook Setup) */}
              <div className="border-t border-white/5 pt-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  Real-time Delivery Reports (Webhook Setup)
                </h3>
                <div className="bg-white/[0.01] border border-white/5 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <p className="text-xs font-bold text-white uppercase tracking-wider">
                      Auto-Configure Phone status tracking
                    </p>
                    <p className="text-xs text-muted-foreground/80 leading-relaxed">
                      Instead of typing URLs by hand in your phone, click register below to automatically link your SMS Gateway account with this server. When your phone goes online and sends a text, it will instantly report <span className="text-emerald-400 font-bold">Delivered ✅</span> back to your Outbox.
                    </p>
                  </div>
                  <Button
                    onClick={handleRegisterWebhook}
                    disabled={isRegisteringWebhook || !localStats?.gatewayConfigured}
                    className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 border border-emerald-500/20 rounded-xl px-6 py-5 font-black uppercase tracking-widest text-[10px] w-full md:w-auto h-fit shrink-0 gap-2 transition-all duration-300"
                  >
                    {isRegisteringWebhook ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Configuring...
                      </>
                    ) : (
                      <>
                        <Activity className="h-3.5 w-3.5" />
                        Register Webhook Automatically
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
