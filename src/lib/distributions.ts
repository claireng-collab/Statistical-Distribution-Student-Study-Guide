import { jStat } from 'jstat';
import { DistributionStats } from '../types/distribution';

export type DistributionId =
  | 'bernoulli'
  | 'binomial'
  | 'poisson'
  | 'negative_binomial'
  | 'geometric'
  | 'normal'
  | 'exponential'
  | 'uniform_continuous'
  | 'uniform_discrete'
  | 'gamma';

export interface ParamValues {
  [key: string]: number;
}

export interface DistributionDomain {
  min: number;
  max: number;
}

export function remapBoundsToDomain(
  bounds: { lower: number; upper: number },
  previousDomain: DistributionDomain,
  nextDomain: DistributionDomain,
  isDiscrete: boolean
): { lower: number; upper: number } {
  const previousRange = previousDomain.max - previousDomain.min;
  const nextRange = nextDomain.max - nextDomain.min;

  const remap = (value: number) => {
    const position = previousRange > 0
      ? Math.max(0, Math.min(1, (value - previousDomain.min) / previousRange))
      : 0.5;
    const mapped = nextDomain.min + position * nextRange;
    const adjusted = isDiscrete ? Math.round(mapped) : Number(mapped.toFixed(6));
    return Math.max(nextDomain.min, Math.min(nextDomain.max, adjusted));
  };

  return {
    lower: remap(bounds.lower),
    upper: remap(bounds.upper),
  };
}

/**
 * PDF / PMF computation for all 10 distributions
 */
export function computePdf(id: DistributionId, x: number, params: ParamValues): number {
  switch (id) {
    case 'bernoulli': {
      const p = params.p ?? 0.5;
      if (x === 1) return p;
      if (x === 0) return 1 - p;
      return 0;
    }
    case 'binomial': {
      const n = Math.round(params.n ?? 10);
      const p = params.p ?? 0.5;
      if (!Number.isInteger(x) || x < 0 || x > n) return 0;
      return jStat.binomial.pdf(x, n, p);
    }
    case 'poisson': {
      const lambda = params.lambda ?? 4;
      if (!Number.isInteger(x) || x < 0) return 0;
      return jStat.poisson.pdf(x, lambda);
    }
    case 'negative_binomial': {
      const r = Math.round(params.r ?? 5);
      const p = params.p ?? 0.5;
      if (!Number.isInteger(x) || x < 0) return 0;
      return jStat.negbin.pdf(x, r, p);
    }
    case 'geometric': {
      const p = params.p ?? 0.3;
      if (!Number.isInteger(x) || x < 0) return 0;
      return Math.pow(1 - p, x) * p;
    }
    case 'normal': {
      const mean = params.mean ?? 0;
      const sd = params.sd ?? 1;
      if (sd <= 0) return 0;
      return jStat.normal.pdf(x, mean, sd);
    }
    case 'exponential': {
      const rate = params.rate ?? 1;
      if (rate <= 0 || x < 0) return 0;
      return jStat.exponential.pdf(x, rate);
    }
    case 'uniform_continuous': {
      const a = params.a ?? 0;
      const b = params.b ?? 10;
      if (b <= a || x < a || x > b) return 0;
      return 1 / (b - a);
    }
    case 'uniform_discrete': {
      const a = Math.round(params.a ?? 1);
      const b = Math.round(params.b ?? 6);
      if (b < a || !Number.isInteger(x) || x < a || x > b) return 0;
      return 1 / (b - a + 1);
    }
    case 'gamma': {
      const shape = params.shape ?? 2;
      const rate = params.rate ?? 1;
      if (shape <= 0 || rate <= 0 || x <= 0) return 0;
      // jStat gamma expects scale = 1 / rate
      return jStat.gamma.pdf(x, shape, 1 / rate);
    }
    default:
      return 0;
  }
}

/**
 * CDF computation for all 10 distributions
 */
