'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScenarioInputs, ExitResult } from '@/lib/types';
import { buildVestSchedule, dilutedExitPrice } from '@/lib/dilution';
import { nsoExerciseAsVest, nsoEarlyExercise, isoExerciseAsVest, isoEarlyExercise } from '@/lib/scenarios';
import { STANDARD_DEDUCTION, BRACKETS } from '@/lib/tax-constants';
import { money, moneyPrecise, pct } from '@/lib/format';

import { InputPanel } from '@/components/input-panel';
import { ComparisonChart } from '@/components/comparison-chart';
import { ComparisonTable } from '@/components/comparison-table';
import { DetailBreakdown } from '@/components/detail-breakdown';

const DEFAULT_INPUTS: ScenarioInputs = {
  salary: 180_000,
  filingStatus: 'single',
  stateTaxRate: 0.05,
  nsoShares: 50_000,
  nsoStrike: 1.00,
  isoStrike: 2.50,
  isoBonusGrant: 0.05,
  cliffMonths: 12,
  cliffSharesPct: 0.25,
  vestMonths: 48,
  fmvAtExercise: 3.00,
  monthlyGrowth: 0.02,
  companyValuation: 100_000_000,
  futureRounds: [
    { valuation: 250e6, dilutionPct: 0.20 },
    { valuation: 500e6, dilutionPct: 0.15 },
    { valuation: 1.5e9, dilutionPct: 0.10 },
    { valuation: 5e9, dilutionPct: 0.07 },
  ],
  exitValuations: [100e6, 250e6, 500e6, 1e9, 2e9, 5e9, 10e9],
};

function computeResults(inputs: ScenarioInputs): ExitResult[] {
  const {
    salary, filingStatus: fs, stateTaxRate, nsoShares, nsoStrike,
    isoStrike, isoBonusGrant, cliffMonths, cliffSharesPct, vestMonths,
    fmvAtExercise, monthlyGrowth, companyValuation, futureRounds, exitValuations,
  } = inputs;

  const totalShares = fmvAtExercise > 0 ? companyValuation / fmvAtExercise : 1;
  const isoShares = Math.floor(nsoShares * (1 + isoBonusGrant));

  const vestEvents = buildVestSchedule(cliffMonths, cliffSharesPct, vestMonths, fmvAtExercise, monthlyGrowth);

  return exitValuations.map((exitVal) => {
    const { price: dilPrice, retention } = dilutedExitPrice(exitVal, totalShares, futureRounds);
    const noDilPrice = exitVal / totalShares;

    return {
      exitValuation: exitVal,
      exitPrice: noDilPrice,
      dilutedExitPrice: dilPrice,
      retention,
      nsoVest: nsoExerciseAsVest(nsoShares, nsoStrike, vestEvents, dilPrice, salary, fs, stateTaxRate),
      nso83b: nsoEarlyExercise(nsoShares, nsoStrike, fmvAtExercise, dilPrice, salary, fs, stateTaxRate),
      isoVest: isoExerciseAsVest(isoShares, isoStrike, vestEvents, dilPrice, salary, fs, stateTaxRate),
      isoEarly: isoEarlyExercise(isoShares, isoStrike, fmvAtExercise, dilPrice, salary, fs, stateTaxRate),
      nsoVestNoDil: nsoExerciseAsVest(nsoShares, nsoStrike, vestEvents, noDilPrice, salary, fs, stateTaxRate),
      nso83bNoDil: nsoEarlyExercise(nsoShares, nsoStrike, fmvAtExercise, noDilPrice, salary, fs, stateTaxRate),
      isoVestNoDil: isoExerciseAsVest(isoShares, isoStrike, vestEvents, noDilPrice, salary, fs, stateTaxRate),
      isoEarlyNoDil: isoEarlyExercise(isoShares, isoStrike, fmvAtExercise, noDilPrice, salary, fs, stateTaxRate),
    };
  });
}

