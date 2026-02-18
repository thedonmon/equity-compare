import { FilingStatus } from './types';
import {
  BRACKETS, LTCG_BRACKETS, AMT_EXEMPTION, AMT_PHASEOUT_START,
  AMT_28_THRESHOLD, NIIT_THRESHOLD, ADDL_MEDICARE_THRESHOLD,
} from './tax-constants';

export function federalIncomeTax(taxableIncome: number, fs: FilingStatus): number {
  let tax = 0;
  let prev = 0;
  for (const [threshold, rate] of BRACKETS[fs]) {
    if (taxableIncome <= prev) break;
    tax += (Math.min(taxableIncome, threshold) - prev) * rate;
    prev = threshold;
  }
  return tax;
}

export function marginalFederalTax(baseTaxable: number, additional: number, fs: FilingStatus): number {
  return federalIncomeTax(baseTaxable + additional, fs) - federalIncomeTax(baseTaxable, fs);
}

export function federalLtcgTax(ordinaryTaxable: number, ltcg: number, fs: FilingStatus): number {
  let tax = 0;
  let remaining = ltcg;
  let current = ordinaryTaxable;
  for (const [threshold, rate] of LTCG_BRACKETS[fs]) {
    if (remaining <= 0) break;
    if (current >= threshold) continue;
    const room = threshold - current;
    const taxable = Math.min(remaining, room);
    tax += taxable * rate;
    remaining -= taxable;
    current += taxable;
  }
  return tax;
}

export function incrementalMedicare(totalWages: number, salary: number, fs: FilingStatus): number {
  const threshold = ADDL_MEDICARE_THRESHOLD[fs];
  const base = (totalWages - salary) * 0.0145;
  const addl = Math.max(totalWages - threshold, 0) * 0.009
    - Math.max(salary - threshold, 0) * 0.009;
  return base + addl;
}

export function niitTax(investmentIncome: number, magi: number, fs: FilingStatus): number {
  const threshold = NIIT_THRESHOLD[fs];
  if (magi <= threshold) return 0;
  return 0.038 * Math.min(investmentIncome, magi - threshold);
}

export function tentativeMinTaxOrdinary(amti: number, fs: FilingStatus): number {
  const exemption = AMT_EXEMPTION[fs];
  const phaseoutStart = AMT_PHASEOUT_START[fs];
  const phaseout = Math.max(0, (amti - phaseoutStart) * 0.25);
  const effectiveExemption = Math.max(0, exemption - phaseout);
  const amtBase = Math.max(0, amti - effectiveExemption);

  if (amtBase <= AMT_28_THRESHOLD) {
    return amtBase * 0.26;
  }
  return AMT_28_THRESHOLD * 0.26 + (amtBase - AMT_28_THRESHOLD) * 0.28;
}