export function computeCdf(id: DistributionId, x: number, params: ParamValues): number {
  switch (id) {
    case 'bernoulli': {
      const p = params.p ?? 0.5;
      if (x < 0) return 0;
      if (x < 1) return 1 - p;
      return 1;
    }
    case 'binomial': {
      const n = Math.round(params.n ?? 10);
      const p = params.p ?? 0.5;
      if (x < 0) return 0;
      if (x >= n) return 1;
      return jStat.binomial.cdf(Math.floor(x), n, p);
    }
    case 'poisson': {
      const lambda = params.lambda ?? 4;
      if (x < 0) return 0;
      return jStat.poisson.cdf(Math.floor(x), lambda);
    }
    case 'negative_binomial': {
      const r = Math.round(params.r ?? 5);
      const p = params.p ?? 0.5;
      if (x < 0) return 0;
      return jStat.negbin.cdf(Math.floor(x), r, p);
    }
    case 'geometric': {
      const p = params.p ?? 0.3;
      if (x < 0) return 0;
      const k = Math.floor(x);
      return 1 - Math.pow(1 - p, k + 1);
    }
    case 'normal': {
      const mean = params.mean ?? 0;
      const sd = params.sd ?? 1;
      if (sd <= 0) return 0;
      return jStat.normal.cdf(x, mean, sd);
    }
    case 'exponential': {
      const rate = params.rate ?? 1;
      if (rate <= 0 || x <= 0) return 0;
      return jStat.exponential.cdf(x, rate);
    }
    case 'uniform_continuous': {
      const a = params.a ?? 0;
      const b = params.b ?? 10;
      if (b <= a) return 0;
      if (x < a) return 0;
      if (x > b) return 1;
      return (x - a) / (b - a);
    }
    case 'uniform_discrete': {
      const a = Math.round(params.a ?? 1);
      const b = Math.round(params.b ?? 6);
      if (b < a) return 0;
      if (x < a) return 0;
      if (x >= b) return 1;
      const k = Math.floor(x);
      return (k - a + 1) / (b - a + 1);
    }
    case 'gamma': {
      const shape = params.shape ?? 2;
      const rate = params.rate ?? 1;
      if (shape <= 0 || rate <= 0 || x <= 0) return 0;
      return jStat.gamma.cdf(x, shape, 1 / rate);
    }
    default:
      return 0;
  }
}

/**
 * Quantile function (inverse CDF)
 */
export function computeQuantile(id: DistributionId, prob: number, params: ParamValues): number {
  const q = Math.max(0.00001, Math.min(0.99999, prob));
  switch (id) {
    case 'bernoulli': {
      const p = params.p ?? 0.5;
      return q <= 1 - p ? 0 : 1;
    }
    case 'binomial': {
      const n = Math.round(params.n ?? 10);
      const p = params.p ?? 0.5;
      // Integer search
      for (let k = 0; k <= n; k++) {
        if (jStat.binomial.cdf(k, n, p) >= q) return k;
      }
      return n;
    }
    case 'poisson': {
      const lambda = params.lambda ?? 4;
      const maxK = Math.max(50, Math.ceil(lambda + 6 * Math.sqrt(lambda)));
      for (let k = 0; k <= maxK; k++) {
        if (jStat.poisson.cdf(k, lambda) >= q) return k;
      }
      return maxK;
    }
    case 'negative_binomial': {
      const r = Math.round(params.r ?? 5);
      const p = params.p ?? 0.5;
      const mean = (r * (1 - p)) / p;
      const maxK = Math.max(100, Math.ceil(mean + 6 * Math.sqrt(mean / p)));
      for (let k = 0; k <= maxK; k++) {
        if (jStat.negbin.cdf(k, r, p) >= q) return k;
      }
      return maxK;
    }
    case 'geometric': {
      const p = params.p ?? 0.3;
      // 1 - (1-p)^(k+1) >= q => (1-p)^(k+1) <= 1-q => (k+1) ln(1-p) <= ln(1-q)
      // k+1 >= ln(1-q) / ln(1-p) => k >= ln(1-q) / ln(1-p) - 1
      const val = Math.ceil(Math.log(1 - q) / Math.log(1 - p) - 1);
      return Math.max(0, val);
    }
    case 'normal': {
      const mean = params.mean ?? 0;
      const sd = params.sd ?? 1;
      return jStat.normal.inv(q, mean, sd);
    }
    case 'exponential': {
      const rate = params.rate ?? 1;
      return -Math.log(1 - q) / rate;
    }
    case 'uniform_continuous': {
      const a = params.a ?? 0;
      const b = params.b ?? 10;
      return a + q * (b - a);
    }
    case 'uniform_discrete': {
      const a = Math.round(params.a ?? 1);
      const b = Math.round(params.b ?? 6);
      const n = b - a + 1;
      return a + Math.ceil(q * n) - 1;
    }
    case 'gamma': {
      const shape = params.shape ?? 2;
      const rate = params.rate ?? 1;
      return jStat.gamma.inv(q, shape, 1 / rate);
    }
    default:
      return 0;
  }
}

/**
 * Compute theoretical summary statistics
 */
