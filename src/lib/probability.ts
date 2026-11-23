import { DistributionId, ParamValues, computeCdf, computeQuantile } from './distributions';
import { CalcMode, DistributionType } from '../types/distribution';

export interface ProbabilityResult {
  probability: number;
  notation: string;
  rCode: string;
  explanation: string;
}

/**
 * Compute interval or tail probability and generate corresponding R code
 */
export function calculateProbability(
  id: DistributionId,
  type: DistributionType,
  params: ParamValues,
  mode: CalcMode,
  lower: number,
  upper: number,
  quantileThreshold: number
): ProbabilityResult {
  if (mode === 'quantile') {
    const qValue = computeQuantile(id, quantileThreshold, params);
    const rCode = generateQuantileRCode(id, params, quantileThreshold, qValue);
    const roundedQ = Number.isInteger(qValue) ? qValue : Number(qValue.toFixed(4));
    return {
      probability: quantileThreshold,
      notation: `P(X ≤ ${roundedQ}) = ${quantileThreshold}`,
      rCode,
      explanation: `Finds the cut-off value x such that the cumulative probability P(X ≤ x) is exactly ${quantileThreshold} (the ${Math.round(quantileThreshold * 100)}th percentile).`,
    };
  }

  let prob = 0;
  let notation = '';
  let rCode = '';
  let explanation = '';

  if (type === 'continuous') {
    if (mode === 'leftTail') {
      prob = computeCdf(id, upper, params);
      notation = `P(X ≤ ${upper}) = ${prob.toFixed(4)}`;
      rCode = generateContinuousTailRCode(id, params, upper, true);
      explanation = `Calculates cumulative probability from the left up to x = ${upper} using the cumulative distribution function (CDF).`;
    } else if (mode === 'rightTail') {
      prob = 1 - computeCdf(id, lower, params);
      notation = `P(X ≥ ${lower}) = ${prob.toFixed(4)}`;
      rCode = generateContinuousTailRCode(id, params, lower, false);
      explanation = `Calculates survival probability in the right tail from x = ${lower} upwards.`;
    } else {
      // interval
      const cdfUpper = computeCdf(id, upper, params);
      const cdfLower = computeCdf(id, lower, params);
      prob = Math.max(0, cdfUpper - cdfLower);
      notation = `P(${lower} ≤ X ≤ ${upper}) = ${prob.toFixed(4)}`;
      rCode = generateContinuousIntervalRCode(id, params, lower, upper);
      explanation = `Calculates the area under the curve between ${lower} and ${upper} by subtracting F(${lower}) from F(${upper}).`;
    }
  } else {
    // Discrete
    const roundLower = Math.ceil(lower);
    const roundUpper = Math.floor(upper);

    if (mode === 'leftTail') {
      prob = computeCdf(id, roundUpper, params);
      notation = `P(X ≤ ${roundUpper}) = ${prob.toFixed(4)}`;
      rCode = generateDiscreteTailRCode(id, params, roundUpper, true);
      explanation = `Sums the discrete probability mass values for all integer outcomes k ≤ ${roundUpper}.`;
    } else if (mode === 'rightTail') {
      prob = 1 - computeCdf(id, roundLower - 1, params);
      notation = `P(X ≥ ${roundLower}) = ${prob.toFixed(4)}`;
      rCode = generateDiscreteTailRCode(id, params, roundLower, false);
      explanation = `Sums discrete probability mass for all integer outcomes k ≥ ${roundLower} (1 - P(X ≤ ${roundLower - 1})).`;
    } else {
      // interval
      if (roundUpper < roundLower) {
        prob = 0;
      } else {
        const cdfUpper = computeCdf(id, roundUpper, params);
        const cdfLower = computeCdf(id, roundLower - 1, params);
        prob = Math.max(0, cdfUpper - cdfLower);
      }
      notation = `P(${roundLower} ≤ X ≤ ${roundUpper}) = ${prob.toFixed(4)}`;
      rCode = generateDiscreteIntervalRCode(id, params, roundLower, roundUpper);
      explanation = `For discrete variables, P(${roundLower} ≤ X ≤ ${roundUpper}) is computed as P(X ≤ ${roundUpper}) - P(X ≤ ${roundLower - 1}).`;
    }
  }

  // Ensure probability stays within [0, 1]
  prob = Math.max(0, Math.min(1, prob));

  return {
    probability: prob,
    notation,
    rCode,
    explanation,
  };
}

