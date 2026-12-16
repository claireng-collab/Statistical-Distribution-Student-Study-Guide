import { describe, it, expect } from 'vitest';
import { renderToString } from 'katex';
import {
  computePdf,
  computeCdf,
  computeQuantile,
  computeDistributionStats,
  remapBoundsToDomain,
  DistributionId,
} from '../lib/distributions';
import { calculateProbability } from '../lib/probability';
import { generatePlotData } from '../lib/plotting';
import { validateParams } from '../lib/validation';
import { DISTRIBUTION_CATALOG } from '../data/distributionCatalog';
import {
  createSeededRandom,
  generateRunningMeanData,
  generateSampleMeanDistribution,
  getDefaultDistributionParams,
  getMeanMatchedNegativeBinomialProbability,
} from '../lib/comparisonSimulations';

const ALL_DISTRIBUTIONS: DistributionId[] = [
  'bernoulli',
  'binomial',
  'poisson',
  'negative_binomial',
  'geometric',
  'normal',
  'exponential',
  'uniform_continuous',
  'uniform_discrete',
  'gamma',
];

describe('Statistical Engine - 10 Distributions Coverage', () => {
  it('keeps probability bounds centered on a shifted normal mean', () => {
    const bounds = remapBoundsToDomain(
      { lower: -1.1, upper: 1.1 },
      { min: -3.8, max: 3.8 },
      { min: 6.2, max: 13.8 },
      false
    );

    expect(bounds.lower).toBeGreaterThanOrEqual(6.2);
    expect(bounds.upper).toBeLessThanOrEqual(13.8);
    expect((bounds.lower + bounds.upper) / 2).toBe(10);
  });

  it('keeps remapped discrete probability bounds on integer outcomes', () => {
    const bounds = remapBoundsToDomain(
      { lower: 3, upper: 7 },
      { min: 0, max: 10 },
      { min: 0, max: 20 },
      true
    );

    expect(bounds).toEqual({ lower: 6, upper: 14 });
  });

  it('shades the full lower tail in left-tail mode', () => {
    const data = generatePlotData({
      id: 'poisson',
      type: 'discrete',
      params: { lambda: 4 },
      lowerBound: 3,
      upperBound: 6,
      calcMode: 'leftTail',
      customDomain: { min: 0, max: 10 },
    });

    expect(data.filter((point) => point.inRange).map((point) => point.x)).toEqual([
      0, 1, 2, 3, 4, 5, 6,
    ]);
  });

  it('shades the full upper tail in right-tail mode', () => {
    const data = generatePlotData({
      id: 'poisson',
      type: 'discrete',
      params: { lambda: 4 },
      lowerBound: 3,
      upperBound: 6,
      calcMode: 'rightTail',
      customDomain: { min: 0, max: 10 },
    });

    expect(data.filter((point) => point.inRange).map((point) => point.x)).toEqual([
      3, 4, 5, 6, 7, 8, 9, 10,
    ]);
  });

  it('provides CDF values for shading only within the selected continuous interval', () => {
    const data = generatePlotData({
      id: 'normal',
      type: 'continuous',
      params: { mean: 0, sd: 1 },
      lowerBound: -0.5,
      upperBound: 0.5,
      calcMode: 'interval',
      plotType: 'cdf',
      customDomain: { min: -2, max: 2 },
    });
    const selected = data.filter((point) => point.inRange);
    const unselected = data.filter((point) => !point.inRange);

    expect(selected.length).toBeGreaterThan(0);
    expect(selected.every((point) => point.shadedY === point.y)).toBe(true);
    expect(unselected.every((point) => point.shadedY === 0)).toBe(true);
  });

  it('has complete metadata for all 10 required distributions in catalog', () => {
    expect(Object.keys(DISTRIBUTION_CATALOG)).toHaveLength(10);
    ALL_DISTRIBUTIONS.forEach((id) => {
      const meta = DISTRIBUTION_CATALOG[id];
      expect(meta).toBeDefined();
      expect(meta.name).toBeTruthy();
      expect(meta.description).toBeTruthy();
      expect(meta.parameters.length).toBeGreaterThanOrEqual(1);
      expect(meta.rFunctions.density).toBeTruthy();
      expect(meta.rFunctions.probability).toBeTruthy();
      expect(meta.rFunctions.quantile).toBeTruthy();
    });
  });

  it('renders each distribution and moment formula as mathematical notation', () => {
    ALL_DISTRIBUTIONS.forEach((id) => {
      const meta = DISTRIBUTION_CATALOG[id];
      [meta.pmfPdfFormula, meta.meanFormula, meta.varianceFormula].forEach((formula) => {
        expect(renderToString(formula, { displayMode: true, throwOnError: true })).toContain('katex');
      });
    });
  });

  describe('Normal Distribution', () => {
    const params = { mean: 0, sd: 1 };

    it('computes PDF and CDF accurately', () => {
      // f(0) for standard normal = 1 / sqrt(2*pi) ≈ 0.398942
      const pdf0 = computePdf('normal', 0, params);
      expect(pdf0).toBeCloseTo(0.39894, 4);

      // F(0) = 0.5
      expect(computeCdf('normal', 0, params)).toBeCloseTo(0.5, 4);

      // 68-95-99.7 rule: P(-1 <= X <= 1) ≈ 0.6827
      const prob1 = computeCdf('normal', 1, params) - computeCdf('normal', -1, params);
      expect(prob1).toBeCloseTo(0.6827, 3);
    });

    it('computes quantiles accurately', () => {
      // 97.5% quantile is ≈ 1.96
      const q = computeQuantile('normal', 0.975, params);
      expect(q).toBeCloseTo(1.95996, 3);
    });

    it('computes summary statistics', () => {
      const stats = computeDistributionStats('normal', { mean: 10, sd: 2 });
      expect(stats.mean).toBe(10);
      expect(stats.variance).toBe(4);
      expect(stats.sd).toBe(2);
    });
  });

  describe('Binomial Distribution', () => {
    const params = { n: 10, p: 0.5 };

    it('computes PMF for n=10, p=0.5', () => {
      // P(X = 5) = 252 * (0.5)^10 = 252 / 1024 ≈ 0.24609
      expect(computePdf('binomial', 5, params)).toBeCloseTo(0.24609, 4);
      // Non-integers or out-of-range returns 0
      expect(computePdf('binomial', 11, params)).toBe(0);
      expect(computePdf('binomial', 2.5, params)).toBe(0);
    });

    it('computes CDF and discrete interval probability', () => {
      const cdf5 = computeCdf('binomial', 5, params);
      expect(cdf5).toBeCloseTo(0.6230, 3);

      const res = calculateProbability('binomial', 'discrete', params, 'interval', 4, 6, 0.5);
      expect(res.probability).toBeGreaterThan(0);
      expect(res.probability).toBeLessThan(1);
      expect(res.rCode).toContain('pbinom');
    });

    it('computes stats correctly', () => {
      const stats = computeDistributionStats('binomial', { n: 20, p: 0.3 });
      expect(stats.mean).toBeCloseTo(6.0, 5);
      expect(stats.variance).toBeCloseTo(4.2, 5);
    });
  });

  describe('Poisson Distribution', () => {
    const params = { lambda: 4 };

    it('satisfies mean = variance property', () => {
      const stats = computeDistributionStats('poisson', params);
      expect(stats.mean).toBe(4);
      expect(stats.variance).toBe(4);
      expect(stats.sd).toBe(2);
    });

    it('computes PMF for lambda = 4', () => {
      // P(X = 4) = 4^4 * e^-4 / 24 ≈ 0.195367
      expect(computePdf('poisson', 4, params)).toBeCloseTo(0.19537, 4);
    });
  });

  describe('Negative Binomial & Geometric Distributions', () => {
    it('computes Geometric under R failure convention', () => {
      const p = 0.3;
      // P(X = 0) = p = 0.3
      expect(computePdf('geometric', 0, { p })).toBeCloseTo(0.3, 5);
      // P(X = 1) = (1-p)*p = 0.21
      expect(computePdf('geometric', 1, { p })).toBeCloseTo(0.21, 5);
      // Mean = (1-p)/p = 0.7 / 0.3 ≈ 2.333
      const stats = computeDistributionStats('geometric', { p });
      expect(stats.mean).toBeCloseTo(2.333, 2);
    });

    it('computes Negative Binomial PMF matching R dnbinom', () => {
      // dnbinom(2, size=5, prob=0.5) = 15/128 = 0.1171875
      expect(computePdf('negative_binomial', 2, { r: 5, p: 0.5 })).toBeCloseTo(0.1171875, 6);
    });
  });

  describe('Exponential & Gamma Distributions', () => {
    it('computes Exponential PDF and CDF', () => {
      const params = { rate: 2 };
      // f(0) = 2, f(1) = 2*e^-2 ≈ 0.27067
      expect(computePdf('exponential', 0, params)).toBe(2);
      expect(computePdf('exponential', 1, params)).toBeCloseTo(0.27067, 4);
      // F(1) = 1 - e^-2 ≈ 0.86466
      expect(computeCdf('exponential', 1, params)).toBeCloseTo(0.86466, 4);
    });

    it('computes Gamma with shape and rate matching R dgamma', () => {
      // dgamma(1, shape = 2, rate = 2) = 4 * 1 * e^-2 ≈ 0.54134
      expect(computePdf('gamma', 1, { shape: 2, rate: 2 })).toBeCloseTo(0.54134, 4);
      const stats = computeDistributionStats('gamma', { shape: 3, rate: 1.5 });
      expect(stats.mean).toBe(2); // 3 / 1.5
      expect(stats.variance).toBeCloseTo(3 / (1.5 * 1.5), 4);
    });
  });

  describe('Uniform Distributions (Continuous & Discrete)', () => {
    it('computes Uniform continuous', () => {
      const params = { a: 2, b: 6 };
      expect(computePdf('uniform_continuous', 4, params)).toBe(0.25);
      expect(computeCdf('uniform_continuous', 4, params)).toBe(0.5);
      const stats = computeDistributionStats('uniform_continuous', params);
      expect(stats.mean).toBe(4);
      expect(stats.variance).toBeCloseTo(16 / 12, 4);
    });

    it('computes Uniform discrete', () => {
      const params = { a: 1, b: 6 };
      expect(computePdf('uniform_discrete', 3, params)).toBeCloseTo(1 / 6, 5);
      expect(computeCdf('uniform_discrete', 3, params)).toBeCloseTo(0.5, 5);
    });
  });

  describe('Interval Probability & R Code Generator', () => {
    it('satisfies 0 <= probability <= 1 across all distributions', () => {
      ALL_DISTRIBUTIONS.forEach((id) => {
        const meta = DISTRIBUTION_CATALOG[id];
        const defaultParams = meta.parameters.reduce((acc, p) => ({ ...acc, [p.id]: p.default }), {});
        const res = calculateProbability(id, meta.type, defaultParams, 'interval', 1, 3, 0.5);
        expect(res.probability).toBeGreaterThanOrEqual(0);
        expect(res.probability).toBeLessThanOrEqual(1);
        expect(res.rCode.length).toBeGreaterThan(5);
      });
    });
  });

  describe('Parameter Validation', () => {
    it('detects and sanitizes invalid parameters', () => {
      // Normal with negative SD
      const normVal = validateParams('normal', { mean: 0, sd: -2 });
      expect(normVal.isValid).toBe(false);
      expect(normVal.sanitized.sd).toBeGreaterThan(0);

      // Uniform with b <= a
      const unifVal = validateParams('uniform_continuous', { a: 10, b: 5 });
      expect(unifVal.isValid).toBe(false);
      expect(unifVal.sanitized.b).toBeGreaterThan(unifVal.sanitized.a);

      // Poisson with lambda <= 0
      const poisVal = validateParams('poisson', { lambda: -1 });
      expect(poisVal.isValid).toBe(false);
      expect(poisVal.sanitized.lambda).toBeGreaterThan(0);
    });
  });

  describe('Comparison simulations', () => {
    it('creates a sample-mean histogram and normal overlay for every distribution', () => {
      ALL_DISTRIBUTIONS.forEach((id) => {
        const simulation = generateSampleMeanDistribution(
          id,
          4,
          getDefaultDistributionParams(id),
          100,
          createSeededRandom(42),
        );

        expect(simulation.bins).toHaveLength(37);
        expect(simulation.bins.every((bin) => (
          Number.isFinite(bin.empiricalDensity) && Number.isFinite(bin.normalDensity)
        ))).toBe(true);
        expect(simulation.mean).toBeGreaterThanOrEqual(0);
      });
    });

    it('generates repeatable running averages from a seeded simulation', () => {
      const params = getDefaultDistributionParams('exponential');
      const firstRun = generateRunningMeanData('exponential', 20, params, createSeededRandom(7));
      const secondRun = generateRunningMeanData('exponential', 20, params, createSeededRandom(7));

      expect(firstRun).toEqual(secondRun);
      expect(firstRun).toHaveLength(20);
      expect(firstRun[0].observations).toBe(1);
      expect(firstRun[19].observations).toBe(20);
    });

    it('chooses a negative-binomial probability that preserves the Poisson mean', () => {
      const poissonMean = 6;
      const size = 4;
      const probability = getMeanMatchedNegativeBinomialProbability(poissonMean, size);

      expect((size * (1 - probability)) / probability).toBeCloseTo(poissonMean);
    });
  });
});
