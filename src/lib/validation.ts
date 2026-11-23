import { DistributionId, ParamValues } from './distributions';

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  sanitized: ParamValues;
}

/**
 * Validate and sanitize parameter inputs according to distribution support/constraints
 */
export function validateParams(id: DistributionId, raw: ParamValues): ValidationResult {
  const errors: Record<string, string> = {};
  const sanitized: ParamValues = { ...raw };

  switch (id) {
    case 'bernoulli': {
      let p = raw.p ?? 0.5;
      if (p < 0 || p > 1) {
        errors.p = 'Probability p must be between 0 and 1';
        p = Math.max(0, Math.min(1, p));
      }
      sanitized.p = p;
      break;
    }
    case 'binomial': {
      let n = Math.round(raw.n ?? 10);
      let p = raw.p ?? 0.5;
      if (n < 1) {
        errors.n = 'Number of trials n must be an integer ≥ 1';
        n = 1;
      }
      if (p < 0 || p > 1) {
        errors.p = 'Success probability p must be between 0 and 1';
        p = Math.max(0, Math.min(1, p));
      }
      sanitized.n = n;
      sanitized.p = p;
      break;
    }
    case 'poisson': {
      let lambda = raw.lambda ?? 4;
      if (lambda <= 0) {
        errors.lambda = 'Rate parameter λ must be strictly positive (> 0)';
        lambda = 0.1;
      }
      sanitized.lambda = lambda;
      break;
    }
    case 'negative_binomial': {
      let r = Math.round(raw.r ?? 5);
      let p = raw.p ?? 0.5;
      if (r < 1) {
        errors.r = 'Target number of successes r must be an integer ≥ 1';
        r = 1;
      }
      if (p <= 0 || p > 1) {
        errors.p = 'Success probability p must be in (0, 1]';
        p = Math.max(0.01, Math.min(1, p));
      }
      sanitized.r = r;
      sanitized.p = p;
      break;
    }
    case 'geometric': {
      let p = raw.p ?? 0.3;
      if (p <= 0 || p > 1) {
        errors.p = 'Success probability p must be in (0, 1]';
        p = Math.max(0.01, Math.min(1, p));
      }
      sanitized.p = p;
      break;
    }
    case 'normal': {
      let mean = raw.mean ?? 0;
      let sd = raw.sd ?? 1;
      if (sd <= 0) {
        errors.sd = 'Standard deviation σ must be strictly positive (> 0)';
        sd = 0.1;
      }
      sanitized.mean = mean;
      sanitized.sd = sd;
      break;
    }
    case 'exponential': {
      let rate = raw.rate ?? 1;
      if (rate <= 0) {
        errors.rate = 'Rate parameter λ must be strictly positive (> 0)';
        rate = 0.1;
      }
      sanitized.rate = rate;
      break;
    }
    case 'uniform_continuous': {
      let a = raw.a ?? 0;
      let b = raw.b ?? 10;
      if (b <= a) {
        errors.b = 'Upper bound b must be strictly greater than lower bound a';
        b = a + 1;
      }
      sanitized.a = a;
      sanitized.b = b;
      break;
    }
    case 'uniform_discrete': {
      let a = Math.round(raw.a ?? 1);
      let b = Math.round(raw.b ?? 6);
      if (b < a) {
        errors.b = 'Upper bound b must be greater than or equal to lower bound a';
        b = a;
      }
      sanitized.a = a;
      sanitized.b = b;
      break;
    }
    case 'gamma': {
      let shape = raw.shape ?? 2;
      let rate = raw.rate ?? 1;
      if (shape <= 0) {
        errors.shape = 'Shape parameter α must be strictly positive (> 0)';
        shape = 0.1;
      }
      if (rate <= 0) {
        errors.rate = 'Rate parameter β must be strictly positive (> 0)';
        rate = 0.1;
      }
      sanitized.shape = shape;
      sanitized.rate = rate;
      break;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}
