'use client';

import { useState, useEffect } from 'react';
import { useSettings } from '@/hooks/api/use-settings';
import { 
  Settings as SettingsIcon, 
  Save, 
  Phone, 
  Mail, 
  MessageSquare, 
  Building2,
  Globe,
  Loader2,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

export default function AdminSettingsPage() {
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

  const handleChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    updateBulkSettings.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-black gap-4">
        <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500/40">Accessing Institutional Registry...</p>
      </div>
    );
  }

  const sections = [
    {
      title: 'Institutional Identity',
      description: 'Manage core branding and organizational metadata.',
      icon: Building2,
      keys: ['INSTITUTION_NAME'],
      labels: { INSTITUTION_NAME: 'Institution Name' }
    },
    {
      title: 'Support Matrix',
      description: 'Configure active communication channels for students.',
      icon: MessageSquare,
      keys: ['SUPPORT_PHONE', 'SUPPORT_EMAIL', 'WHATSAPP_LINK'],
      labels: { 
        SUPPORT_PHONE: 'Support Hotline', 
        SUPPORT_EMAIL: 'Official Support Email',
        WHATSAPP_LINK: 'WhatsApp Liaison Number (International Format)'
      }
    }
  ];

  return (
    <div className="p-4 md:p-10 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      
      {/* 1. Header Command Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
           <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                 <SettingsIcon className="h-5 w-5 text-emerald-400" />
              </div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">
                System <span className="text-emerald-500">Recalibration</span>
              </h1>
           </div>
           <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 ml-12">Dynamic Institutional Logic Engine</p>
        </div>

        <Button 
          onClick={handleSave} 
          disabled={updateBulkSettings.isPending}
          className="h-12 px-8 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-black uppercase tracking-widest gap-3 shadow-xl shadow-emerald-500/20"
        >
          {updateBulkSettings.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Commit Changes
        </Button>
      </div>

      {/* 2. Settings Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {sections.map((section, idx) => (
           <motion.div
             key={section.title}
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: idx * 0.1 }}
           >
             <Card className="rounded-[2.5rem] border-white/5 bg-[#0a0a0a] shadow-2xl overflow-hidden h-full">
               <CardHeader className="p-8 border-b border-white/5 bg-white/[0.01]">
                 <div className="flex items-center gap-4 mb-2">
                    <div className="p-2.5 rounded-2xl bg-white/5 text-emerald-500">
                       <section.icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg font-black uppercase italic tracking-tighter">{section.title}</CardTitle>
                 </div>
                 <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">{section.description}</CardDescription>
               </CardHeader>
               <CardContent className="p-8 space-y-8">
                  {section.keys.map(key => (
                    <div key={key} className="space-y-3">
                       <div className="flex items-center justify-between">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-white/60">{section.labels[key as keyof typeof section.labels] || key}</Label>
                          <Badge variant="outline" className="text-[8px] font-bold text-emerald-500/40 border-emerald-500/10 uppercase tracking-tighter">System Logic: {key}</Badge>
                       </div>
                       <Input 
                         value={formData[key] || ''}
                         onChange={(e) => handleChange(key, e.target.value)}
                         className="h-14 bg-white/[0.02] border-white/5 rounded-2xl px-6 text-xs font-bold tracking-wider focus:bg-white/[0.04] transition-all"
                         placeholder={`Enter ${(section.labels[key as keyof typeof section.labels] || 'value').toLowerCase()}...`}
                       />
                    </div>
                  ))}
               </CardContent>
             </Card>
           </motion.div>
         ))}
      </div>

      {/* 3. Operational Integrity Banner */}
      <section className="rounded-[2.5rem] border border-emerald-500/10 bg-emerald-500/5 p-8 md:p-12 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-32 -m-16 bg-emerald-500/5 blur-[100px] rounded-full group-hover:scale-150 transition-transform duration-1000" />
         <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <div className="h-20 w-20 rounded-3xl bg-emerald-500 flex items-center justify-center shadow-2xl shadow-emerald-500/40 transform -rotate-6">
               <ShieldCheck className="h-10 w-10 text-black" />
            </div>
            <div className="space-y-2 text-center md:text-left flex-1">
               <h3 className="text-xl font-black uppercase italic tracking-tighter">Registry Integrity Protocols</h3>
               <p className="text-[11px] font-bold text-emerald-500/60 uppercase tracking-[0.2em] leading-relaxed max-w-2xl">
                 All changes committed to the institutional matrix will PROFESSIONALLY RECALIBRATE student-facing terminals in real-time. Use caution when modifying situational **Support Links** to ensure navigational stability.
               </p>
            </div>
            <div className="flex items-center gap-4">
               <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] font-black uppercase tracking-widest h-10 px-6 rounded-xl">Matrix Sync Active</Badge>
            </div>
         </div>
      </section>

    </div>
  );
}
