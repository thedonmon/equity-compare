import { FilingStatus } from './types';

type BracketTable = Record<FilingStatus, [number, number][]>;
type ThresholdTable = Record<FilingStatus, number>;

export const BRACKETS: BracketTable = {
  single: [
    [11_600, 0.10], [47_150, 0.12], [100_525, 0.22],
    [191_950, 0.24], [243_725, 0.32], [609_350, 0.35],
    [Infinity, 0.37],
  ],
  mfj: [
    [23_200, 0.10], [94_300, 0.12], [201_050, 0.22],
    [383_900, 0.24], [487_450, 0.32], [731_200, 0.35],
    [Infinity, 0.37],
  ],
};

export const LTCG_BRACKETS: BracketTable = {
  single: [[47_025, 0.0], [518_900, 0.15], [Infinity, 0.20]],
  mfj: [[94_050, 0.0], [583_750, 0.15], [Infinity, 0.20]],
};

export const STANDARD_DEDUCTION: ThresholdTable = { single: 14_600, mfj: 29_200 };
export const AMT_EXEMPTION: ThresholdTable = { single: 85_700, mfj: 133_300 };
export const AMT_PHASEOUT_START: ThresholdTable = { single: 609_350, mfj: 1_218_700 };
export const AMT_28_THRESHOLD = 232_600;
export const NIIT_THRESHOLD: ThresholdTable = { single: 200_000, mfj: 250_000 };
export const ADDL_MEDICARE_THRESHOLD: ThresholdTable = { single: 200_000, mfj: 250_000 };
