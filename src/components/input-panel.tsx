'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ScenarioInputs, FilingStatus } from '@/lib/types';
import { money, moneyPrecise } from '@/lib/format';
import { DilutionEditor } from './dilution-editor';

interface InputPanelProps {
  inputs: ScenarioInputs;
  onChange: (inputs: ScenarioInputs) => void;
}

function NumericInput({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground uppercase tracking-wider">{label}</Label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">
            {prefix}
          </span>
        )}
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          step={step ?? 1}
          min={min}
          max={max}
          className={`font-mono text-sm h-9 ${prefix ? 'pl-7' : ''} ${suffix ? 'pr-7' : ''}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export function InputPanel({ inputs, onChange }: InputPanelProps) {
  const update = <K extends keyof ScenarioInputs>(key: K, value: ScenarioInputs[K]) => {
    onChange({ ...inputs, [key]: value });
  };

  return (
    <div className="space-y-4">
      {/* Personal */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3 pt-4 px-4">
          <CardTitle className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Personal
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Salary</Label>
              <span className="font-mono text-sm text-foreground">{money(inputs.salary)}</span>
            </div>
            <Slider
              value={[inputs.salary]}
              onValueChange={([v]) => update('salary', v)}
              min={50000}
              max={500000}
              step={5000}
              className="py-1"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Filing Status</Label>
            <Select
              value={inputs.filingStatus}
              onValueChange={(v) => update('filingStatus', v as FilingStatus)}
            >
              <SelectTrigger className="h-9 font-mono text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single</SelectItem>
                <SelectItem value="mfj">Married Filing Jointly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <NumericInput
            label="State Tax Rate"
            value={inputs.stateTaxRate * 100}
            onChange={(v) => update('stateTaxRate', v / 100)}
            suffix="%"
            step={0.1}
            min={0}
            max={15}
          />
        </CardContent>
      </Card>

      {/* Grant Details */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3 pt-4 px-4">
          <CardTitle className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Grant Details
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <NumericInput
            label="NSO Shares"
            value={inputs.nsoShares}
            onChange={(v) => update('nsoShares', v)}
            min={0}
            step={1000}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumericInput
              label="NSO Strike"
              value={inputs.nsoStrike}
              onChange={(v) => update('nsoStrike', v)}
              prefix="$"
              step={0.01}
              min={0}
            />
            <NumericInput
              label="ISO Strike"
              value={inputs.isoStrike}
              onChange={(v) => update('isoStrike', v)}
              prefix="$"
              step={0.01}
              min={0}
            />
          </div>
          <NumericInput
            label="ISO Bonus Grant"
            value={inputs.isoBonusGrant * 100}
            onChange={(v) => update('isoBonusGrant', v / 100)}
            suffix="%"
            step={1}
            min={0}
            max={50}
          />
        </CardContent>
      </Card>

      {/* Vesting */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3 pt-4 px-4">
          <CardTitle className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Vesting
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <NumericInput
              label="Cliff (months)"
              value={inputs.cliffMonths}
              onChange={(v) => update('cliffMonths', v)}
              min={0}
              max={48}
            />
            <NumericInput
              label="Cliff %"
              value={inputs.cliffSharesPct * 100}
              onChange={(v) => update('cliffSharesPct', v / 100)}
              suffix="%"
              step={5}
              min={0}
              max={100}
            />
          </div>
          <NumericInput
            label="Total Vest (months)"
            value={inputs.vestMonths}
            onChange={(v) => update('vestMonths', v)}
            min={1}
            max={60}
          />
          <Separator className="opacity-30" />
          <NumericInput
            label="Current FMV / share"
            value={inputs.fmvAtExercise}
            onChange={(v) => update('fmvAtExercise', v)}
            prefix="$"
            step={0.01}
            min={0}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Monthly Growth</Label>
              <span className="font-mono text-sm text-foreground">{(inputs.monthlyGrowth * 100).toFixed(1)}%</span>
            </div>
            <Slider
              value={[inputs.monthlyGrowth * 100]}
              onValueChange={([v]) => update('monthlyGrowth', v / 100)}
              min={0}
              max={10}
              step={0.1}
              className="py-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Company */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3 pt-4 px-4">
          <CardTitle className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Company
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Valuation</Label>
              <span className="font-mono text-sm text-foreground">{money(inputs.companyValuation)}</span>
            </div>
            <Slider
              value={[inputs.companyValuation]}
              onValueChange={([v]) => update('companyValuation', v)}
              min={1_000_000}
              max={500_000_000}
              step={1_000_000}
              className="py-1"
            />
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            {inputs.fmvAtExercise > 0
              ? `${(inputs.companyValuation / inputs.fmvAtExercise).toLocaleString('en-US', { maximumFractionDigits: 0 })} diluted shares`
              : '—'}
          </div>
          <div className="text-xs text-muted-foreground font-mono">
            ISO shares: {Math.floor(inputs.nsoShares * (1 + inputs.isoBonusGrant)).toLocaleString()} (
            {moneyPrecise(inputs.isoStrike)}/sh)
          </div>
        </CardContent>
      </Card>

      {/* Dilution */}
      <Card className="border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="pb-3 pt-4 px-4">
          <CardTitle className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Future Dilution Rounds
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <DilutionEditor
            rounds={inputs.futureRounds}
            onChange={(rounds) => update('futureRounds', rounds)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
