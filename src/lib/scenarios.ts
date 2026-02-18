import { FilingStatus, ScenarioResult, VestEvent } from './types';
import { STANDARD_DEDUCTION } from './tax-constants';
import {
  federalIncomeTax, marginalFederalTax, federalLtcgTax,
  incrementalMedicare, niitTax, tentativeMinTaxOrdinary,
} from './tax-helpers';

export function nsoExerciseAsVest(
  shares: number, strike: number, vestEvents: VestEvent[],
  exitPrice: number, salary: number, fs: FilingStatus, stateRate: number,
): ScenarioResult {
  const exerciseCost = shares * strike;
  const baseTaxable = Math.max(salary - STANDARD_DEDUCTION[fs], 0);

  let totalTaxExercise = 0;
  let totalOrdinary = 0;
  let totalCapGain = 0;

  const years = new Map<number, { frac: number; fmv: number }[]>();
  for (const { month, fraction, fmv } of vestEvents) {
    const yr = Math.floor((month - 1) / 12);
    if (!years.has(yr)) years.set(yr, []);
    years.get(yr)!.push({ frac: fraction, fmv });
  }

  for (const yr of [...years.keys()].sort((a, b) => a - b)) {
    let yearOrdinary = 0;
    let yearCapGain = 0;
    for (const { frac, fmv } of years.get(yr)!) {
      const trancheShares = shares * frac;
      yearOrdinary += Math.max(fmv - strike, 0) * trancheShares;
      yearCapGain += Math.max(exitPrice - fmv, 0) * trancheShares;
    }
    totalOrdinary += yearOrdinary;
    totalCapGain += yearCapGain;

    const fed = marginalFederalTax(baseTaxable, yearOrdinary, fs);
    const state = yearOrdinary * stateRate;
    const med = incrementalMedicare(salary + yearOrdinary, salary, fs);
    totalTaxExercise += fed + state + med;
  }

  const saleTaxable = baseTaxable;
  const fedLtcg = federalLtcgTax(saleTaxable, totalCapGain, fs);
  const magiSale = salary + totalCapGain;
  const niitSale = niitTax(totalCapGain, magiSale, fs);
  const taxSale = fedLtcg + niitSale;

  const gross = shares * exitPrice;
  const totalTax = totalTaxExercise + taxSale;

  return {
    shares, strike, gross, exerciseCost,
    ordinaryIncome: totalOrdinary,
    taxExercise: totalTaxExercise,
    capitalGain: totalCapGain,
    taxSale,
    amtPreference: 0, amtTaxPaid: 0, amtCreditRecovered: 0, netAmtCost: 0,
    totalTax,
    net: gross - exerciseCost - totalTax,
    upfrontCash: exerciseCost,
  };
}

export function nsoEarlyExercise(
  shares: number, strike: number, fmvNow: number,
  exitPrice: number, salary: number, fs: FilingStatus, stateRate: number,
): ScenarioResult {
  const exerciseCost = shares * strike;
  const baseTaxable = Math.max(salary - STANDARD_DEDUCTION[fs], 0);

  const ordinary = Math.max(fmvNow - strike, 0) * shares;
  const capGain = Math.max(exitPrice - fmvNow, 0) * shares;

  const fed = marginalFederalTax(baseTaxable, ordinary, fs);
  const state = ordinary * stateRate;
  const med = incrementalMedicare(salary + ordinary, salary, fs);
  const taxExercise = fed + state + med;

  const saleTaxable = baseTaxable;
  const fedLtcg = federalLtcgTax(saleTaxable, capGain, fs);
  const magiSale = salary + capGain;
  const niitSale = niitTax(capGain, magiSale, fs);
  const taxSale = fedLtcg + niitSale;

  const gross = shares * exitPrice;
  const totalTax = taxExercise + taxSale;

  return {
    shares, strike, gross, exerciseCost,
    ordinaryIncome: ordinary,
    taxExercise,
    capitalGain: capGain,
    taxSale,
    amtPreference: 0, amtTaxPaid: 0, amtCreditRecovered: 0, netAmtCost: 0,
    totalTax,
    net: gross - exerciseCost - totalTax,
    upfrontCash: exerciseCost + taxExercise,
  };
}

