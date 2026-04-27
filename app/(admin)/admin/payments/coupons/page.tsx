'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api-client';
import { 
  Ticket, 
  Plus, 
  Trash2, 
  Calendar, 
  Zap, 
  Target,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { CouponForm } from '@/modules/payment/components/coupon-form';

export default function CouponsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);

  // 1. Fetch Coupons Registry
  const { data: coupons, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: async () => {
      const { data } = await api.get('/payments/coupons/all');
      return data;
    }
  });

  // 2. Create Mutation (New Campaign)
  const createMutation = useMutation({
    mutationFn: (data: any) => api.post('/payments/coupons', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      setIsCreating(false);
      toast({
        title: 'Campaign Initialized',
        description: 'New promotional token successfully synchronized with the institutional ledger.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Initialization Failed',
        description: error.response?.data?.message || 'Verification error encountered.',
        variant: 'destructive'
      });
    }
  });

  // 3. Delete Mutation (Deactivate)
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/payments/coupons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast({
        title: 'Strategy Updated',
        description: 'The promotional marker has been successfully decommissioned.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Action Failed',
        description: error.response?.data?.message || 'Could not decommission the token.',
        variant: 'destructive'
      });
    }
  });

  const handleCreateSubmit = (data: any) => {
    // Scrub filters: map 'all' back to undefined for the API
    const payload = {
      ...data,
      student: data.student === 'all' || !data.student ? undefined : data.student,
      course: data.course === 'all' || !data.course ? undefined : data.course,
      batch: data.batch === 'all' || !data.batch ? undefined : data.batch,
    };
    createMutation.mutate(payload);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
             <Link href="/admin/payments" className="p-2 rounded-xl bg-white/5 border border-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/20 transition-all">
                <ArrowLeft className="h-4 w-4" />
             </Link>
             <Badge variant="outline" className="border-emerald-500/20 text-emerald-500 bg-emerald-500/5 px-3">Financial Sector</Badge>
          </div>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter italic leading-none">
            Coupon <span className="text-emerald-500">Registry</span>
          </h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 max-w-xl">
             Strategize promotional campaigns and define scholarship discount protocols for target student cohorts.
          </p>
        </div>

        <Button 
          onClick={() => setIsCreating(true)}
          className="h-14 px-8 rounded-2xl bg-white text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-white/5 hover:bg-emerald-500 hover:text-black"
        >
          <Plus className="mr-2 h-4 w-4" /> Initialize Campaign
        </Button>
      </div>

      <CouponForm 
        open={isCreating} 
        onOpenChange={setIsCreating} 
        onSubmit={handleCreateSubmit}
        isLoading={createMutation.isPending}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-64 bg-white/5 rounded-[2.5rem] animate-pulse" />)
        ) : coupons?.map((coupon: any) => (
          <Card key={coupon._id} className="p-8 rounded-[2.5rem] bg-white/[0.02] border-white/5 relative overflow-hidden group hover:border-emerald-500/30 transition-all">
             <div className="absolute top-0 right-0 p-12 bg-emerald-500/5 rounded-full -m-12 group-hover:scale-110 transition-transform blur-2xl" />
             
             <div className="flex justify-between items-start mb-8 relative z-10">
                <div className="p-4 rounded-2xl bg-emerald-500 text-black">
                   <Ticket className="h-6 w-6" />
                </div>
                <div className="flex flex-col items-end">
                   <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">Status</span>
                   <Badge className={coupon.isActive ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"}>
                      {coupon.isActive ? 'ACTIVE' : 'EXPIRED'}
                   </Badge>
                </div>
             </div>

             <div className="space-y-6 relative z-10">
                <div>
                   <h3 className="text-3xl font-black italic tracking-tighter text-white tracking-widest">{coupon.code}</h3>
                   <div className="flex items-center gap-2 text-emerald-500 mt-1">
                      <Zap className="h-4 w-4 fill-emerald-500" />
                      <span className="text-sm font-black uppercase tracking-tighter">
                         {coupon.discountType === 'percentage' ? `${coupon.discountValue}% DISCOUNT` : `৳${coupon.discountValue} OFF`}
                      </span>
                   </div>
                </div>

                {/* Target Metadata Indicators */}
                {(coupon.course || coupon.batch || coupon.student) && (
                   <div className="flex flex-wrap gap-2">
                      {coupon.course && <Badge variant="secondary" className="text-[8px] bg-blue-500/10 text-blue-400">COURSE-LOCKED</Badge>}
                      {coupon.batch && <Badge variant="secondary" className="text-[8px] bg-purple-500/10 text-purple-400">BATCH-SPECIFIC</Badge>}
                      {coupon.student && <Badge variant="secondary" className="text-[8px] bg-amber-500/10 text-amber-400">PERSONAL SCHOLARSHIP</Badge>}
                   </div>
                )}

                <div className="pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase text-muted-foreground tracking-widest">Global Usage</span>
                      <div className="flex items-center gap-2">
                         <Target className="h-3 w-3 text-muted-foreground" />
                         <span className="text-xs font-black">{coupon.usedCount} / {coupon.maxUsage || '∞'}</span>
                      </div>
                   </div>
                   <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase text-muted-foreground tracking-widest">Expiration</span>
                      <div className="flex items-center gap-2">
                         <Calendar className="h-3 w-3 text-muted-foreground" />
                         <span className="text-xs font-black">{coupon.validUntil ? new Date(coupon.validUntil).toLocaleDateString() : 'PERPETUAL'}</span>
                      </div>
                   </div>
                </div>

                <Button 
                   onClick={() => deleteMutation.mutate(coupon._id)}
                   disabled={deleteMutation.isPending}
                   variant="ghost" 
                   className="w-full h-12 rounded-xl border border-white/5 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 text-[10px] font-black uppercase tracking-widest"
                >
                   <Trash2 className="mr-2 h-4 w-4" /> {deleteMutation.isPending ? 'Deactivating...' : 'Deactivate Code'}
                </Button>
             </div>
          </Card>
        ))}

        {!isLoading && (!coupons || coupons.length === 0) && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center bg-white/[0.01] border-2 border-dashed border-white/5 rounded-[3rem] text-center">
             <div className="p-6 rounded-full bg-white/5 mb-6">
                <Ticket className="h-12 w-12 text-muted-foreground" />
             </div>
             <h3 className="text-xl font-black uppercase italic tracking-tighter">No Active Campaigns</h3>
             <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest mt-2 max-w-xs">
                The institutional ledger shows no promotional markers. Initialize a campaign to stimulate enrollments.
             </p>
          </div>
        )}
      </div>
    </div>
  );
}
