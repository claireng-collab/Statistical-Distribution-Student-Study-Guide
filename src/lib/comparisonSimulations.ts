import { DISTRIBUTION_CATALOG } from '../data/distributionCatalog';
import {
  computeDistributionStats,
  computePdf,
  computeQuantile,
  DistributionId,
  ParamValues,
} from './distributions';

export interface SampleMeanBin {
  x: number;
  empiricalDensity: number;
  normalDensity: number;
}

export interface SampleMeanDistribution {
  bins: SampleMeanBin[];
  mean: number;
  standardError: number;
}

export interface RunningMeanPoint {
  observations: number;
  average: number;
}

export function getDefaultDistributionParams(id: DistributionId): ParamValues {
  return DISTRIBUTION_CATALOG[id].parameters.reduce<ParamValues>(
    (params, parameter) => ({ ...params, [parameter.id]: parameter.default }),
    {},
  );
}

export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleMean(
  id: DistributionId,
  sampleSize: number,
  params: ParamValues,
  random: () => number,
): number {
  let total = 0;
  for (let index = 0; index < sampleSize; index++) {
    total += computeQuantile(id, random(), params);
  }
  return total / sampleSize;
}

export function generateSampleMeanDistribution(
  id: DistributionId,
  sampleSize: number,
  params: ParamValues,
  replications = 600,
  random: () => number = Math.random,
): SampleMeanDistribution {
  if (!Number.isInteger(sampleSize) || sampleSize < 1) {
    throw new RangeError('Sample size must be a positive integer.');
  }
  if (!Number.isInteger(replications) || replications < 1) {
    throw new RangeError('Replications must be a positive integer.');
  }

  const { mean, sd } = computeDistributionStats(id, params);
  const standardError = sd / Math.sqrt(sampleSize);
  const binCount = 37;
  const range = Math.max(standardError, Number.EPSILON) * 4.5;
  const lower = mean - range;
  const upper = mean + range;
  const binWidth = (upper - lower) / binCount;
  const counts = Array.from({ length: binCount }, () => 0);

  for (let replication = 0; replication < replications; replication++) {
    const average = sampleMean(id, sampleSize, params, random);
    const binIndex = Math.floor((average - lower) / binWidth);
    if (binIndex >= 0 && binIndex < binCount) counts[binIndex]++;
  }

  const bins = counts.map((count, index) => {
    const x = lower + (index + 0.5) * binWidth;
    return {
      x,
      empiricalDensity: count / (replications * binWidth),
      normalDensity: standardError > 0
        ? computePdf('normal', x, { mean, sd: standardError })
        : 0,
    };
  });

  return { bins, mean, standardError };
}

export function generateRunningMeanData(
  id: DistributionId,
  observationCount: number,
  params: ParamValues,
  random: () => number = Math.random,
): RunningMeanPoint[] {
  if (!Number.isInteger(observationCount) || observationCount < 1) {
    throw new RangeError('Observation count must be a positive integer.');
  }

  let total = 0;
  return Array.from({ length: observationCount }, (_, index) => {
    total += computeQuantile(id, random(), params);
    return {
      observations: index + 1,
      average: total / (index + 1),
    };
  });
}

export function getMeanMatchedNegativeBinomialProbability(mean: number, size: number): number {
  if (mean <= 0 || size <= 0) {
    throw new RangeError('Mean and size must be positive.');
  }
  return size / (size + mean);
}