export function isoExerciseAsVest(
  shares: number, strike: number, vestEvents: VestEvent[],
  exitPrice: number, salary: number, fs: FilingStatus, _stateRate: number,
): ScenarioResult {
  const exerciseCost = shares * strike;
  const baseTaxable = Math.max(salary - STANDARD_DEDUCTION[fs], 0);

  let totalAmtPaid = 0;
  let totalAmtPreference = 0;

  const years = new Map<number, { frac: number; fmv: number }[]>();
  for (const { month, fraction, fmv } of vestEvents) {
    const yr = Math.floor((month - 1) / 12);
    if (!years.has(yr)) years.set(yr, []);
    years.get(yr)!.push({ frac: fraction, fmv });
  }

  for (const yr of [...years.keys()].sort((a, b) => a - b)) {
    let yearPref = 0;
    for (const { frac, fmv } of years.get(yr)!) {
      yearPref += Math.max(fmv - strike, 0) * shares * frac;
    }
    totalAmtPreference += yearPref;

    const regularTax = federalIncomeTax(baseTaxable, fs);
    const amti = baseTaxable + yearPref;
    const tentMin = tentativeMinTaxOrdinary(amti, fs);
    const amtOwed = Math.max(0, tentMin - regularTax);
    totalAmtPaid += amtOwed;
  }

  const regularLtcg = Math.max(exitPrice - strike, 0) * shares;
  const saleTaxable = baseTaxable;

  const regularTaxSale = federalIncomeTax(saleTaxable, fs)
    + federalLtcgTax(saleTaxable, regularLtcg, fs);

  let amtLtcg = 0;
  for (const { fraction, fmv } of vestEvents) {
    amtLtcg += Math.max(exitPrice - fmv, 0) * shares * fraction;
  }
  const tentMinSale = tentativeMinTaxOrdinary(saleTaxable, fs)
    + federalLtcgTax(saleTaxable, amtLtcg, fs);

  const creditHeadroom = Math.max(0, regularTaxSale - tentMinSale);
  const amtCreditRecovered = Math.min(totalAmtPaid, creditHeadroom);
  const netAmtCost = totalAmtPaid - amtCreditRecovered;

  const fedLtcg = federalLtcgTax(saleTaxable, regularLtcg, fs);
  const magiSale = salary + regularLtcg;
  const niitSale = niitTax(regularLtcg, magiSale, fs);
  const taxSale = fedLtcg + niitSale;

  const gross = shares * exitPrice;
  const totalTax = netAmtCost + taxSale;

  return {
    shares, strike, gross, exerciseCost,
    ordinaryIncome: 0, taxExercise: 0,
    capitalGain: regularLtcg, taxSale,
    amtPreference: totalAmtPreference,
    amtTaxPaid: totalAmtPaid,
    amtCreditRecovered,
    netAmtCost,
    totalTax,
    net: gross - exerciseCost - totalTax,
    upfrontCash: exerciseCost + totalAmtPaid,
  };
}

export function isoEarlyExercise(
  shares: number, strike: number, fmvNow: number,
  exitPrice: number, salary: number, fs: FilingStatus, _stateRate: number,
): ScenarioResult {
  const exerciseCost = shares * strike;
  const baseTaxable = Math.max(salary - STANDARD_DEDUCTION[fs], 0);

  const amtPreference = Math.max(fmvNow - strike, 0) * shares;
  const regularTax = federalIncomeTax(baseTaxable, fs);
  const amti = baseTaxable + amtPreference;
  const tentMin = tentativeMinTaxOrdinary(amti, fs);
  const amtPaid = Math.max(0, tentMin - regularTax);

  const regularLtcg = Math.max(exitPrice - strike, 0) * shares;
  const saleTaxable = baseTaxable;

  const regularTaxSale = federalIncomeTax(saleTaxable, fs)
    + federalLtcgTax(saleTaxable, regularLtcg, fs);

  const amtLtcg = Math.max(exitPrice - fmvNow, 0) * shares;
  const tentMinSale = tentativeMinTaxOrdinary(saleTaxable, fs)
    + federalLtcgTax(saleTaxable, amtLtcg, fs);

  const creditHeadroom = Math.max(0, regularTaxSale - tentMinSale);
  const amtCreditRecovered = Math.min(amtPaid, creditHeadroom);
  const netAmtCost = amtPaid - amtCreditRecovered;

  const fedLtcg = federalLtcgTax(saleTaxable, regularLtcg, fs);
  const magiSale = salary + regularLtcg;
  const niitSale = niitTax(regularLtcg, magiSale, fs);
  const taxSale = fedLtcg + niitSale;

  const gross = shares * exitPrice;
  const totalTax = netAmtCost + taxSale;

  return {
    shares, strike, gross, exerciseCost,
    ordinaryIncome: 0, taxExercise: 0,
    capitalGain: regularLtcg, taxSale,
    amtPreference,
    amtTaxPaid: amtPaid,
    amtCreditRecovered,
    netAmtCost,
    totalTax,
    net: gross - exerciseCost - totalTax,
    upfrontCash: exerciseCost + amtPaid,
  };
}