export default function Page() {
  const [inputs, setInputs] = useState<ScenarioInputs>(DEFAULT_INPUTS);
  const [selectedExit, setSelectedExit] = useState<number | null>(1e9);
  const [dilutedTab, setDilutedTab] = useState<string>('diluted');

  const results = useMemo(() => computeResults(inputs), [inputs]);
  const diluted = dilutedTab === 'diluted';

  const selectedResult = results.find((r) => r.exitValuation === selectedExit) ?? null;

  const stdDed = STANDARD_DEDUCTION[inputs.filingStatus];
  const baseTaxable = Math.max(inputs.salary - stdDed, 0);
  let marginalRate = 0;
  for (const [threshold, rate] of BRACKETS[inputs.filingStatus]) {
    if (baseTaxable <= threshold) {
      marginalRate = rate;
      break;
    }
  }
  const totalShares = inputs.fmvAtExercise > 0 ? inputs.companyValuation / inputs.fmvAtExercise : 0;
  const isoShares = Math.floor(inputs.nsoShares * (1 + inputs.isoBonusGrant));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/30 bg-card/30 backdrop-blur sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="font-mono text-sm font-semibold tracking-tight">
              EQUITY COMP ANALYZER
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-muted-foreground font-mono">
            <span>NSO vs ISO</span>
            <span className="text-border">|</span>
            <span>2024 Tax Brackets</span>
            <span className="text-border">|</span>
            <span>AMT + NIIT + Medicare</span>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-4 py-6">
        {/* Summary bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          <SummaryCard label="Salary" value={money(inputs.salary)} />
          <SummaryCard label="Marginal Rate" value={pct(marginalRate)} />
          <SummaryCard label="NSO Grant" value={`${inputs.nsoShares.toLocaleString()} sh`} />
          <SummaryCard label="ISO Shares" value={`${isoShares.toLocaleString()} sh`} />
          <SummaryCard label="Diluted Shares" value={`${Math.round(totalShares).toLocaleString()}`} />
          <SummaryCard label="Current FMV" value={moneyPrecise(inputs.fmvAtExercise)} />
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: Input Panel */}
          <aside className="w-full lg:w-80 shrink-0">
            <InputPanel inputs={inputs} onChange={setInputs} />
          </aside>

          {/* Right: Results */}
          <main className="flex-1 min-w-0 space-y-6">
            <Tabs value={dilutedTab} onValueChange={setDilutedTab}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-medium text-foreground">Net After Tax by Exit Valuation</h2>
                <TabsList className="h-8">
                  <TabsTrigger value="diluted" className="text-xs px-3 h-7">
                    With Dilution
                  </TabsTrigger>
                  <TabsTrigger value="nodilution" className="text-xs px-3 h-7">
                    No Dilution
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="diluted" className="mt-0">
                <Card className="border-border/40 bg-card/40 backdrop-blur">
                  <CardContent className="p-4">
                    <ComparisonChart results={results} diluted={true} />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="nodilution" className="mt-0">
                <Card className="border-border/40 bg-card/40 backdrop-blur">
                  <CardContent className="p-4">
                    <ComparisonChart results={results} diluted={false} />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Comparison Table */}
            <Card className="border-border/40 bg-card/40 backdrop-blur">
              <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">
                    NSO vs ISO Head-to-Head
                  </CardTitle>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    Click a row to see details
                  </span>
                </div>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <ComparisonTable
                  results={results}
                  diluted={diluted}
                  selectedExit={selectedExit}
                  onSelectExit={setSelectedExit}
                />
              </CardContent>
            </Card>

            {/* Detail Breakdown */}
            {selectedResult && (
              <DetailBreakdown result={selectedResult} diluted={diluted} />
            )}

            {/* Notes */}
            <div className="text-[11px] text-muted-foreground/60 font-mono space-y-1 pb-8">
              <p>Tax computed using 2024 federal brackets. LTCG graduated 0%/15%/20% stacked on ordinary income.</p>
              <p>AMT uses real exemption and phaseout rules. NIIT (3.8%) applies when MAGI exceeds threshold.</p>
              <p>ISO assumes qualifying disposition (held &gt;1yr from exercise, &gt;2yrs from grant).</p>
              <p>83(b) must be filed within 30 days of exercise. This is a simplified model — consult a tax professional.</p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card/40 border border-border/30 rounded-lg px-3 py-2">
      <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className="font-mono text-sm font-medium text-foreground mt-0.5">{value}</div>
    </div>
  );
}
