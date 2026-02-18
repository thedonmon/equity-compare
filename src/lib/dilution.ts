import { FutureRound, VestEvent } from './types';

export function dilutedExitPrice(
  exitVal: number,
  totalShares: number,
  futureRounds: FutureRound[],
): { price: number; retention: number } {
  let retention = 1.0;
  for (const round of futureRounds) {
    if (round.valuation < exitVal) {
      retention *= (1 - round.dilutionPct);
    }
  }
  return {
    price: (exitVal * retention) / totalShares,
    retention,
  };
}

export function buildVestSchedule(
  cliffMonths: number,
  cliffSharesPct: number,
  vestMonths: number,
  fmvAtExercise: number,
  monthlyGrowth: number,
): VestEvent[] {
  const events: VestEvent[] = [];
  const remaining = 1.0 - cliffSharesPct;
  const monthlyAfterCliff = remaining / (vestMonths - cliffMonths);

  const fmvAtMonth = (m: number) => fmvAtExercise * Math.pow(1 + monthlyGrowth, m);

  events.push({ month: cliffMonths, fraction: cliffSharesPct, fmv: fmvAtMonth(cliffMonths) });
  for (let m = cliffMonths + 1; m <= vestMonths; m++) {
    events.push({ month: m, fraction: monthlyAfterCliff, fmv: fmvAtMonth(m) });
  }

  return events;
}
