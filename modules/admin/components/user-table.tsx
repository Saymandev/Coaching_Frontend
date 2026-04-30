'use client';

import { useState } from 'react';
import { User } from '@/services/user-service';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit2, Search, Trash2, UserPlus, CheckCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
  onReactivate?: (id: string) => void;
  isDeletingId?: string;
}

const roleColors = {
  admin: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  teacher: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  student: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  guardian: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  accountant: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
};

export function UserTable({ users, isLoading, onEdit, onDelete, onReactivate, isDeletingId }: UserTableProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = users.filter((u) => 
    u.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search users by name or email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-12 bg-black/40 rounded-xl border-white/10 focus-visible:border-blue-500/50 transition-all"
          />
        </div>
      </div>

      <div className="rounded-[2rem] border border-white/5 bg-white/[0.01] overflow-hidden shadow-2xl backdrop-blur-xl">
        <Table>
          <TableHeader className="bg-white/[0.02]">
            <TableRow className="border-white/5 hover:bg-transparent h-14">
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-6">Personnel Profile</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-6">Role / Nexus</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-6">Status</TableHead>
              <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-6 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell className="px-6"><Skeleton className="h-4 w-32 bg-white/5" /></TableCell>
                  <TableCell className="px-6"><Skeleton className="h-4 w-24 bg-white/5" /></TableCell>
                  <TableCell className="px-6"><Skeleton className="h-4 w-16 bg-white/5" /></TableCell>
                  <TableCell className="px-6"><Skeleton className="h-8 w-16 ml-auto bg-white/5" /></TableCell>
                </TableRow>
              ))
            ) : filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-48 text-center px-6">
                  <div className="flex flex-col items-center justify-center space-y-2 opacity-30">
                    <UserPlus className="h-8 w-8 mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">No Identity Signals Found</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user._id} className="border-white/5 hover:bg-white/[0.02] transition-all group">
                  <TableCell className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm tracking-tight group-hover:text-blue-400 transition-colors">{user.fullName}</span>
                      <span className="text-[11px] text-muted-foreground/60">{user.email}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge variant="outline" className={cn("text-[9px] font-black uppercase tracking-widest border px-3 py-1 rounded-lg", roleColors[user.role as keyof typeof roleColors] || 'text-white bg-white/10')}>
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={cn("h-1.5 w-1.5 rounded-full", user.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-red-500')} />
                      <span className={cn("text-[10px] font-bold uppercase tracking-wider", user.isActive ? 'text-emerald-500' : 'text-red-500')}>
                        {user.isActive ? 'Secure' : 'Offline'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => onEdit(user)}
                        className="h-9 w-9 rounded-xl hover:bg-blue-500/10 hover:text-blue-400 border border-transparent hover:border-blue-500/20"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      {!user.isActive && onReactivate && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => onReactivate(user._id)}
                          className="h-9 w-9 rounded-xl hover:bg-emerald-500/10 hover:text-emerald-400 border border-transparent hover:border-emerald-500/20"
                          title="Reactivate Account"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      <Button 
                        variant="ghost"  
                        size="icon" 
                        onClick={() => onDelete(user._id)}
                        disabled={isDeletingId === user._id}
                        className="h-9 w-9 rounded-xl hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
