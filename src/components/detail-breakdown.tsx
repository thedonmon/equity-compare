'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ExitResult, ScenarioResult } from '@/lib/types';
import { money, moneyPrecise, valuationLabel } from '@/lib/format';

interface DetailBreakdownProps {
  result: ExitResult;
  diluted: boolean;
}

function StrategyCard({
  label,
  result,
  accent,
}: {
  label: string;
  result: ScenarioResult;
  accent: string;
}) {
  return (
    <Card className="border-border/40 bg-card/60 backdrop-blur overflow-hidden">
      <CardHeader className="pb-2 pt-3 px-4">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-1.5">
        <Row label="Shares" value={result.shares.toLocaleString()} />
        <Row label="Strike" value={moneyPrecise(result.strike)} />
        <Separator className="opacity-20 !my-2" />
        <Row label="Gross proceeds" value={money(result.gross)} />
        <Row label="Exercise cost" value={money(-result.exerciseCost)} dim />

        {result.ordinaryIncome > 0 && (
          <>
            <Separator className="opacity-20 !my-2" />
            <Row label="Ordinary income" value={money(result.ordinaryIncome)} />
            <Row label="Tax at exercise" value={money(-result.taxExercise)} dim />
          </>
        )}

        {result.amtPreference > 0 && (
          <>
            <Separator className="opacity-20 !my-2" />
            <Row label="AMT preference" value={money(result.amtPreference)} />
            {result.amtTaxPaid > 0 ? (
              <>
                <Row label="AMT owed" value={money(-result.amtTaxPaid)} dim />
                <Row label="AMT credit recovered" value={money(result.amtCreditRecovered)} />
                <Row label="Net AMT cost" value={money(-result.netAmtCost)} dim />
              </>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">AMT owed</span>
                <Badge
                  variant="outline"
                  className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                >
                  $0 sheltered
                </Badge>
              </div>
            )}
          </>
        )}

        <Separator className="opacity-20 !my-2" />
        <Row label="Capital gain (LTCG)" value={money(result.capitalGain)} />
        <Row label="Tax on sale" value={money(-result.taxSale)} dim />

        <Separator className="opacity-30 !my-3" />
        <Row label="TOTAL TAX" value={money(-result.totalTax)} bold dim />
        <div className="flex items-center justify-between pt-1">
          <span className="text-sm font-semibold text-foreground">NET AFTER TAX</span>
          <span className="font-mono text-sm font-bold text-foreground">
            {money(result.net)}
          </span>
        </div>
        <Row label="Upfront cash needed" value={money(result.upfrontCash)} dim />
      </CardContent>
    </Card>
  );
}

function Row({
  label,
  value,
  bold,
  dim,
}: {
  label: string;
  value: string;
  bold?: boolean;
  dim?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-xs ${dim ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
        {label}
      </span>
      <span
        className={`font-mono text-xs ${
          bold ? 'font-semibold' : ''
        } ${dim ? 'text-muted-foreground' : 'text-foreground'}`}
      >
        {value}
      </span>
    </div>
  );
}

export function DetailBreakdown({ result, diluted }: DetailBreakdownProps) {
  const exitPrice = diluted ? result.dilutedExitPrice : result.exitPrice;
  const dilutionPct = ((1 - result.retention) * 100).toFixed(0);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <h3 className="text-sm font-medium text-foreground">
          {valuationLabel(result.exitValuation)} Exit
        </h3>
        <span className="font-mono text-xs text-muted-foreground">
          {moneyPrecise(exitPrice)}/sh
        </span>
        {diluted && result.retention < 1 && (
          <Badge variant="outline" className="text-[10px] text-muted-foreground">
            {dilutionPct}% diluted
          </Badge>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <StrategyCard
          label="NSO — Exercise as Vest"
          result={diluted ? result.nsoVest : result.nsoVestNoDil}
          accent="#3b82f6"
        />
        <StrategyCard
          label="NSO — Early Exercise 83(b)"
          result={diluted ? result.nso83b : result.nso83bNoDil}
          accent="#60a5fa"
        />
        <StrategyCard
          label="ISO — Exercise as Vest"
          result={diluted ? result.isoVest : result.isoVestNoDil}
          accent="#10b981"
        />
        <StrategyCard
          label="ISO — Early Exercise"
          result={diluted ? result.isoEarly : result.isoEarlyNoDil}
          accent="#34d399"
        />
      </div>
    </div>
  );
}