function generateContinuousIntervalRCode(
  id: DistributionId,
  params: ParamValues,
  lower: number,
  upper: number
): string {
  switch (id) {
    case 'normal': {
      const { mean = 0, sd = 1 } = params;
      return `# Compute P(${lower} <= X <= ${upper}) for Normal(mu=${mean}, sd=${sd})\n` +
        `pnorm(${upper}, mean = ${mean}, sd = ${sd}) - pnorm(${lower}, mean = ${mean}, sd = ${sd})`;
    }
    case 'exponential': {
      const { rate = 1 } = params;
      return `# Compute P(${lower} <= X <= ${upper}) for Exponential(rate=${rate})\n` +
        `pexp(${upper}, rate = ${rate}) - pexp(${lower}, rate = ${rate})`;
    }
    case 'uniform_continuous': {
      const { a = 0, b = 10 } = params;
      return `# Compute P(${lower} <= X <= ${upper}) for Uniform(min=${a}, max=${b})\n` +
        `punif(${upper}, min = ${a}, max = ${b}) - punif(${lower}, min = ${a}, max = ${b})`;
    }
    case 'gamma': {
      const { shape = 2, rate = 1 } = params;
      return `# Compute P(${lower} <= X <= ${upper}) for Gamma(shape=${shape}, rate=${rate})\n` +
        `pgamma(${upper}, shape = ${shape}, rate = ${rate}) - pgamma(${lower}, shape = ${shape}, rate = ${rate})`;
    }
    default:
      return '';
  }
}

function generateContinuousTailRCode(
  id: DistributionId,
  params: ParamValues,
  bound: number,
  isLeftTail: boolean
): string {
  const tailArg = isLeftTail ? '' : ', lower.tail = FALSE';
  const sym = isLeftTail ? '<=' : '>=';
  switch (id) {
    case 'normal': {
      const { mean = 0, sd = 1 } = params;
      return `# Compute P(X ${sym} ${bound}) for Normal(mu=${mean}, sd=${sd})\n` +
        `pnorm(${bound}, mean = ${mean}, sd = ${sd}${tailArg})`;
    }
    case 'exponential': {
      const { rate = 1 } = params;
      return `# Compute P(X ${sym} ${bound}) for Exponential(rate=${rate})\n` +
        `pexp(${bound}, rate = ${rate}${tailArg})`;
    }
    case 'uniform_continuous': {
      const { a = 0, b = 10 } = params;
      return `# Compute P(X ${sym} ${bound}) for Uniform(min=${a}, max=${b})\n` +
        `punif(${bound}, min = ${a}, max = ${b}${tailArg})`;
    }
    case 'gamma': {
      const { shape = 2, rate = 1 } = params;
      return `# Compute P(X ${sym} ${bound}) for Gamma(shape=${shape}, rate=${rate})\n` +
        `pgamma(${bound}, shape = ${shape}, rate = ${rate}${tailArg})`;
    }
    default:
      return '';
  }
}

