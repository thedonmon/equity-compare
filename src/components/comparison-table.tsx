'use client';

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ExitResult } from '@/lib/types';
import { money, valuationLabel } from '@/lib/format';

interface ComparisonTableProps {
  results: ExitResult[];
  diluted: boolean;
  selectedExit: number | null;
  onSelectExit: (exitValuation: number) => void;
}

export function ComparisonTable({ results, diluted, selectedExit, onSelectExit }: ComparisonTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-border/30 hover:bg-transparent">
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Exit</TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground font-medium text-right">Dilution</TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground font-medium text-right">Best NSO</TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground font-medium text-right">Best ISO</TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground font-medium text-right">ISO Edge</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.map((r) => {
            const nsoVest = diluted ? r.nsoVest : r.nsoVestNoDil;
            const nso83b = diluted ? r.nso83b : r.nso83bNoDil;
            const isoVest = diluted ? r.isoVest : r.isoVestNoDil;
            const isoEarly = diluted ? r.isoEarly : r.isoEarlyNoDil;

            const bestNso = Math.max(nsoVest.net, nso83b.net);
            const bestIso = Math.max(isoVest.net, isoEarly.net);
            const edge = bestIso - bestNso;
            const dilutionPct = ((1 - r.retention) * 100).toFixed(0);
            const isSelected = selectedExit === r.exitValuation;

            return (
              <TableRow
                key={r.exitValuation}
                onClick={() => onSelectExit(r.exitValuation)}
                className={`cursor-pointer border-border/20 transition-colors ${
                  isSelected
                    ? 'bg-accent/50'
                    : 'hover:bg-accent/20'
                }`}
              >
                <TableCell className="font-mono text-sm font-medium">
                  {valuationLabel(r.exitValuation)}
                </TableCell>
                <TableCell className="font-mono text-sm text-right text-muted-foreground">
                  {diluted && r.retention < 1 ? `-${dilutionPct}%` : 'none'}
                </TableCell>
                <TableCell className="font-mono text-sm text-right text-blue-400">
                  {money(bestNso)}
                </TableCell>
                <TableCell className="font-mono text-sm text-right text-emerald-400">
                  {money(bestIso)}
                </TableCell>
                <TableCell className="text-right">
                  <Badge
                    variant={edge >= 0 ? 'default' : 'destructive'}
                    className={`font-mono text-xs ${
                      edge >= 0
                        ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border-emerald-500/20'
                        : 'bg-red-500/15 text-red-400 hover:bg-red-500/25 border-red-500/20'
                    }`}
                  >
                    {edge >= 0 ? '+' : ''}{money(edge)}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