export function computeDistributionStats(id: DistributionId, params: ParamValues): DistributionStats {
  switch (id) {
    case 'bernoulli': {
      const p = params.p ?? 0.5;
      return {
        mean: p,
        variance: p * (1 - p),
        sd: Math.sqrt(p * (1 - p)),
        support: '{0, 1}',
      };
    }
    case 'binomial': {
      const n = Math.round(params.n ?? 10);
      const p = params.p ?? 0.5;
      const mean = n * p;
      const variance = n * p * (1 - p);
      return {
        mean,
        variance,
        sd: Math.sqrt(variance),
        support: `{0, 1, ..., ${n}}`,
      };
    }
    case 'poisson': {
      const lambda = params.lambda ?? 4;
      return {
        mean: lambda,
        variance: lambda,
        sd: Math.sqrt(lambda),
        support: '{0, 1, 2, ...}',
      };
    }
    case 'negative_binomial': {
      const r = Math.round(params.r ?? 5);
      const p = params.p ?? 0.5;
      const mean = (r * (1 - p)) / p;
      const variance = (r * (1 - p)) / (p * p);
      return {
        mean,
        variance,
        sd: Math.sqrt(variance),
        support: '{0, 1, 2, ...}',
      };
    }
    case 'geometric': {
      const p = params.p ?? 0.3;
      const mean = (1 - p) / p;
      const variance = (1 - p) / (p * p);
      return {
        mean,
        variance,
        sd: Math.sqrt(variance),
        support: '{0, 1, 2, ...}',
      };
    }
    case 'normal': {
      const mean = params.mean ?? 0;
      const sd = params.sd ?? 1;
      return {
        mean,
        variance: sd * sd,
        sd,
        support: '(-∞, +∞)',
      };
    }
    case 'exponential': {
      const rate = params.rate ?? 1;
      const mean = 1 / rate;
      const variance = 1 / (rate * rate);
      return {
        mean,
        variance,
        sd: Math.sqrt(variance),
        support: '[0, +∞)',
      };
    }
    case 'uniform_continuous': {
      const a = params.a ?? 0;
      const b = params.b ?? 10;
      const mean = (a + b) / 2;
      const variance = Math.pow(b - a, 2) / 12;
      return {
        mean,
        variance,
        sd: Math.sqrt(variance),
        support: `[${a}, ${b}]`,
      };
    }
    case 'uniform_discrete': {
      const a = Math.round(params.a ?? 1);
      const b = Math.round(params.b ?? 6);
      const n = b - a + 1;
      const mean = (a + b) / 2;
      const variance = (n * n - 1) / 12;
      return {
        mean,
        variance,
        sd: Math.sqrt(variance),
        support: `{${a}, ${a + 1}, ..., ${b}}`,
      };
    }
    case 'gamma': {
      const shape = params.shape ?? 2;
      const rate = params.rate ?? 1;
      const mean = shape / rate;
      const variance = shape / (rate * rate);
      return {
        mean,
        variance,
        sd: Math.sqrt(variance),
        support: '(0, +∞)',
      };
    }
    default:
      return { mean: 0, variance: 0, sd: 0, support: '' };
  }
}

/**
 * Determine default plotting domain for a distribution given parameters
 */
export function getDomainBounds(id: DistributionId, params: ParamValues): { min: number; max: number } {
  switch (id) {
    case 'bernoulli':
      return { min: 0, max: 1 };
    case 'binomial': {
      const n = Math.round(params.n ?? 10);
      return { min: 0, max: n };
    }
    case 'poisson': {
      const lambda = params.lambda ?? 4;
      const maxK = Math.max(12, Math.ceil(lambda + 4 * Math.sqrt(lambda)));
      return { min: 0, max: maxK };
    }
    case 'negative_binomial': {
      const r = Math.round(params.r ?? 5);
      const p = params.p ?? 0.5;
      const mean = (r * (1 - p)) / p;
      const maxK = Math.max(15, Math.ceil(mean + 3.5 * Math.sqrt(mean / p)));
      return { min: 0, max: maxK };
    }
    case 'geometric': {
      const p = params.p ?? 0.3;
      const mean = (1 - p) / p;
      const maxK = Math.max(12, Math.ceil(mean + 4 * Math.sqrt((1 - p) / (p * p))));
      return { min: 0, max: maxK };
    }
    case 'normal': {
      const mean = params.mean ?? 0;
      const sd = params.sd ?? 1;
      return { min: mean - 3.8 * sd, max: mean + 3.8 * sd };
    }
    case 'exponential': {
      const rate = params.rate ?? 1;
      return { min: 0, max: Math.max(5, 5 / rate) };
    }
    case 'uniform_continuous': {
      const a = params.a ?? 0;
      const b = params.b ?? 10;
      const margin = (b - a) * 0.15;
      return { min: a - margin, max: b + margin };
    }
    case 'uniform_discrete': {
      const a = Math.round(params.a ?? 1);
      const b = Math.round(params.b ?? 6);
      return { min: a, max: b };
    }
    case 'gamma': {
      const shape = params.shape ?? 2;
      const rate = params.rate ?? 1;
      const mean = shape / rate;
      const sd = Math.sqrt(shape) / rate;
      return { min: 0, max: Math.max(6, mean + 4 * sd) };
    }
    default:
      return { min: 0, max: 10 };
  }
}
