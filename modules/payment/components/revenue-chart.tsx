'use client';

import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp } from "lucide-react";

interface RevenueChartProps {
  data: any[];
  isLoading: boolean;
}

export function RevenueChart({ data, isLoading }: RevenueChartProps) {
  if (isLoading) {
    return (
      <Card className="bg-white/[0.02] border-white/5 p-6 rounded-2xl h-[300px]">
        <div className="flex items-center gap-2 mb-6">
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Skeleton className="h-[200px] w-full" />
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="bg-white/[0.02] border-white/5 p-6 rounded-2xl h-[300px] flex flex-col items-center justify-center">
        <TrendingUp className="h-10 w-10 text-muted-foreground/30 mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/50">Insufficient Data for Trend Analysis</p>
      </Card>
    );
  }

  const chartData = data.map(item => {
    const dateObj = new Date(item.date);
    const formattedDate = `${dateObj.getDate().toString().padStart(2, '0')}/${(dateObj.getMonth() + 1).toString().padStart(2, '0')}`;
    return {
      name: formattedDate,
      total: item.amount,
      count: item.count
    };
  });

  return (
    <Card className="bg-white/[0.02] border-white/5 p-4 sm:p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Revenue Trajectory</h3>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">30-Day Liquidity Flux</p>
          </div>
        </div>
      </div>
      
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="rgba(255,255,255,0.2)" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.2)" 
              fontSize={10}
              tickFormatter={(value) => `৳${value}`}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(0,0,0,0.8)', 
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 'bold',
                textTransform: 'uppercase'
              }}
              itemStyle={{ color: '#10b981' }}
              labelStyle={{ color: 'rgba(255,255,255,0.5)', marginBottom: '4px' }}
              formatter={(value) => [`৳${value}`, 'Revenue']}
            />
            <Line 
              type="monotone" 
              dataKey="total" 
              stroke="#10b981" 
              strokeWidth={3}
              dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#000' }}
              activeDot={{ r: 6, fill: '#10b981', strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
