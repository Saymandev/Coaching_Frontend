'use client';

import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SmsService, SmsLog, SmsStats } from '@/services/sms-service';
import { BatchService } from '@/services/batch-service';
import { StudentService } from '@/services/student-service';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';

// Styling UI Elements
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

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
  Users,
  Settings,
  Eye,
  EyeOff,
  Globe,
  Key,
} from 'lucide-react';

export default function SmsOutboxPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Active Ledger state
  const [search, setSearch] = useState('');
  const [rollFilter, setRollFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [logsLimit] = useState(15);

  // Manual Broadcaster Form state
  const [message, setMessage] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [recipientAudience, setRecipientAudience] = useState<'student' | 'guardian' | 'both'>('both');
  const [rawNumbers, setRawNumbers] = useState('');
  const [isSending, setIsSending] = useState(false);
  const sendingRef = useRef(false);
  const [partialCampaign, setPartialCampaign] = useState<{ campaignId: string; queuedCount: number; failedCount: number } | null>(null);
  const [isRegisteringWebhook, setIsRegisteringWebhook] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Dynamic Credentials State
  const [smsProvider, setSmsProvider] = useState('bulksmsbd');
  const [mimUsername, setMimUsername] = useState('');
  const [mimApiKey, setMimApiKey] = useState('');
  const [mimSenderId, setMimSenderId] = useState('');
  const [mimType, setMimType] = useState('T');
  const [smsGateUsername, setSmsGateUsername] = useState('');
  const [smsGatePassword, setSmsGatePassword] = useState('');
  const [smsGateDeviceId, setSmsGateDeviceId] = useState('');
  const [bulkSmsBdApiKey, setBulkSmsBdApiKey] = useState('');
  const [bulkSmsBdSenderId, setBulkSmsBdSenderId] = useState('');
  const [isSavingCredentials, setIsSavingCredentials] = useState(false);

  // Target batch/all recipients
  interface BroadcasterRecipient {
    id: string; // studentId + role
    studentId: string;
    name: string;
    roll: string;
    phone: string;
    role: 'Student' | 'Guardian';
  }

  const [recipients, setRecipients] = useState<BroadcasterRecipient[]>([]);
  const [isTargetingAll, setIsTargetingAll] = useState(false);
  const [isFetchingStudents, setIsFetchingStudents] = useState(false);
  const [isRecipientsModalOpen, setIsRecipientsModalOpen] = useState(false);

  // Fetch SMS credentials
  const { data: settingsResponse } = useQuery({
    queryKey: ['sms-settings'],
    queryFn: () => api.get('/settings')
  });

  useEffect(() => {
    if (settingsResponse?.data) {
      const data = settingsResponse.data;
      const read = (key: string, fallback = '') => String(data.find((s: any) => s.key === key)?.value ?? fallback);
      setSmsProvider(read('SMS_PROVIDER', 'bulksmsbd'));
      setMimUsername(read('MIMSMS_USERNAME'));
      setMimApiKey(read('MIMSMS_API_KEY'));
      setMimSenderId(read('MIMSMS_SENDER_ID'));
      setMimType(read('MIMSMS_TRANSACTION_TYPE', 'T'));
      const userSetting = data.find((s: any) => s.key === 'SMSGATE_USERNAME');
      const passSetting = data.find((s: any) => s.key === 'SMSGATE_PASSWORD');
      const deviceSetting = data.find((s: any) => s.key === 'SMSGATE_DEVICE_ID');
      const apiKeySetting = data.find((s: any) => s.key === 'BULKSMSBD_API_KEY');
      const senderIdSetting = data.find((s: any) => s.key === 'BULKSMSBD_SENDER_ID');

      if (userSetting?.value) setSmsGateUsername(userSetting.value);
      if (passSetting?.value) setSmsGatePassword(passSetting.value);
      if (deviceSetting?.value) setSmsGateDeviceId(deviceSetting.value);
      if (apiKeySetting?.value) setBulkSmsBdApiKey(apiKeySetting.value);
      if (senderIdSetting?.value) setBulkSmsBdSenderId(senderIdSetting.value);
    }
  }, [settingsResponse]);

  const handleSaveCredentials = async () => {
    setIsSavingCredentials(true);
    try {
      await api.post('/settings/update-bulk', {
        SMS_PROVIDER: smsProvider,
        MIMSMS_USERNAME: mimUsername,
        MIMSMS_API_KEY: mimApiKey,
        MIMSMS_SENDER_ID: mimSenderId,
        MIMSMS_TRANSACTION_TYPE: mimType,
        SMSGATE_USERNAME: smsGateUsername,
        SMSGATE_PASSWORD: smsGatePassword,
        SMSGATE_DEVICE_ID: smsGateDeviceId,
        BULKSMSBD_API_KEY: bulkSmsBdApiKey,
        BULKSMSBD_SENDER_ID: bulkSmsBdSenderId,
      });
      toast({
        title: 'Credentials Saved ✅',
        description: 'SMS Gateway configurations have been updated successfully!',
      });
      refetchStats();
      refetchBalance();
    } catch (err: any) {
      toast({
        title: 'Failed to Save',
        description: err.response?.data?.message || 'Error occurred while saving credentials.',
        variant: 'destructive',
      });
    } finally {
      setIsSavingCredentials(false);
    }
  };

  const loadAllSmsStudents = async (batchId?: string) => {
    const rows: any[] = [];
    const pageSize = 1000;
    for (let page = 1; ; page++) {
      const response = await StudentService.getAll({ batchId, page, limit: pageSize });
      rows.push(...response.data);
      if (rows.length >= response.total || response.data.length === 0) {
        if (rows.length < response.total) throw new Error('Incomplete recipient list');
        return { data: rows };
      }
      if (page >= 500) throw new Error('Recipient list too large; select a batch instead');
    }
  };
  const handleBatchSelect = async (batchId: string, audience = recipientAudience) => {
    setSelectedBatchId(batchId);
    setIsTargetingAll(false);
    if (!batchId) {
      setRecipients([]);
      setRawNumbers('');
      return;
    }
    const targetBatch = batches.find((b: any) => b._id === batchId);
    const isStudentEnabled = audience !== 'guardian' && targetBatch?.isStudentSmsEnabled !== false;
    const isGuardianEnabled = audience !== 'student' && targetBatch?.isGuardianSmsEnabled !== false;

    setIsFetchingStudents(true);
    try {
      const data = await loadAllSmsStudents(batchId);
      const list: BroadcasterRecipient[] = [];
      data.data.forEach((student: any) => {
        const studentName = student.user?.fullName || 'Student';
        const roll = student.omrRoll || 'N/A';
        if (isStudentEnabled && student.user?.phoneNumber) {
          list.push({
            id: `${student._id}-student`,
            studentId: student._id,
            name: studentName,
            roll,
            phone: student.user.phoneNumber,
            role: `Student (Roll: ${roll})` as any,
          });
        }
        // Avoid sending to guardian if phone is same and both are enabled, or just add both if we want explicit targets
        if (isGuardianEnabled && student.guardianPhone) {
          // Add to queue if different or student is not enabled
          if (!isStudentEnabled || student.guardianPhone !== student.user?.phoneNumber) {
            list.push({
              id: `${student._id}-guardian`,
              studentId: student._id,
              name: `${studentName}'s Guardian`,
              roll,
              phone: student.guardianPhone,
              role: `Guardian (Roll: ${roll})` as any,
            });
          }
        }
      });
      setRecipients(list);
      setRawNumbers(list.map((r) => r.phone).join(', '));
      toast({
        title: 'Batch Recipients Loaded',
        description: `Loaded ${list.length} student/guardian numbers from targeted batch.`,
      });
    } catch (err) {
      setRecipients([]); setRawNumbers('');
      toast({
        title: 'Failed to Load Batch',
        description: 'Failed to retrieve student numbers for this batch.',
        variant: 'destructive',
      });
    } finally {
      setIsFetchingStudents(false);
    }
  };

  const handleTargetAllStudents = async (audience = recipientAudience) => {
    setSelectedBatchId('');
    setIsTargetingAll(true);
    setIsFetchingStudents(true);
    try {
      const data = await loadAllSmsStudents();
      const list: BroadcasterRecipient[] = [];
      data.data.forEach((student: any) => {
        const studentName = student.user?.fullName || 'Student';
        const roll = student.omrRoll || 'N/A';
        if (audience !== 'guardian' && student.user?.phoneNumber) {
          list.push({
            id: `${student._id}-student`,
            studentId: student._id,
            name: studentName,
            roll,
            phone: student.user.phoneNumber,
            role: `Student (Roll: ${roll})` as any,
          });
        }
        if (audience !== 'student' && student.guardianPhone && (audience === 'guardian' || student.guardianPhone !== student.user?.phoneNumber)) {
          list.push({
            id: `${student._id}-guardian`,
            studentId: student._id,
            name: `${studentName}'s Guardian`,
            roll,
            phone: student.guardianPhone,
            role: `Guardian (Roll: ${roll})` as any,
          });
        }
      });
      setRecipients(list);
      setRawNumbers(list.map((r) => r.phone).join(', '));
      toast({
        title: 'All System Recipients Loaded',
        description: `Loaded ${list.length} student/guardian numbers. Restrictions will be checked before sending.`,
      });
    } catch (err) {
      toast({
        title: 'Failed to Load Students',
        description: 'Could not fetch all students in the system.',
        variant: 'destructive',
      });
      setIsTargetingAll(false);
      setRecipients([]); setRawNumbers('');
    } finally {
      setIsFetchingStudents(false);
    }
  };

  const handleRemoveRecipient = (id: string) => {
    const updated = recipients.filter((r) => r.id !== id);
    setRecipients(updated);
    setRawNumbers(updated.map((r) => r.phone).join(', '));
  };

  const handleRegisterWebhook = async () => {
    setIsRegisteringWebhook(true);
    try {
      const data = await SmsService.registerWebhook(window.location.origin);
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

  const handleForceSync = async () => {
    setIsSyncing(true);
    try {
      const data = await SmsService.syncStatus();
      toast({
        title: 'Status updated',
        description: `Successfully checked gateway status and updated ${data.syncedCount} message log(s).`,
      });
      refetchLogs();
      refetchStats();
    } catch (e) {
      toast({
        title: 'Sync Error',
        description: 'Failed to contact backend to pull delivery reports.',
        variant: 'destructive',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // --- Real-time Socket.io updates for Logs ---
  const [localLogs, setLocalLogs] = useState<SmsLog[]>([]);
  const [localStats, setLocalStats] = useState<SmsStats | null>(null);

  // Queries
  const { data: logsData, isLoading: isLogsLoading, refetch: refetchLogs } = useQuery({
    queryKey: ['sms-logs', page, search, statusFilter, rollFilter],
    queryFn: () => SmsService.getLogs(page, logsLimit, search, statusFilter, rollFilter),
    refetchInterval: 15000, // Fallback query sync
  });

  const { data: statsData, refetch: refetchStats } = useQuery({
    queryKey: ['sms-stats'],
    queryFn: SmsService.getStats,
    refetchInterval: 15000,
  });

  const { data: balanceData, refetch: refetchBalance } = useQuery({
    queryKey: ['sms-balance'],
    queryFn: SmsService.getBalance,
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
     
    });

    nsSocket.on('sms-log-updated', (updatedLog: SmsLog) => {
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
        title: 'Retrying SMS',
        description: 'Submitting through the selected SMS provider...',
      });
      const data = await SmsService.resend(id);
      if (data.success) {
        toast({
          title: 'SMS retry queued',
          description: 'The worker will submit the retry. Check Outbox for provider acceptance and delivery.',
        });
      } else {
        toast({
          title: 'Could not resend SMS',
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
    if (sendingRef.current || partialCampaign || isFetchingStudents) return;
    if (!message.trim()) {
      toast({
        title: 'Validation Failed',
        description: 'Please input an SMS message body.',
        variant: 'destructive',
      });
      return;
    }

    if (recipients.length === 0 && !rawNumbers.trim()) {
      toast({
        title: 'Validation Failed',
        description: 'Please select a batch, target all system students, or input custom contact numbers.',
        variant: 'destructive',
      });
      return;
    }

    let requestKey = '';
    sendingRef.current = true;
    setIsSending(true);
    try {
      const payload: any = { message, audience: recipientAudience };
      if (recipients.length > 0) {
        payload.recipients = recipients.map((r) => ({
          phone: r.phone,
          name: r.name,
          role: r.role,
        }));
      } else {
        if (selectedBatchId) payload.batchId = selectedBatchId;
        if (rawNumbers) payload.rawNumbers = rawNumbers;
      }

      // Keep the same action key when a transport response is lost, even
      // across a page refresh. Editing the payload creates a new action.
      const fingerprint = JSON.stringify(payload);
      let saved: { fingerprint: string; key: string } | null = null;
      try { saved = JSON.parse(sessionStorage.getItem('sms-broadcast-action') || 'null'); } catch {}
      if (saved?.fingerprint !== fingerprint) {
        const preview = await SmsService.previewBulk(payload);
        if (!window.confirm(`SMS recipients (unique valid numbers)
Total: ${preview.recipientCount}
Restricted — skipped: ${preview.restrictedCount}
Eligible to queue: ${preview.eligibleCount}

Current restrictions are checked again during dispatch. Continue?`)) return;
      }
      const actionKey = saved?.fingerprint === fingerprint ? saved.key : crypto.randomUUID();
      requestKey = actionKey;
      sessionStorage.setItem('sms-broadcast-action', JSON.stringify({ fingerprint, key: actionKey }));
      const response = await SmsService.sendBulk({ ...payload, actionKey });

      if (response.success) {
        toast({
          title: 'Broadcast Dispatched',
          description: `${response.queuedCount} contact(s) confirmed in queue. ${response.restrictedCount ?? response.skippedCount ?? 0} restricted contact(s) skipped. Delivery will be tracked separately.`,
        });
        setMessage('');
        setSelectedBatchId('');
        setIsTargetingAll(false);
        setRecipients([]);
        setRawNumbers('');
        sessionStorage.removeItem('sms-broadcast-action');
        refetchLogs();
        refetchStats();
      } else {
        toast({
          title: 'Broadcast partially queued',
          description: `${response.queuedCount} queued; ${response.skippedCount ?? 0} restricted skipped; ${response.failedCount} could not be confirmed. Retry only the remaining recipients below.`,
          variant: 'destructive',
        });
        if (response.campaignId) setPartialCampaign({ campaignId: response.campaignId, queuedCount: response.queuedCount, failedCount: response.failedCount });
      }
    } catch (error: any) {
      if (requestKey) {
        try {
          const receipt = await SmsService.broadcastReceipt(requestKey);
          if (!receipt.success) setPartialCampaign(receipt);
          else {
            sessionStorage.removeItem('sms-broadcast-action');
            setMessage(''); setRecipients([]); setRawNumbers(''); setSelectedBatchId('');
            toast({ title: 'Broadcast acknowledgement recovered', description: `${receipt.queuedCount} queued; ${receipt.skippedCount ?? 0} restricted skipped.` });
            return;
          }
        } catch {}
      }
      toast({
        title: 'Broadcast Error',
        description: error.response?.data?.message || 'Response unavailable. Submit the unchanged request again to recover its acknowledgement; do not create a new broadcast.',
        variant: 'destructive',
      });
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  };

  const retryPartialBroadcast = async () => {
    if (!partialCampaign || sendingRef.current) return;
    sendingRef.current = true;
    setIsSending(true);
    try {
      const response = await SmsService.retryBroadcast(partialCampaign.campaignId);
      if (response.success) {
        setPartialCampaign(null);
        setMessage(''); setRecipients([]); setRawNumbers(''); setSelectedBatchId(''); setIsTargetingAll(false);
        sessionStorage.removeItem('sms-broadcast-action');
        toast({ title: 'Broadcast queued', description: `${response.queuedCount} recipients confirmed in queue; ${response.skippedCount ?? 0} restricted skipped.` });
      } else {
        setPartialCampaign(response);
        toast({ title: 'Some recipients remain', description: `${response.failedCount} recipients could not be confirmed.`, variant: 'destructive' });
      }
    } catch (error: any) {
      toast({ title: 'Recovery unavailable', description: error.response?.data?.message || 'Try recovery again; the same job IDs will be reused.', variant: 'destructive' });
    } finally { sendingRef.current = false; setIsSending(false); }
  };

  // SMS character length segments helper
  const smsSegments = Math.ceil(message.length / 160) || 0;



  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner Branding */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-foreground flex items-center gap-3">
            <span className="h-10 w-10 rounded-xl bg-brand-500 flex items-center justify-center">
              <MessageSquare className="text-black h-5 w-5" />
            </span>
            SMS Outbox & Diagnostics
          </h1>
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">
            Track SMS status, retry failed messages and send bulk SMS.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={handleForceSync}
            disabled={isSyncing}
            variant="outline"
            className="border-border/50 bg-muted/50 hover:bg-muted rounded-xl font-bold uppercase tracking-widest text-[10px]"
          >
            <RefreshCw className={`h-4.5 w-4.5 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing...' : 'Refresh status'}
          </Button>
        </div>
      </div>

      {/* Dynamic Statistics Display Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-muted/30 border-border/50 backdrop-blur-md rounded-2xl overflow-hidden relative group hover:border-brand-500/20 transition-all duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-brand-500/0 via-brand-500/30 to-brand-500/0" />
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Successful Delivery</span>
              <span className="h-8 w-8 rounded-lg bg-brand-500/10 flex items-center justify-center">
                <CheckCircle2 className="text-brand-500 h-4.5 w-4.5" />
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black">{localStats?.sent ?? 0}</span>
              <span className="text-[10px] font-bold text-muted-foreground/50">SMS</span>
            </div>
            <p className="text-[10px] font-bold text-brand-500 mt-2 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              {localStats?.successRate ?? 100}% delivery success rate
            </p>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-border/50 backdrop-blur-md rounded-2xl overflow-hidden relative group hover:border-red-500/20 transition-all duration-300">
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
              Retry options are available below.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-muted/30 border-border/50 backdrop-blur-md rounded-2xl overflow-hidden relative group hover:border-amber-500/20 transition-all duration-300">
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

        <Card className="bg-muted/30 border-border/50 backdrop-blur-md rounded-2xl overflow-hidden relative group hover:border-blue-500/20 transition-all duration-300">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500/0 via-blue-500/30 to-blue-500/0" />
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Gateway & Balance</span>
              <span className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Wifi className="text-blue-500 h-4.5 w-4.5" />
              </span>
            </div>
            <div className="mt-4 flex flex-row items-center justify-between gap-2">
              <Badge className={localStats?.gatewayConfigured ? "bg-brand-500/10 text-brand-400 border-brand-500/20 py-1" : "bg-red-500/10 text-red-400 border-red-500/20 py-1"}>
                {localStats?.gatewayConfigured ? 'Online' : 'Simulation'}
              </Badge>
              {balanceData?.balance !== undefined && (
                <div className="text-right flex items-baseline gap-1">
                  <span className="text-2xl font-black">{balanceData.balance}</span>
                  <span className="text-[10px] font-bold text-muted-foreground/50">BDT</span>
                </div>
              )}
            </div>
            <p className="text-[9px] font-bold text-muted-foreground/60 mt-3 truncate">
              URL: {localStats?.gatewayUrl || 'https://api.sms-gate.app'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Workspace Worksheets */}
      <Tabs defaultValue="ledger" className="w-full">
        <TabsList className="bg-muted/50 border border-border/50 p-1 rounded-xl gap-2">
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
          <Card className="bg-muted/30 border-border/50 backdrop-blur-md rounded-2xl">
            <CardHeader className="border-b border-border/50 pb-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-black uppercase tracking-wider text-foreground">Outbox Ledger</CardTitle>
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
                      className="pl-10 pr-4 bg-muted/50 border-border/50 rounded-xl text-xs placeholder:text-muted-foreground/30 focus:border-brand-500/30"
                    />
                  </div>
                  <div className="relative w-32">
                    <Input
                      placeholder="OMR Roll..."
                      value={rollFilter}
                      onChange={(e) => {
                        setRollFilter(e.target.value);
                        setPage(1);
                      }}
                      className="px-4 bg-muted/50 border-border/50 rounded-xl text-xs placeholder:text-muted-foreground/30 focus:border-brand-500/30 text-center font-mono"
                    />
                  </div>
                  <Select
                    value={statusFilter}
                    onValueChange={(val) => {
                      setStatusFilter(val === 'ALL' ? '' : val);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[170px] bg-muted/50 border-border/50 rounded-xl text-xs">
                      <SelectValue placeholder="Filter Status" />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-900 border-border/50 rounded-xl">
                      <SelectItem value="ALL" className="text-xs">All Statuses</SelectItem>
                      <SelectItem value="SENT" className="text-xs text-blue-400">Sent to Gateway</SelectItem>
                      <SelectItem value="DELIVERED" className="text-xs text-brand-400">Delivered to Recipient</SelectItem>
                      <SelectItem value="PENDING" className="text-xs text-amber-400">Pending</SelectItem>
                      <SelectItem value="UNKNOWN" className="text-xs text-amber-400">Acceptance uncertain</SelectItem>
                      <SelectItem value="SKIPPED" className="text-xs text-muted-foreground">Skipped · Restricted</SelectItem>
                      <SelectItem value="FAILED" className="text-xs text-red-400">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="border-b border-border/50">
                    <TableRow className="hover:bg-transparent border-border/50">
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
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableCell colSpan={7} className="h-32 text-center text-muted-foreground/50">
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Querying Outbox...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : localLogs.length === 0 ? (
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableCell colSpan={7} className="h-32 text-center text-muted-foreground/30 text-xs pl-6">
                          No matching logs found in delivery database.
                        </TableCell>
                      </TableRow>
                    ) : (
                      localLogs.map((log) => (
                        <TableRow key={log._id} className="border-border/50 hover:bg-muted/30">
                          {/* Recipient Details */}
                          <TableCell className="pl-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className="h-7 w-7 rounded-lg bg-muted/50 flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                                <User className="h-3.5 w-3.5" />
                              </span>
                              <div>
                                <h4 className="text-xs font-black text-foreground">{log.recipientName || 'Dynamic Alert'}</h4>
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
                            {log.status === 'SENT' && log.provider === 'bulksmsbd' && (
                              <Badge title="BulkSMSBD accepted the SMS submission; handset delivery is not confirmed by its API." className="bg-brand-500/10 text-brand-400 border-brand-500/20 rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest">
                                Delivered ✅
                              </Badge>
                            )}
                            {log.status === 'SENT' && log.provider !== 'bulksmsbd' && (
                              <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest">
                                Submitted — delivery unconfirmed
                              </Badge>
                            )}
                            {log.status === 'DELIVERED' && (
                              <Badge className="bg-brand-500/10 text-brand-400 border-brand-500/20 rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest">
                                Delivered ✅
                              </Badge>
                            )}
                            {log.status === 'PENDING' && (
                              <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest">
                                Pending
                              </Badge>
                            )}
                            {log.status === 'UNKNOWN' && (
                              <div className="text-amber-500 text-xs" title={log.error}>
                                Acceptance uncertain — check provider report before resending
                              </div>
                            )}
                            {log.status === 'SKIPPED' && (
                              <Badge className="bg-muted text-muted-foreground border-border rounded-md py-0.5 text-[9px] font-bold uppercase tracking-widest">Skipped · Restricted</Badge>
                            )}
                            {log.status !== 'FAILED' && log.status !== 'SKIPPED' && log.error && (
                              <p className="max-w-[320px] whitespace-normal break-words text-xs text-muted-foreground" title={log.error}>{log.error}</p>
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
                            {log.provider === 'mimsms' && (
                              <details className="mt-2 max-w-[340px] text-xs text-muted-foreground whitespace-normal break-words">
                                <summary className="cursor-pointer text-foreground">Delivery report details</summary>
                                <dl className="mt-2 space-y-1">
                                  <div><dt className="inline font-semibold">Tracking ID: </dt><dd className="inline">{log.gatewayId || 'Not provided'}</dd></div>
                                  <div><dt className="inline font-semibold">Provider status: </dt><dd className="inline">{log.providerStatus || 'Awaiting report'}</dd></div>
                                  <div><dt className="inline font-semibold">Provider DLR code: </dt><dd className="inline">{log.providerDlrCode ?? 'Not provided'}</dd></div>
                                  <div><dt className="inline font-semibold">Operator error code: </dt><dd className="inline">{log.operatorErrorCode ?? 'Not provided'}</dd></div>
                                  <div><dt className="inline font-semibold">Details: </dt><dd className="inline">{log.deliveryDetail || 'No delivery report received yet.'}</dd></div>
                                  <div><dt className="inline font-semibold">Documented retry policy: </dt><dd className="inline">{log.operatorRetryPolicy === undefined ? 'Not confirmed for this report' : `${log.operatorRetryPolicy} operator retries (not completed retries)`}</dd></div>
                                  <div><dt className="inline font-semibold">Last report received: </dt><dd className="inline">{log.lastDlrCheckedAt ? new Date(log.lastDlrCheckedAt).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' }) : 'Not yet'}</dd></div>
                                </dl>
                                <p className="mt-2">Report checks do not resend the SMS. Submission is not proof of delivery.</p>
                              </details>
                            )}
                            {log.provider === 'bulksmsbd' && (
                              <details className="mt-2 max-w-[340px] text-xs text-muted-foreground whitespace-normal break-words">
                                <summary className="cursor-pointer text-foreground">BulkSMSBD provider report</summary>
                                <dl className="mt-2 space-y-1">
                                  <div><dt className="inline font-semibold">Submission status: </dt><dd className="inline">{log.providerStatus || (log.status === 'FAILED' ? 'FAILED' : 'Awaiting provider response')}</dd></div>
                                  <div><dt className="inline font-semibold">Provider response code: </dt><dd className="inline">{log.providerResponseCode || 'Not provided'}</dd></div>
                                  <div><dt className="inline font-semibold">Message reference: </dt><dd className="inline">{log.gatewayId || 'Not provided'}</dd></div>
                                  <div><dt className="inline font-semibold">Provider response: </dt><dd className="inline">{log.providerResponseMessage || log.error || 'No provider response recorded.'}</dd></div>
                                  <div><dt className="inline font-semibold">Response received: </dt><dd className="inline">{log.providerResponseAt ? new Date(log.providerResponseAt).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' }) : 'Not yet'}</dd></div>
                                </dl>
                                <p className="mt-2">BulkSMSBD send response does not confirm handset delivery. Delivery status is unavailable from this API.</p>
                              </details>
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
                <div className="flex items-center justify-between px-6 py-4 border-t border-border/50">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                    Page {page} of {logsData.totalPages} ({logsData.total} logs)
                  </span>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      variant="outline"
                      className="border-border/50 bg-muted/50 hover:bg-muted rounded-lg text-xs"
                    >
                      Previous
                    </Button>
                    <Button
                      onClick={() => setPage((p) => Math.min(p + 1, logsData.totalPages))}
                      disabled={page === logsData.totalPages}
                      variant="outline"
                      className="border-border/50 bg-muted/50 hover:bg-muted rounded-lg text-xs"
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
              <Card className="bg-muted/30 border-border/50 backdrop-blur-md rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-lg font-black uppercase tracking-wider text-foreground">Bulk SMS</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                    Send custom administrative text announcements.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleBroadcast} className="space-y-6">
                    {/* Target Selector options: Batch and All Students */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Option 1: Target Specific Academic Batch</label>
                        <Select value={selectedBatchId} onValueChange={handleBatchSelect} disabled={isFetchingStudents || isSending}>
                          <SelectTrigger className="bg-muted/50 border-border/50 rounded-xl text-xs py-5">
                            <SelectValue placeholder={isFetchingStudents ? "Fetching students..." : "Choose batch to target students & guardians..."} />
                          </SelectTrigger>
                          <SelectContent className="bg-neutral-900 border-border/50 rounded-xl">
                            {batches.map((batch: any) => (
                              <SelectItem key={batch._id} value={batch._id} className="text-xs">
                                {batch.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2 flex flex-col justify-end">
                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Option 2: Target Entire System</label>
                        <Button
                          type="button"
                          onClick={() => void handleTargetAllStudents()}
                          disabled={isFetchingStudents}
                          variant="outline"
                          className="w-full border-border/50 bg-muted/50 hover:bg-muted rounded-xl py-5 font-bold uppercase tracking-widest text-[10px] h-[42px] gap-1.5"
                        >
                          {isTargetingAll && isFetchingStudents ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin text-brand-500" />
                              Targeting all system students...
                            </>
                          ) : (
                            <>
                              <Activity className="h-4 w-4 text-brand-500" />
                              Target All System Students
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Send to</label>
                      <Select
                        value={recipientAudience}
                        disabled={isFetchingStudents || isSending}
                        onValueChange={(value) => {
                          const audience = value as 'student' | 'guardian' | 'both';
                          setRecipientAudience(audience);
                          if (selectedBatchId) void handleBatchSelect(selectedBatchId, audience);
                          else if (isTargetingAll) void handleTargetAllStudents(audience);
                        }}
                      >
                        <SelectTrigger className="bg-muted/50 border-border/50 rounded-xl text-xs py-5">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-neutral-900 border-border/50 rounded-xl">
                          <SelectItem value="both" className="text-xs">Students and guardians</SelectItem>
                          <SelectItem value="student" className="text-xs">Students only</SelectItem>
                          <SelectItem value="guardian" className="text-xs">Guardians only</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-wider">Changing this refreshes the selected batch or whole-system recipient list.</p>
                    </div>

                    {/* Recipient custom contacts and management modal button */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Enqueued Recipient Numbers</label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="e.g. 01712345678, 01812345678"
                          value={rawNumbers}
                          readOnly={recipients.length > 0}
                          onChange={(e) => setRawNumbers(e.target.value)}
                          className="bg-muted/50 border-border/50 rounded-xl text-xs py-5 flex-1"
                        />
                        {recipients.length > 0 && (
                          <Dialog open={isRecipientsModalOpen} onOpenChange={setIsRecipientsModalOpen}>
                            <DialogTrigger asChild>
                              <Button
                                type="button"
                                variant="outline"
                                className="border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/10 text-brand-400 rounded-xl px-4 py-5 font-bold uppercase tracking-widest text-[9px] gap-1.5 shrink-0"
                              >
                                <Users className="h-4 w-4" />
                                Manage ({recipients.length})
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[650px] max-h-[85vh] border-border/50 bg-card shadow-2xl p-0 overflow-hidden rounded-[2rem]">
                              <DialogHeader className="p-8 pb-4 border-b border-border/50">
                                <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground flex items-center gap-2">
                                  <Users className="h-6 w-6 text-brand-500" />
                                  Configure Broadcast Recipients
                                </DialogTitle>
                                <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                                  Review and exclude individual students or guardians before enqueuing.
                                </DialogDescription>
                              </DialogHeader>
                              <div className="p-6 space-y-4">
                                <div className="overflow-y-auto max-h-[40vh] space-y-2 pr-1">
                                  {recipients.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground/40 text-xs font-semibold">
                                      No recipients enqueued in targeted queue.
                                    </div>
                                  ) : (
                                    recipients.map((rec) => (
                                      <div key={rec.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border/50 hover:border-border transition-all duration-300">
                                        <div>
                                          <h4 className="text-xs font-black text-foreground">{rec.name}</h4>
                                          <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/50">
                                            Roll: {rec.roll} | Phone: <span className="font-mono text-muted-foreground/75">{rec.phone}</span>
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Badge className={rec.role === 'Student' ? "bg-blue-500/10 text-blue-400 border-blue-500/20 py-0.5 text-[8px]" : "bg-purple-500/10 text-purple-400 border-purple-500/20 py-0.5 text-[8px]"}>
                                            {rec.role}
                                          </Badge>
                                          <Button
                                            type="button"
                                            onClick={() => handleRemoveRecipient(rec.id)}
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </div>
                              <div className="p-6 border-t border-border/50 bg-muted/30 flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                                  Targeting {recipients.length} enqueued
                                </span>
                                <Button
                                  type="button"
                                  onClick={() => setIsRecipientsModalOpen(false)}
                                  className="bg-brand-500 hover:bg-brand-400 text-black rounded-xl font-black px-6 py-2 uppercase tracking-widest text-[10px]"
                                >
                                  Apply Changes
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-wider">
                        Use Manage to review or remove loaded contacts. Enter custom numbers when no roster is selected.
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
                        className="bg-muted/50 border-border/50 rounded-xl text-xs focus:border-brand-500/30"
                      />
                      <p className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-wider">
                        Standard Bangla/Unicode characters will consume character allocations differently than Latin characters.
                      </p>
                    </div>

                    {partialCampaign && (
                      <div role="status" className="rounded-xl border border-amber-500 p-4 space-y-3">
                        <p>{partialCampaign.queuedCount} confirmed queued; {partialCampaign.failedCount} remaining or awaiting acknowledgement. Recover using the same job IDs below. If processing is still active, wait five minutes.</p>
                        <Button type="button" onClick={retryPartialBroadcast} disabled={isSending}>Retry remaining recipients</Button>
                      </div>
                    )}
                    {/* Action button */}
                    <Button
                      type="submit"
                      disabled={isSending || isFetchingStudents || !!partialCampaign}
                      className="w-full bg-brand-500 hover:bg-brand-400 text-black rounded-xl font-bold py-6 uppercase tracking-widest text-[10px] shadow-lg shadow-brand-500/10"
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
              <Card className="bg-muted/30 border-border/50 backdrop-blur-md rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-brand-500/30" />
                <CardHeader>
                  <CardTitle className="text-sm font-black uppercase tracking-wider text-brand-400 flex items-center gap-2">
                    <Smartphone className="h-4.5 w-4.5" />
                    SMS Delivery Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-xs font-semibold text-muted-foreground/80 leading-relaxed">
                  <p>
                    BulkSMSBD accepted messages display as Delivered by request, but its API only confirms submission; handset delivery cannot be verified. Its provider response appears in the report details. MiMSMS reports are checked automatically.
                  </p>
                  <ul className="list-disc pl-4 space-y-2 text-[11px]">
                    <li>Check failed and uncertain submissions before sending the same broadcast again.</li>
                    <li>For MiMSMS, activate the API key and whitelist the backend IP and domain.</li>
                    <li>Check provider credit balance before large result dispatches.</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Diagnostics */}
        <TabsContent value="diagnostics" className="mt-6">
          <Card className="bg-muted/30 border-border/50 backdrop-blur-md rounded-2xl">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-lg font-black uppercase tracking-wider text-foreground">Gateway Setup & Diagnostics</CardTitle>
              <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                Connection monitoring and primary API credentials overview.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4 md:col-span-2">
                  <Label htmlFor="sms-provider">SMS provider</Label>
                  <select id="sms-provider" value={smsProvider} onChange={e => setSmsProvider(e.target.value)} className="w-full rounded-xl border bg-background p-3">
                    <option value="mimsms">MiMSMS — delivery report tracking</option>
                    <option value="bulksmsbd">BulkSMSBD — submission tracking</option>
                    <option value="smsgate">SMS Gate (existing Android setup)</option>
                  </select>
                  <p className="text-sm text-muted-foreground">Save to apply the selected provider to future sends. Uncertain submissions are not automatically resent through another provider.</p>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold">MiMSMS credentials</h3>
                  <Label htmlFor="mim-username">Account email</Label>
                  <Input id="mim-username" type="email" value={mimUsername} onChange={e => setMimUsername(e.target.value)} autoComplete="off" />
                  <Label htmlFor="mim-key">API key</Label>
                  <Input id="mim-key" type="password" value={mimApiKey} onChange={e => setMimApiKey(e.target.value)} autoComplete="new-password" />
                  <Label htmlFor="mim-sender">Registered sender ID</Label>
                  <Input id="mim-sender" value={mimSenderId} onChange={e => setMimSenderId(e.target.value)} />
                  <Label htmlFor="mim-type">Message category</Label>
                  <select id="mim-type" value={mimType} onChange={e => setMimType(e.target.value)} className="w-full rounded-xl border bg-background p-3">
                    <option value="T">Transactional — results and service alerts</option>
                    <option value="P">Promotional — marketing broadcasts</option>
                  </select>
                  <p className="text-sm text-muted-foreground">Activate your API key and whitelist the backend server IP/domain in MiMSMS. Delivery reports are checked automatically starting about five minutes after submission. Use a category approved for your sender ID.</p>
                </div>
                {/* Connection details */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                    <Server className="h-4 w-4 text-brand-400" />
                    Infrastructure Mapping
                  </h3>
                  <div className="bg-muted/50 border border-border/50 p-4 rounded-xl space-y-3 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground/50">Primary Provider:</span>
                      <span className="text-foreground font-bold">{localStats?.provider === 'mimsms' ? 'MiMSMS' : localStats?.provider === 'bulksmsbd' ? 'BulkSMSBD' : 'SMS Gate'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground/50">Sync Service URL:</span>
                      <span className="text-foreground font-bold truncate max-w-[200px]">{localStats?.gatewayUrl || 'https://api.sms-gate.app'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground/50">Cloud Sync Status:</span>
                      <span className={localStats?.gatewayConfigured ? "text-brand-400 font-bold" : "text-amber-400 font-bold"}>
                        {localStats?.gatewayConfigured ? 'CONNECTED' : 'STANDBY'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Setup documentation & dynamic credentials updates */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                    <Key className="h-4 w-4 text-brand-400" />
                    SMS Gateway Credentials
                  </h3>
                  <div className="bg-muted/50 border border-border/50 p-4 rounded-xl space-y-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">SMSGATE_USERNAME</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
                        <Input
                          placeholder="your_username"
                          value={smsGateUsername}
                          onChange={(e) => setSmsGateUsername(e.target.value)}
                          className="pl-9 bg-muted/50 border-border/50 rounded-xl text-xs placeholder:text-muted-foreground/30 focus:border-brand-500/30"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">SMSGATE_PASSWORD</label>
                      <div className="relative">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
                        <Input
                          type="password"
                          placeholder="your_password"
                          value={smsGatePassword}
                          onChange={(e) => setSmsGatePassword(e.target.value)}
                          className="pl-9 bg-muted/50 border-border/50 rounded-xl text-xs placeholder:text-muted-foreground/30 focus:border-brand-500/30"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">SMSGATE_DEVICE_ID</label>
                      <div className="relative">
                        <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
                        <Input
                          placeholder="specific_device_id"
                          value={smsGateDeviceId}
                          onChange={(e) => setSmsGateDeviceId(e.target.value)}
                          className="pl-9 bg-muted/50 border-border/50 rounded-xl text-xs placeholder:text-muted-foreground/30 focus:border-brand-500/30"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bulk SMS BD */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                    <Key className="h-4 w-4 text-brand-400" />
                    Bulk SMS BD Credentials
                  </h3>
                  <div className="bg-muted/50 border border-border/50 p-4 rounded-xl space-y-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">BULKSMSBD_API_KEY</label>
                      <div className="relative">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
                        <Input
                          type="password"
                          placeholder="API Key"
                          value={bulkSmsBdApiKey}
                          onChange={(e) => setBulkSmsBdApiKey(e.target.value)}
                          className="pl-9 bg-muted/50 border-border/50 rounded-xl text-xs placeholder:text-muted-foreground/30 focus:border-brand-500/30"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">BULKSMSBD_SENDER_ID</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
                        <Input
                          placeholder="Sender ID (Optional)"
                          value={bulkSmsBdSenderId}
                          onChange={(e) => setBulkSmsBdSenderId(e.target.value)}
                          className="pl-9 bg-muted/50 border-border/50 rounded-xl text-xs placeholder:text-muted-foreground/30 focus:border-brand-500/30"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Save Button spanning full width below the two columns */}
              <div className="pt-2">
                <Button
                  onClick={handleSaveCredentials}
                  disabled={isSavingCredentials}
                  className="w-full bg-brand-500 hover:bg-brand-400 text-black rounded-xl font-black py-4 uppercase tracking-widest text-[9px] h-12 gap-2 transition-all duration-300"
                >
                  {isSavingCredentials ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Settings className="h-4 w-4" />
                      Save & Apply All Credentials
                    </>
                  )}
                </Button>
              </div>

              {/* Real-time Delivery Reports (Webhook Setup) */}
              <div className="border-t border-border/50 pt-6 space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                  <Activity className="h-4 w-4 text-brand-400" />
                  Real-time Delivery Reports (Webhook Setup)
                </h3>
                <div className="bg-muted/30 border border-border/50 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <p className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Auto-Configure Phone status tracking
                    </p>
                    <p className="text-xs text-muted-foreground/80 leading-relaxed">
                      Instead of typing URLs by hand in your phone, click register below to automatically link your SMS Gateway account with this server. When your phone goes online and sends a text, it will instantly report <span className="text-brand-400 font-bold">Delivered ✅</span> back to your Outbox.
                    </p>
                  </div>
                  <Button
                    onClick={handleRegisterWebhook}
                    disabled={isRegisteringWebhook || !localStats?.gatewayConfigured || localStats?.provider !== 'smsgate'}
                    className="bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 hover:text-brand-300 border border-brand-500/20 rounded-xl px-6 py-5 font-black uppercase tracking-widest text-[10px] w-full md:w-auto h-fit shrink-0 gap-2 transition-all duration-300"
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


