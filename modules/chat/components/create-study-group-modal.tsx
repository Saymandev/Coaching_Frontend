'use client';

import { useMemo, useState } from 'react';
import { Users, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Conversation } from '@/types/chat';

interface CreateStudyGroupModalProps {
  conversations: Conversation[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (roomId: string) => void;
}

export function CreateStudyGroupModal({ conversations, open, onOpenChange, onCreated }: CreateStudyGroupModalProps) {
  const [name, setName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const peers = useMemo(() => conversations.filter((conversation: any) =>
    conversation.type === 'DIRECT' && conversation.targetId,
  ) as any[], [conversations]);

  const createGroup = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/chat/groups', { name, participantIds: selectedIds });
      return data;
    },
    onSuccess: (group) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      onOpenChange(false);
      setName('');
      setSelectedIds([]);
      onCreated(`GROUP-${group._id}`);
      toast({ title: 'Study group created', description: 'Your connected peers can now use the shared chat.' });
    },
    onError: (error: any) => toast({
      title: 'Could not create group',
      description: error.response?.data?.message || 'Please try again.',
      variant: 'destructive',
    }),
  });

  const toggle = (id: string) => setSelectedIds((ids) =>
    ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border-border bg-background p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-black uppercase italic tracking-tight">
            <Users className="h-5 w-5 text-brand-700 dark:text-brand-500" /> Create study group
          </DialogTitle>
          <DialogDescription>Choose students with whom you already have an accepted direct chat.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="GROUP NAME" maxLength={80} />
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {peers.map((peer) => (
              <label key={peer.targetId} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border dark:border-border/50 p-3 hover:bg-muted/50">
                <Checkbox checked={selectedIds.includes(peer.targetId)} onCheckedChange={() => toggle(peer.targetId)} />
                <span className="min-w-0 truncate text-sm font-bold">{peer.name}</span>
              </label>
            ))}
            {peers.length === 0 && <p className="py-5 text-center text-sm text-muted-foreground">Accept a direct student chat first, then create a group.</p>}
          </div>
          <Button className="w-full" disabled={!name.trim() || selectedIds.length === 0 || createGroup.isPending} onClick={() => createGroup.mutate()}>
            {createGroup.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Create group
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