function generateDiscreteIntervalRCode(
  id: DistributionId,
  params: ParamValues,
  lower: number,
  upper: number
): string {
  const lowerMinus1 = lower - 1;
  switch (id) {
    case 'bernoulli': {
      const { p = 0.5 } = params;
      return `# Bernoulli is Binomial with size = 1\n` +
        `# Compute P(${lower} <= X <= ${upper}) for Bernoulli(p=${p})\n` +
        `pbinom(${upper}, size = 1, prob = ${p}) - pbinom(${lowerMinus1}, size = 1, prob = ${p})`;
    }
    case 'binomial': {
      const { n = 10, p = 0.5 } = params;
      return `# Compute P(${lower} <= X <= ${upper}) for Binomial(n=${n}, p=${p})\n` +
        `# Subtract P(X <= ${lowerMinus1}) from P(X <= ${upper})\n` +
        `pbinom(${upper}, size = ${n}, prob = ${p}) - pbinom(${lowerMinus1}, size = ${n}, prob = ${p})`;
    }
    case 'poisson': {
      const { lambda = 4 } = params;
      return `# Compute P(${lower} <= X <= ${upper}) for Poisson(lambda=${lambda})\n` +
        `ppois(${upper}, lambda = ${lambda}) - ppois(${lowerMinus1}, lambda = ${lambda})`;
    }
    case 'negative_binomial': {
      const { r = 5, p = 0.5 } = params;
      return `# R models number of failures before ${r} successes: dnbinom/pnbinom\n` +
        `# Compute P(${lower} <= X <= ${upper}) for NegBinom(size=${r}, prob=${p})\n` +
        `pnbinom(${upper}, size = ${r}, prob = ${p}) - pnbinom(${lowerMinus1}, size = ${r}, prob = ${p})`;
    }
    case 'geometric': {
      const { p = 0.3 } = params;
      return `# R models number of failures before 1st success: dgeom/pgeom\n` +
        `# Compute P(${lower} <= X <= ${upper}) for Geometric(p=${p})\n` +
        `pgeom(${upper}, prob = ${p}) - pgeom(${lowerMinus1}, prob = ${p})`;
    }
    case 'uniform_discrete': {
      const { a = 1, b = 6 } = params;
      return `# Discrete Uniform on integers ${a} to ${b}\n` +
        `# Count matching integers in [${lower}, ${upper}] over total outcomes (${b - a + 1})\n` +
        `sum((${a}:${b} >= ${lower}) & (${a}:${b} <= ${upper})) / length(${a}:${b})`;
    }
    default:
      return '';
  }
}

function generateDiscreteTailRCode(
  id: DistributionId,
  params: ParamValues,
  bound: number,
  isLeftTail: boolean
): string {
  const sym = isLeftTail ? '<=' : '>=';
  switch (id) {
    case 'bernoulli': {
      const { p = 0.5 } = params;
      if (isLeftTail) {
        return `# Compute P(X <= ${bound}) for Bernoulli(p=${p})\n` +
          `pbinom(${bound}, size = 1, prob = ${p})`;
      } else {
        return `# Compute P(X >= ${bound}) for Bernoulli(p=${p})\n` +
          `1 - pbinom(${bound - 1}, size = 1, prob = ${p})`;
      }
    }
    case 'binomial': {
      const { n = 10, p = 0.5 } = params;
      if (isLeftTail) {
        return `# Compute P(X <= ${bound}) for Binomial(n=${n}, p=${p})\n` +
          `pbinom(${bound}, size = ${n}, prob = ${p})`;
      } else {
        return `# Compute P(X >= ${bound}) for Binomial(n=${n}, p=${p})\n` +
          `1 - pbinom(${bound - 1}, size = ${n}, prob = ${p})  # or pbinom(${bound - 1}, size = ${n}, prob = ${p}, lower.tail = FALSE)`;
      }
    }
    case 'poisson': {
      const { lambda = 4 } = params;
      if (isLeftTail) {
        return `# Compute P(X <= ${bound}) for Poisson(lambda=${lambda})\n` +
          `ppois(${bound}, lambda = ${lambda})`;
      } else {
        return `# Compute P(X >= ${bound}) for Poisson(lambda=${lambda})\n` +
          `1 - ppois(${bound - 1}, lambda = ${lambda})`;
      }
    }
    case 'negative_binomial': {
      const { r = 5, p = 0.5 } = params;
      if (isLeftTail) {
        return `# Compute P(X <= ${bound}) for NegBinom(size=${r}, prob=${p})\n` +
          `pnbinom(${bound}, size = ${r}, prob = ${p})`;
      } else {
        return `# Compute P(X >= ${bound}) for NegBinom(size=${r}, prob=${p})\n` +
          `1 - pnbinom(${bound - 1}, size = ${r}, prob = ${p})`;
      }
    }
    case 'geometric': {
      const { p = 0.3 } = params;
      if (isLeftTail) {
        return `# Compute P(X <= ${bound}) for Geometric(p=${p})\n` +
          `pgeom(${bound}, prob = ${p})`;
      } else {
        return `# Compute P(X >= ${bound}) for Geometric(p=${p})\n` +
          `1 - pgeom(${bound - 1}, prob = ${p})`;
      }
    }
    case 'uniform_discrete': {
      const { a = 1, b = 6 } = params;
      return `# Discrete Uniform on integers ${a} to ${b}\n` +
        `mean((${a}:${b}) ${sym} ${bound})`;
    }
    default:
      return '';
  }
}

