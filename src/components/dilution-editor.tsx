'use client';

import { FutureRound } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { valuationLabel } from '@/lib/format';

interface DilutionEditorProps {
  rounds: FutureRound[];
  onChange: (rounds: FutureRound[]) => void;
}

export function DilutionEditor({ rounds, onChange }: DilutionEditorProps) {
  const updateRound = (idx: number, field: keyof FutureRound, value: number) => {
    const next = [...rounds];
    next[idx] = { ...next[idx], [field]: value };
    onChange(next);
  };

  const addRound = () => {
    const last = rounds[rounds.length - 1];
    onChange([
      ...rounds,
      { valuation: last ? last.valuation * 2 : 100e6, dilutionPct: 0.1 },
    ]);
  };

  const removeRound = (idx: number) => {
    onChange(rounds.filter((_, i) => i !== idx));
  };

  let cumulative = 1.0;

  return (
    <div className="space-y-2">
      {rounds.map((round, idx) => {
        cumulative *= (1 - round.dilutionPct);
        const cumDiluted = ((1 - cumulative) * 100).toFixed(0);
        return (
          <div key={idx} className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <Input
                type="number"
                value={round.valuation / 1e6}
                onChange={(e) =>
                  updateRound(idx, 'valuation', (parseFloat(e.target.value) || 0) * 1e6)
                }
                className="font-mono text-xs h-8"
                step={10}
                min={0}
              />
            </div>
            <span className="text-[10px] text-muted-foreground shrink-0 w-6 text-right">M</span>
            <div className="w-16 shrink-0">
              <Input
                type="number"
                value={(round.dilutionPct * 100).toFixed(0)}
                onChange={(e) =>
                  updateRound(idx, 'dilutionPct', (parseFloat(e.target.value) || 0) / 100)
                }
                className="font-mono text-xs h-8"
                step={1}
                min={0}
                max={100}
              />
            </div>
            <span className="text-[10px] text-muted-foreground shrink-0 w-3">%</span>
            <span className="text-[10px] text-muted-foreground font-mono shrink-0 w-12 text-right">
              {cumDiluted}% tot
            </span>
            <button
              onClick={() => removeRound(idx)}
              className="text-muted-foreground hover:text-destructive transition-colors text-xs shrink-0 w-5 h-5 flex items-center justify-center"
            >
              x
            </button>
          </div>
        );
      })}
      <button
        onClick={addRound}
        className="w-full h-8 border border-dashed border-border/50 rounded-md text-xs text-muted-foreground hover:text-foreground hover:border-border transition-colors"
      >
        + Add Round
      </button>
      {rounds.length > 0 && (
        <div className="text-[10px] text-muted-foreground font-mono pt-1">
          {rounds.map((r, i) => (
            <span key={i}>
              {i > 0 && ' → '}
              {valuationLabel(r.valuation)} ({(r.dilutionPct * 100).toFixed(0)}%)
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
