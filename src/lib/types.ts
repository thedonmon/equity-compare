export type FilingStatus = 'single' | 'mfj';

export interface FutureRound {
  valuation: number;
  dilutionPct: number;
}

export interface VestEvent {
  month: number;
  fraction: number;
  fmv: number;
}

export interface ScenarioInputs {
  salary: number;
  filingStatus: FilingStatus;
  stateTaxRate: number;
  nsoShares: number;
  nsoStrike: number;
  isoStrike: number;
  isoBonusGrant: number;
  cliffMonths: number;
  cliffSharesPct: number;
  vestMonths: number;
  fmvAtExercise: number;
  monthlyGrowth: number;
  companyValuation: number;
  futureRounds: FutureRound[];
  exitValuations: number[];
}

export interface ScenarioResult {
  shares: number;
  strike: number;
  gross: number;
  exerciseCost: number;
  ordinaryIncome: number;
  taxExercise: number;
  capitalGain: number;
  taxSale: number;
  amtPreference: number;
  amtTaxPaid: number;
  amtCreditRecovered: number;
  netAmtCost: number;
  totalTax: number;
  net: number;
  upfrontCash: number;
}

export interface ExitResult {
  exitValuation: number;
  exitPrice: number;
  dilutedExitPrice: number;
  retention: number;
  nsoVest: ScenarioResult;
  nso83b: ScenarioResult;
  isoVest: ScenarioResult;
  isoEarly: ScenarioResult;
  nsoVestNoDil: ScenarioResult;
  nso83bNoDil: ScenarioResult;
  isoVestNoDil: ScenarioResult;
  isoEarlyNoDil: ScenarioResult;
}
