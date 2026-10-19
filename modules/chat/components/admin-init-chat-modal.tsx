'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  UserPlus,
  ShieldAlert,
  Loader2,
  MessageSquare
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSession } from '@/hooks/api/use-session';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

interface AdminInitChatModalProps {
  onSelectUser: (roomId: string) => void;
  buttonText?: string;
  icon?: React.ReactNode;
  mode?: 'request' | 'surveillance';
}

export function AdminInitChatModal({ onSelectUser, buttonText = "Send Contact Request", icon = <MessageSquare className="h-4 w-4" />, mode = 'request' }: AdminInitChatModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useSession();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSending, setIsSending] = useState<string | null>(null);

  // Simple query to search users directly for admin
  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-user-search', searchTerm],
    queryFn: async () => {
      if (!searchTerm) return [];
      const res = await api.get('/user', { params: { search: searchTerm, limit: 10 } });
      return res.data.data || res.data; // Depending on pagination structure
    },
    enabled: searchTerm.length > 2 && isOpen,
  });

  const handleStartChat = async (targetUserId: string) => {
    if (mode === 'surveillance') {
      const adminId = user?.id || (user as any)?._id;
      if (!adminId) return;
      const [id1, id2] = [adminId, targetUserId].sort();
      onSelectUser(`DIRECT-${id1}-${id2}`);
      setIsOpen(false);
      return;
    }
    try {
      setIsSending(targetUserId);
      await api.post('/chat/talk-requests', { targetId: targetUserId });
      await queryClient.invalidateQueries({ queryKey: ['talk-requests-sent'] });
      toast({ title: 'Contact request sent', description: 'The recipient can accept or reject it from their chat panel.' });
      setIsOpen(false);
    } catch (error: any) {
      toast({ title: 'Could not send request', description: error.response?.data?.message || 'Please try again.', variant: 'destructive' });
    } finally {
      setIsSending(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-brand-500/10 hover:bg-brand-500/20 text-brand-700 dark:text-brand-500 font-black uppercase tracking-[0.2em] h-12 rounded-2xl gap-3 border border-brand-500/20 italic text-[10px]">
          {icon}
          {buttonText}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-background border-border max-w-md rounded-[2rem] overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-20">
           <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_0%,#10b98120,transparent_50%)]" />
        </div>

        <DialogHeader className="relative z-10">
          <DialogTitle className="text-xl font-black uppercase italic tracking-tighter flex items-center gap-3">
             <ShieldAlert className="h-5 w-5 text-brand-700 dark:text-brand-500" />
             {mode === 'surveillance' ? 'Surveillance Mode' : 'Official Contact Request'}
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground dark:text-muted-foreground/60">
             {mode === 'surveillance' ? 'Review authorised communication records.' : 'Send a consent-based chat request to any registered user.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4 relative z-10">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-500 transition-colors" />
            <Input
              placeholder="SEARCH USER IDENTITY (MIN 3 CHARS)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-muted/50 border-border rounded-2xl h-12 pl-12 pr-6 outline-none transition-all text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 focus:border-brand-500/40"
            />
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar">
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                 <Loader2 className="h-6 w-6 text-brand-700 dark:text-brand-500 animate-spin" />
              </div>
            ) : users?.length === 0 && searchTerm.length > 2 ? (
              <div className="py-10 text-center border border-dashed border-border dark:border-border/50 rounded-2xl">
                 <ShieldAlert className="h-6 w-6 text-muted-foreground dark:text-muted-foreground/20 mx-auto mb-2" />
                 <p className="text-[9px] font-black uppercase text-muted-foreground dark:text-muted-foreground/40 tracking-widest">No matching identities detected</p>
              </div>
            ) : (
              users?.map((u: any) => (
                <div
                  key={u._id}
                  className="p-4 rounded-2xl bg-muted/50 border border-border dark:border-border/50 flex items-center justify-between group hover:bg-muted/50 hover:border-border transition-all cursor-pointer"
                  onClick={() => handleStartChat(u._id)}
                >
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10 border-2 border-border dark:border-border/50 group-hover:border-brand-500/20 transition-all">
                      <AvatarImage src={u.avatarUrl} />
                      <AvatarFallback className="bg-brand-500/10 text-brand-700 dark:text-brand-500 font-black uppercase text-xs">
                        {u.fullName?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-black uppercase tracking-tight">{u.fullName}</span>
                      <span className="text-[9px] font-bold text-brand-700 dark:text-brand-500 uppercase tracking-widest">{u.role}</span>
                    </div>
                  </div>
                  {isSending === u._id ? <Loader2 className="h-4 w-4 text-brand-700 dark:text-brand-500 animate-spin" /> : <UserPlus className="h-4 w-4 text-muted-foreground dark:text-muted-foreground/50 group-hover:text-brand-500 transition-colors" />}
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
