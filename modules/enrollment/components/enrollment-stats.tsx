'use client';

import { Enrollment } from '@/types/enrollment';
import { 
  Users, 
  CreditCard, 
  Layers, 
  AlertTriangle,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EnrollmentStatsProps {
  enrollments: Enrollment[];
}

export function EnrollmentStats({ enrollments }: EnrollmentStatsProps) {
  const stats = enrollments.reduce((acc, en) => {
    acc.total++;
    acc.expected += en.totalAmount || 0;
    acc.collected += en.paidAmount || 0;
    if (en.balanceAmount > 0) acc.defaulters++;
    return acc;
  }, {
    total: 0,
    expected: 0,
    collected: 0,
    defaulters: 0
  });

  const liquidityRatio = stats.expected > 0 ? (stats.collected / stats.expected) * 100 : 0;

  const cards = [
    {
      label: 'Personnel Nodes',
      value: stats.total,
      description: 'Total active links',
      icon: Users,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10'
    },
    {
      label: 'Liquidity Reservoir',
      value: `৳${stats.collected.toLocaleString()}`,
      description: `Target: ৳${stats.expected.toLocaleString()}`,
      icon: CreditCard,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10'
    },
    {
      label: 'Liquidity Ratio',
      value: `${liquidityRatio.toFixed(1)}%`,
      description: liquidityRatio > 70 ? 'Optimal Flow' : 'Deficit Detected',
      icon: liquidityRatio > 70 ? TrendingUp : TrendingDown,
      color: liquidityRatio > 70 ? 'text-emerald-500' : 'text-red-400',
      bg: liquidityRatio > 70 ? 'bg-emerald-500/10' : 'bg-red-400/10'
    },
    {
      label: 'Deficit Nodes',
      value: stats.defaulters,
      description: 'Pending clearances',
      icon: AlertTriangle,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cards.map((card, i) => (
        <div key={i} className="relative group overflow-hidden rounded-[2rem] border border-white/5 bg-[#0a0a0a] p-6 transition-all hover:border-white/10 shadow-2xl">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <card.icon className={cn("h-12 w-12", card.color)} />
          </div>
          
          <div className="relative z-10 space-y-4">
             <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", card.bg)}>
                <card.icon className={cn("h-5 w-5", card.color)} />
             </div>
             
             <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                   {card.label}
                </h3>
                <div className="text-2xl font-black tracking-tighter mt-1 flex items-baseline gap-1">
                   {card.value}
                </div>
                <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/40 mt-1">
                   {card.description}
                </p>
             </div>
          </div>

          <div className={cn(
            "absolute bottom-0 left-0 h-1 w-full opacity-30",
            card.bg.replace('bg-', 'bg-').replace('/10', '')
          )} />
        </div>
      ))}
    </div>
  );
}
