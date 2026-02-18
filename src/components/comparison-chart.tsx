'use client';

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { ExitResult } from '@/lib/types';
import { money, valuationLabel } from '@/lib/format';

interface ComparisonChartProps {
  results: ExitResult[];
  diluted: boolean;
}

const COLORS = {
  nsoVest: '#3b82f6',
  nso83b: '#60a5fa',
  isoVest: '#10b981',
  isoEarly: '#34d399',
};

function CustomTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover/95 backdrop-blur border border-border/50 rounded-lg px-4 py-3 shadow-xl">
      <p className="text-xs text-muted-foreground font-mono mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-muted-foreground text-xs">{entry.name}</span>
          </div>
          <span className="font-mono text-foreground">{money(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function ComparisonChart({ results, diluted }: ComparisonChartProps) {
  const data = results.map((r) => {
    const nsoVest = diluted ? r.nsoVest : r.nsoVestNoDil;
    const nso83b = diluted ? r.nso83b : r.nso83bNoDil;
    const isoVest = diluted ? r.isoVest : r.isoVestNoDil;
    const isoEarly = diluted ? r.isoEarly : r.isoEarlyNoDil;
    return {
      name: valuationLabel(r.exitValuation),
      'NSO Vest': nsoVest.net,
      'NSO 83(b)': nso83b.net,
      'ISO Vest': isoVest.net,
      'ISO Early': isoEarly.net,
    };
  });

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="gradNsoVest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.nsoVest} stopOpacity={0.3} />
              <stop offset="95%" stopColor={COLORS.nsoVest} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradNso83b" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.nso83b} stopOpacity={0.2} />
              <stop offset="95%" stopColor={COLORS.nso83b} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradIsoVest" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.isoVest} stopOpacity={0.3} />
              <stop offset="95%" stopColor={COLORS.isoVest} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradIsoEarly" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.isoEarly} stopOpacity={0.2} />
              <stop offset="95%" stopColor={COLORS.isoEarly} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.5} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#a1a1aa' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(v: number) => money(v)}
            tick={{ fontSize: 11, fill: '#a1a1aa' }}
            tickLine={false}
            axisLine={false}
            width={80}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, paddingTop: 8, color: '#a1a1aa' }}
          />
          <Area
            type="monotone"
            dataKey="NSO Vest"
            stroke={COLORS.nsoVest}
            strokeWidth={2}
            fill="url(#gradNsoVest)"
          />
          <Area
            type="monotone"
            dataKey="NSO 83(b)"
            stroke={COLORS.nso83b}
            strokeWidth={2}
            strokeDasharray="5 3"
            fill="url(#gradNso83b)"
          />
          <Area
            type="monotone"
            dataKey="ISO Vest"
            stroke={COLORS.isoVest}
            strokeWidth={2}
            fill="url(#gradIsoVest)"
          />
          <Area
            type="monotone"
            dataKey="ISO Early"
            stroke={COLORS.isoEarly}
            strokeWidth={2}
            strokeDasharray="5 3"
            fill="url(#gradIsoEarly)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
