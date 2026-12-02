'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSettings } from '@/hooks/api/use-settings';
import { useAuthStore } from '@/store/use-auth-store';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { 
  Settings as SettingsIcon, 
  Save, 
  Phone, 
  Mail, 
  MessageSquare, 
  Building2,
  Loader2,
  ShieldCheck,
  User,
  ShieldAlert,
  Image as ImageIcon,
  Activity,
  Users2,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageUpload } from '@/components/image-upload';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { useAuditLogs } from '@/hooks/api/use-audit-logs';
import { format } from 'date-fns';
import Link from 'next/link';

function IdentityProfileTab() {
  const { user, refreshUser } = useAuthStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    avatarUrl: user?.avatarUrl || ''
  });

  const handleSave = async () => {
    try {
      setLoading(true);
      await api.patch('/user/profile', formData);
      await refreshUser();
      toast({ title: 'Profile Updated', description: 'Your identity metadata has been successfully recalibrated.' });
    } catch (err: any) {
      toast({ title: 'Update Failed', description: err.response?.data?.message || 'Protocol interrupted.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
           <h2 className="text-2xl font-black uppercase tracking-widest flex items-center gap-3">
             <User className="h-6 w-6 text-brand-500" /> Identity Profile
           </h2>
           <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold ml-9">Manage your personal credentials</p>
        </div>
        <Button onClick={handleSave} disabled={loading} className="h-10 px-6 rounded-xl bg-brand-500 hover:bg-brand-600 text-black font-black uppercase tracking-widest gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Commit
        </Button>
      </div>

      <Card className="rounded-[2rem] border-border/50 bg-card">
        <CardContent className="p-8 space-y-6">
           <div className="flex gap-8 items-start">
              <div className="shrink-0 space-y-2">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Profile Avatar</Label>
                 <ImageUpload
                    value={formData.avatarUrl}
                    onChange={(url) => setFormData({...formData, avatarUrl: url})}
                    className="w-32 h-32"
                 />
              </div>
              <div className="space-y-6 flex-1">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Full Name</Label>
                       <Input value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="bg-muted/50 border-border/50" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Phone Number</Label>
                       <Input value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} className="bg-muted/50 border-border/50" />
                    </div>
                    <div className="space-y-2">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Email (Immutable)</Label>
                       <Input value={user?.email || ''} readOnly disabled className="bg-muted/50 border-border/50 opacity-50" />
                    </div>
                 </div>
              </div>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SecurityHubTab() {
  const { toast } = useToast();
  const { settings, updateBulkSettings } = useSettings();
  const { recentLogs, isRecentLoading } = useAuditLogs({ limit: 5 });
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ oldPass: '', newPass: '', confirmPass: '' });

  const isMaintenance = settings.find((s: any) => s.key === 'MAINTENANCE_MODE')?.value === 'true';

  const handleMaintenanceToggle = () => {
    updateBulkSettings.mutate({ MAINTENANCE_MODE: (!isMaintenance).toString() });
  };

  const handleSave = async () => {
    if (formData.newPass !== formData.confirmPass) {
      return toast({ title: 'Verification Failed', description: 'New passwords do not match.', variant: 'destructive' });
    }
    try {
      setLoading(true);
      await api.patch('/user/password', { oldPass: formData.oldPass, newPass: formData.newPass });
      setFormData({ oldPass: '', newPass: '', confirmPass: '' });
      toast({ title: 'Security Updated', description: 'Your access protocol has been successfully re-encrypted.' });
    } catch (err: any) {
      toast({ title: 'Breach Detected', description: err.response?.data?.message || 'Protocol interrupted.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
           <h2 className="text-2xl font-black uppercase tracking-widest flex items-center gap-3">
             <ShieldAlert className="h-6 w-6 text-brand-500" /> Security Hub
           </h2>
           <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold ml-9">Manage access & encryption protocols</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          {/* Maintenance Control */}
          <Card className={`rounded-[2rem] border-2 transition-all duration-500 ${isMaintenance ? 'border-red-500 bg-red-500/5' : 'border-border/50 bg-card'}`}>
            <CardHeader className="p-8 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-black uppercase tracking-widest">Maintenance Mode</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase text-muted-foreground/50">Global Institutional Lockdown</CardDescription>
                </div>
                <button 
                  onClick={handleMaintenanceToggle}
                  disabled={updateBulkSettings.isPending}
                  className={`w-14 h-7 rounded-full p-1 transition-colors duration-300 relative ${isMaintenance ? 'bg-red-500' : 'bg-muted'}`}
                >
                  <motion.div 
                    animate={{ x: isMaintenance ? 28 : 0 }}
                    className="w-5 h-5 bg-white rounded-full shadow-lg"
                  />
                </button>
              </div>
            </CardHeader>
            <CardContent className="p-8 pt-0">
               <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/60 leading-relaxed">
                 When active, only Admin identities can access the matrix. All student and teacher terminals will be suspended.
               </p>
            </CardContent>
          </Card>

          {/* Cipher Update */}
          <Card className="rounded-[2rem] border-border/50 bg-card">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-lg font-black uppercase tracking-widest">Credential Encryption</CardTitle>
              <CardDescription className="text-[10px] font-bold uppercase text-muted-foreground/50">Update your access cipher</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Current Cipher</Label>
                    <Input type="password" value={formData.oldPass} onChange={e => setFormData({...formData, oldPass: e.target.value})} className="bg-muted/50 border-border/50" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">New Cipher</Label>
                    <Input type="password" value={formData.newPass} onChange={e => setFormData({...formData, newPass: e.target.value})} className="bg-muted/50 border-border/50" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Verify Cipher</Label>
                    <Input type="password" value={formData.confirmPass} onChange={e => setFormData({...formData, confirmPass: e.target.value})} className="bg-muted/50 border-border/50" placeholder="••••••••" />
                  </div>
              </div>
              <Button onClick={handleSave} disabled={loading || !formData.oldPass || !formData.newPass} className="w-full h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-black font-black uppercase tracking-widest gap-2">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />} Commit Encryption
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Surveillance Matrix */}
        <div className="space-y-8 flex flex-col">
          {/* Active Sessions Mini-View */}
          <Card className="rounded-[2rem] border-border/50 bg-card flex-1">
             <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between">
               <div>
                 <CardTitle className="text-lg font-black uppercase tracking-widest">Live Surveillance</CardTitle>
                 <CardDescription className="text-[10px] font-bold uppercase text-muted-foreground/50">Active Institutional Connections</CardDescription>
               </div>
               <Link href="/admin/sessions">
                 <Button variant="outline" className="text-[9px] font-black uppercase tracking-widest border-brand-500/20 text-brand-500 hover:bg-brand-500/10 h-8 gap-2">
                   <Activity className="h-3 w-3 animate-pulse" /> Live Feed
                 </Button>
               </Link>
             </CardHeader>
             <CardContent className="p-8 pt-0">
                <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-border/50 rounded-[2rem] gap-4">
                   <Users className="h-10 w-10 text-muted-foreground/10" />
                   <div className="text-center">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40">Secure Session Monitoring</p>
                      <p className="text-[9px] font-bold uppercase text-muted-foreground/20">Track active STUDENT and terminate suspicious links</p>
                   </div>
                </div>
             </CardContent>
          </Card>

          {/* Audits */}
          <Card className="rounded-[2rem] border-border/50 bg-card flex-1">
             <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between">
               <div>
                 <CardTitle className="text-lg font-black uppercase tracking-widest">Audits</CardTitle>
                 <CardDescription className="text-[10px] font-bold uppercase text-muted-foreground/50">Real-time activity surveillance</CardDescription>
               </div>
               <Link href="/admin/audit-logs">
                 <Button variant="outline" className="text-[9px] font-black uppercase tracking-widest border-brand-500/20 text-brand-500 hover:bg-brand-500/10 h-8">Full Logs</Button>
               </Link>
             </CardHeader>
             <CardContent className="p-8 pt-0">
               {isRecentLoading ? (
                 <div className="flex items-center justify-center h-40">
                   <Loader2 className="h-6 w-6 animate-spin text-brand-500/20" />
                 </div>
               ) : (
                 <div className="space-y-4">
                   {recentLogs.map((log: any) => (
                     <div key={log._id} className="flex items-center gap-4 p-3 rounded-xl bg-muted/50 border border-border/50 group hover:border-brand-500/20 transition-all">
                       <div className={`w-2 h-2 rounded-full ${log.status === 'SUCCESS' ? 'bg-brand-500' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`} />
                       <div className="flex-1 min-w-0">
                         <div className="flex items-center justify-between gap-2">
                           <p className="text-[11px] font-black uppercase truncate tracking-wider">{log.action} <span className="text-muted-foreground/40 px-1">on</span> {log.resource}</p>
                           <span className="text-[8px] font-bold text-muted-foreground/30 uppercase">{format(new Date(log.createdAt), 'HH:mm:ss')}</span>
                         </div>
                         <p className="text-[9px] font-bold text-muted-foreground/40 uppercase truncate tracking-tighter">BY {log.userId?.fullName || 'SYSTEM'}</p>
                       </div>
                     </div>
                   ))}
                   {recentLogs.length === 0 && (
                     <div className="h-40 flex items-center justify-center border-2 border-dashed border-border/50 rounded-2xl">
                       <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/20">No activity detected</p>
                     </div>
                   )}
                 </div>
               )}
             </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SystemParamsTab() {
  const { settings, isLoading, updateBulkSettings } = useSettings();
  const [formData, setFormData] = useState<Record<string, any>>({});

  useEffect(() => {
    if (settings.length > 0) {
      const initialData: Record<string, any> = {};
      settings.forEach((s: any) => {
        initialData[s.key] = s.value;
      });
      setFormData(initialData);
    }
  }, [settings]);

  const handleChange = (key: string, value: any) => setFormData(prev => ({ ...prev, [key]: value }));
  const handleSave = () => updateBulkSettings.mutate(formData);

  if (isLoading) {
    return (
      <div className="h-64 w-full flex flex-col items-center justify-center bg-background gap-4 rounded-[2rem] border border-border/50">
        <Loader2 className="h-10 w-10 text-brand-500 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-500/40">Accessing Institutional Registry...</p>
      </div>
    );
  }

  const sections = [
    { title: 'Institution & receipts', description: 'Set the institution name, website and English address printed on receipts.', icon: Building2, keys: ['INSTITUTION_NAME', 'RECEIPT_ADDRESS', 'RECEIPT_WEBSITE'], labels: { INSTITUTION_NAME: 'Institution name', RECEIPT_ADDRESS: 'Receipt address (English)', RECEIPT_WEBSITE: 'Website' } },
    { title: 'Contact details', description: 'Manage your official contact information, including the phone and email printed on receipts.', icon: MessageSquare, keys: ['SUPPORT_PHONE', 'SUPPORT_EMAIL', 'WHATSAPP_LINK'], labels: { SUPPORT_PHONE: 'Support phone', SUPPORT_EMAIL: 'Support email', WHATSAPP_LINK: 'WhatsApp number' } },
    { title: 'Password Recovery Policy', description: 'Control student self-service recovery limits.', icon: ShieldAlert, keys: ['AUTH_FORGOT_PASSWORD_MAX_REQUESTS', 'AUTH_FORGOT_PASSWORD_WINDOW_HOURS', 'AUTH_PASSWORD_RESET_COOLDOWN_DAYS'], labels: { AUTH_FORGOT_PASSWORD_MAX_REQUESTS: 'Max recovery requests', AUTH_FORGOT_PASSWORD_WINDOW_HOURS: 'Recovery window (hours)', AUTH_PASSWORD_RESET_COOLDOWN_DAYS: 'Reset cooldown (days)' } }
  ];

  return (
    <div className="space-y-8 animate-in fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-500/10 border border-brand-500/20">
                 <SettingsIcon className="h-5 w-5 text-brand-400" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                System <span className="text-brand-500">Update</span>
              </h1>
           </div>
           <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 ml-12">Dynamic Institutional Logic Engine</p>
        </div>

        <Button onClick={handleSave} disabled={updateBulkSettings.isPending} className="h-12 px-8 rounded-xl bg-brand-500 hover:bg-brand-600 text-black font-black uppercase tracking-widest gap-3 shadow-xl shadow-brand-500/20">
          {updateBulkSettings.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Commit Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-3xl border-border/50 bg-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Automatic SMS</CardTitle>
            <CardDescription>All three are OFF by default. Enabling sends paid SMS for future events only. Exam/result SMS is unchanged; already queued messages are not cancelled.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {[
              { key: 'PAYMENT_SMS_ENABLED', label: 'Payment Received SMS', description: 'Confirmation after a payment is approved.' },
              { key: 'REFUND_SMS_ENABLED', label: 'Refund SMS', description: 'Confirmation when a payment is refunded.' },
              { key: 'BATCH_TRANSFER_SMS_ENABLED', label: 'Batch Transfer SMS', description: 'Confirmation after a successful batch transfer.' },
            ].map(({ key, label, description }) => (
              <div key={key} className="flex items-center justify-between gap-4">
                <div><Label htmlFor={key}>{label}</Label><p className="text-sm text-muted-foreground">{description}</p></div>
                <div className="flex items-center gap-3">
                  <span className="text-sm">{formData[key] === true || formData[key] === 'true' ? 'ON' : 'OFF'}</span>
                  <input type="checkbox" role="switch" id={key} className="h-6 w-6 accent-emerald-500 cursor-pointer"
                    checked={formData[key] === true || formData[key] === 'true'}
                    onChange={event => handleChange(key, event.target.checked)} disabled={updateBulkSettings.isPending} />
                </div>
              </div>
            ))}
            <p className="text-sm text-muted-foreground">Click Commit Changes to save these switches.</p>
          </CardContent>
        </Card>
         {sections.map((section, idx) => (
           <motion.div key={section.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}>
             <Card className="rounded-[2.5rem] border-border/50 bg-card shadow-2xl overflow-hidden h-full">
               <CardHeader className="p-8 border-b border-border/50 bg-muted/30">
                 <div className="flex items-center gap-4 mb-2">
                    <div className="p-2.5 rounded-2xl bg-muted/50 text-brand-500"><section.icon className="h-5 w-5" /></div>
                    <CardTitle className="text-lg font-black uppercase italic tracking-tighter">{section.title}</CardTitle>
                 </div>
                 <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">{section.description}</CardDescription>
               </CardHeader>
               <CardContent className="p-8 space-y-8">
                  {section.keys.map(key => (
                    <div key={key} className="space-y-3">
                       <div className="flex items-center justify-between">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{section.labels[key as keyof typeof section.labels] || key}</Label>
                          <Badge variant="outline" className="text-[8px] font-bold text-brand-500/40 border-brand-500/10 uppercase tracking-tighter">System Logic: {key}</Badge>
                       </div>
                       <Input value={formData[key] || ''} onChange={(e) => handleChange(key, e.target.value)} className="h-14 bg-muted/50 border-border/50 rounded-2xl px-6 text-xs font-bold tracking-wider" />
                    </div>
                  ))}
               </CardContent>
             </Card>
           </motion.div>
         ))}
      </div>

      <section className="rounded-[2.5rem] border border-brand-500/10 bg-brand-500/5 p-8 md:p-12 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-32 -m-16 bg-brand-500/5 blur-[100px] rounded-full group-hover:scale-150 transition-transform duration-1000" />
         <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <div className="h-20 w-20 rounded-3xl bg-brand-500 flex items-center justify-center shadow-2xl shadow-brand-500/40 transform -rotate-6">
               <ShieldCheck className="h-10 w-10 text-black" />
            </div>
            <div className="space-y-2 text-center md:text-left flex-1">
               <h3 className="text-xl font-black uppercase italic tracking-tighter">Registry Integrity Protocols</h3>
               <p className="text-[11px] font-bold text-brand-500/60 uppercase tracking-[0.2em] leading-relaxed max-w-2xl">
                 All changes committed to the institutional matrix will PROFESSIONALLY RECALIBRATE student-facing terminals in real-time. Use caution when modifying situational **Support Links** to ensure navigational stability.
               </p>
            </div>
         </div>
      </section>
    </div>
  );
}

function SettingsRouter() {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab') || 'devices';

  return (
    <div className="p-4 md:p-10">
      {tab === 'profile' && <IdentityProfileTab />}
      {tab === 'security' && <SecurityHubTab />}
      {tab === 'devices' && <SystemParamsTab />}
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="p-10"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>}>
      <SettingsRouter />
    </Suspense>
  );
}