function generateQuantileRCode(
  id: DistributionId,
  params: ParamValues,
  prob: number,
  resultVal: number
): string {
  switch (id) {
    case 'normal': {
      const { mean = 0, sd = 1 } = params;
      return `# Find x such that P(X <= x) = ${prob} for Normal(mu=${mean}, sd=${sd})\n` +
        `qnorm(${prob}, mean = ${mean}, sd = ${sd})  # Output: ${resultVal.toFixed(4)}`;
    }
    case 'exponential': {
      const { rate = 1 } = params;
      return `# Find x such that P(X <= x) = ${prob} for Exponential(rate=${rate})\n` +
        `qexp(${prob}, rate = ${rate})  # Output: ${resultVal.toFixed(4)}`;
    }
    case 'uniform_continuous': {
      const { a = 0, b = 10 } = params;
      return `# Find x such that P(X <= x) = ${prob} for Uniform(min=${a}, max=${b})\n` +
        `qunif(${prob}, min = ${a}, max = ${b})  # Output: ${resultVal.toFixed(4)}`;
    }
    case 'gamma': {
      const { shape = 2, rate = 1 } = params;
      return `# Find x such that P(X <= x) = ${prob} for Gamma(shape=${shape}, rate=${rate})\n` +
        `qgamma(${prob}, shape = ${shape}, rate = ${rate})  # Output: ${resultVal.toFixed(4)}`;
    }
    case 'bernoulli': {
      const { p = 0.5 } = params;
      return `# Quantile for Bernoulli(p=${p}) at probability ${prob}\n` +
        `qbinom(${prob}, size = 1, prob = ${p})  # Output: ${resultVal}`;
    }
    case 'binomial': {
      const { n = 10, p = 0.5 } = params;
      return `# Smallest integer k such that P(X <= k) >= ${prob}\n` +
        `qbinom(${prob}, size = ${n}, prob = ${p})  # Output: ${resultVal}`;
    }
    case 'poisson': {
      const { lambda = 4 } = params;
      return `# Smallest integer k such that P(X <= k) >= ${prob}\n` +
        `qpois(${prob}, lambda = ${lambda})  # Output: ${resultVal}`;
    }
    case 'negative_binomial': {
      const { r = 5, p = 0.5 } = params;
      return `# Smallest integer k such that P(X <= k) >= ${prob}\n` +
        `qnbinom(${prob}, size = ${r}, prob = ${p})  # Output: ${resultVal}`;
    }
    case 'geometric': {
      const { p = 0.3 } = params;
      return `# Smallest integer k such that P(X <= k) >= ${prob}\n` +
        `qgeom(${prob}, prob = ${p})  # Output: ${resultVal}`;
    }
    case 'uniform_discrete': {
      const { a = 1, b = 6 } = params;
      return `# Discrete uniform quantile at probability ${prob}\n` +
        `# x = a + ceiling(prob * (b - a + 1)) - 1\n` +
        `${a} + ceiling(${prob} * (${b} - ${a} + 1)) - 1  # Output: ${resultVal}`;
    }
    default:
      return '';
  }
}
