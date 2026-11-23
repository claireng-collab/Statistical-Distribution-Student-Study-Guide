import { DistributionId } from '../lib/distributions';

export interface Flashcard {
  id: string;
  category: string;
  title: string;
  scenario: string;
  options: {
    id: DistributionId;
    label: string;
  }[];
  correctId: DistributionId;
  explanation: string;
  keySignals: string[];
  simulationCode: string;
}

export const FLASHCARD_BANK: Flashcard[] = [
  {
    id: 'card-1',
    category: 'Counts over a fixed interval',
    title: 'Hospital Emergency Room Arrivals',
    scenario:
      'A city emergency department tracks the number of acute heart attack admissions between 8:00 PM and 10:00 PM on weekdays. Across historical records, these events occur independently at an average rate of 3.2 admissions per two-hour window.',
    options: [
      { id: 'poisson', label: 'Poisson Distribution' },
      { id: 'binomial', label: 'Binomial Distribution' },
      { id: 'exponential', label: 'Exponential Distribution' },
      { id: 'normal', label: 'Normal Distribution' },
    ],
    correctId: 'poisson',
    explanation:
      'The outcome is a non-negative integer count of independent events occurring within a fixed continuous observation window (time interval) at a constant average rate λ = 3.2. This is the definition of a Poisson process.',
    keySignals: [
      'Counting events over a fixed time duration',
      'Constant average rate (λ = 3.2)',
      'Independent occurrences with no fixed upper ceiling n',
    ],
    simulationCode: `# Simulate 1,000 two-hour windows with average arrival rate lambda = 3.2\nsim_arrivals <- rpois(n = 1000, lambda = 3.2)\nsummary(sim_arrivals)\nmean(sim_arrivals)  # ≈ 3.2\nvar(sim_arrivals)   # ≈ 3.2 (equidispersed)`,
  },

  {
    id: 'card-2',
    category: 'Waiting times until an event',
    title: 'Customer Call Center Hold Time',
    scenario:
      'A bank monitors the continuous waiting time in minutes until an incoming caller is first answered by an available representative. Inflow calls arrive randomly with constant hazard, and the mean hold time is 4.0 minutes.',
    options: [
      { id: 'exponential', label: 'Exponential Distribution' },
      { id: 'geometric', label: 'Geometric Distribution' },
      { id: 'poisson', label: 'Poisson Distribution' },
      { id: 'uniform_continuous', label: 'Continuous Uniform Distribution' },
    ],
    correctId: 'exponential',
    explanation:
      'The variable of interest is a continuous waiting time until the first event in a Poisson point process with constant rate λ = 1/mean = 0.25 callers per minute. It possesses the memoryless property.',
    keySignals: [
      'Continuous waiting time (minutes ≥ 0)',
      'Constant arrival rate / memoryless property',
      'Right-skewed positive distribution',
    ],
    simulationCode: `# Mean hold time = 4 min -> rate lambda = 1 / 4 = 0.25\nwait_times <- rexp(n = 500, rate = 0.25)\nmean(wait_times)  # ≈ 4.0\n# Probability a caller waits longer than 6 minutes:\npexp(6, rate = 0.25, lower.tail = FALSE)  # ≈ 0.223`,
  },

  {
    id: 'card-3',
    category: 'Failures before fixed number of successes',
    title: 'Biotech Drug Candidate Screening',
    scenario:
      'A research team must identify 3 active antimicrobial peptides for synthesis. Each synthesized candidate has an independent 15% probability of demonstrating activity. The lab records how many inactive peptides they test before finding their 3rd active compound.',
    options: [
      { id: 'negative_binomial', label: 'Negative Binomial Distribution' },
      { id: 'geometric', label: 'Geometric Distribution' },
      { id: 'binomial', label: 'Binomial Distribution' },
      { id: 'poisson', label: 'Poisson Distribution' },
    ],
    correctId: 'negative_binomial',
    explanation:
      'The number of successes is fixed in advance (r = 3 active peptides), and the random variable is the count of failures (inactive compounds) observed before that r-th success is achieved, where each trial has probability p = 0.15.',
    keySignals: [
      'Target number of successes r = 3 is fixed',
      'Counting the number of failures before target success is reached',
      'Trials are independent with constant p = 0.15',
    ],
    simulationCode: `# r = 3 target successes, p = 0.15 probability of success\n# Simulating the number of failures before the 3rd success:\nfailures_screened <- rnbinom(n = 1000, size = 3, prob = 0.15)\nmean(failures_screened)  # Theoretical: 3 * (1 - 0.15) / 0.15 = 17\nquantile(failures_screened, c(0.5, 0.9))`,
  },

  {
    id: 'card-4',
    category: 'Failures before the very first success',
    title: 'First Passing Software Build',
    scenario:
      'An automated integration suite fails due to transient flakiness with probability 0.70 per run (success probability p = 0.30). A developer tracks how many consecutive failed builds occur before the build passes for the first time.',
    options: [
      { id: 'geometric', label: 'Geometric Distribution' },
      { id: 'negative_binomial', label: 'Negative Binomial Distribution' },
      { id: 'bernoulli', label: 'Bernoulli Distribution' },
      { id: 'exponential', label: 'Exponential Distribution' },
    ],
    correctId: 'geometric',
    explanation:
      'This is a count of failures before the *first* success in repeated independent Bernoulli trials (Negative Binomial with r = 1). In R, dgeom models the number of failures k = 0, 1, 2, ... before the first success.',
    keySignals: [
      'Waiting for the first (r = 1) success',
      'Discrete count of failures',
      'Independent Bernoulli trials with constant probability p = 0.30',
    ],
    simulationCode: `# Success probability p = 0.30\n# Simulating failures before the 1st successful run:\nfailed_runs <- rgeom(n = 500, prob = 0.30)\nmean(failed_runs)  # (1 - 0.3) / 0.3 = 2.33 failures\n# Probability first success occurs within 2 failures (<= 2 failures):\npgeom(2, prob = 0.30)`,
  },

  {
    id: 'card-5',
    category: 'Fixed number of trials with binary outcome',
    title: 'Clinical Trial Remission Rate',
    scenario:
      'In a Phase II oncology study, exactly 25 patients are enrolled and given an immunotherapy regimen. Each patient has an estimated 40% probability of achieving partial or complete remission, independently of the others. We record the total number of remissions.',
    options: [
      { id: 'binomial', label: 'Binomial Distribution' },
      { id: 'poisson', label: 'Poisson Distribution' },
      { id: 'bernoulli', label: 'Bernoulli Distribution' },
      { id: 'negative_binomial', label: 'Negative Binomial Distribution' },
    ],
    correctId: 'binomial',
    explanation:
      'The number of trials is fixed in advance (n = 25 patients), each trial has two possible outcomes (remission or no remission) with constant probability p = 0.40, and the trials are independent. The count of successes follows Binomial(n = 25, p = 0.40).',
    keySignals: [
      'Fixed number of trials n = 25 known in advance',
      'Binary outcomes (remission / no remission)',
      'Constant probability p = 0.40 across independent subjects',
    ],
    simulationCode: `# n = 25 patients, p = 0.40 remission probability\nremission_counts <- rbinom(n = 1000, size = 25, prob = 0.40)\nmean(remission_counts)  # n * p = 10\n# Probability of observing at least 12 remissions:\npbinom(11, size = 25, prob = 0.40, lower.tail = FALSE)`,
  },

  {
    id: 'card-6',
    category: 'Symmetric measurement error or natural variation',
    title: 'Laboratory Scale Calibration Variance',
    scenario:
      'An analytical chemistry balance weighs a certified standard 100.000 mg reference weight hundreds of times. The resulting measurement errors arise from numerous tiny additive ambient fluctuations (vibrations, thermal drift, air currents) and are symmetrically dispersed around zero.',
    options: [
      { id: 'normal', label: 'Normal Distribution' },
      { id: 'uniform_continuous', label: 'Continuous Uniform Distribution' },
      { id: 'gamma', label: 'Gamma Distribution' },
      { id: 'exponential', label: 'Exponential Distribution' },
    ],
    correctId: 'normal',
    explanation:
      'By the Central Limit Theorem, when a continuous measurement error is the sum of many independent, microscopic additive disturbances, the resulting distribution is symmetric and bell-shaped: Normal(μ = 100, σ = 0.004).',
    keySignals: [
      'Symmetric bell-shaped distribution around center',
      'Sum of many small additive errors (Central Limit Theorem)',
      'Continuous measurement unbounded in theory',
    ],
    simulationCode: `# Analytical balance: mean = 100 mg, sd = 0.004 mg\nmeasured_weights <- rnorm(n = 1000, mean = 100, sd = 0.004)\n# Percentage of measurements within ±0.008 mg (2 SDs):\npnorm(100.008, 100, 0.004) - pnorm(99.992, 100, 0.004)  # ≈ 0.9545`,
  },

  {
    id: 'card-7',
    category: 'Equally likely continuous outcomes',
    title: 'Bus Arrival Phase Shift',
    scenario:
      'A bus arrives at a stop promptly every 15 minutes on the clock (e.g., :00, :15, :30, :45). A passenger walks up to the stop at a completely uncoordinated random instant. What distribution models the exact number of minutes the passenger will wait for the next bus?',
    options: [
      { id: 'uniform_continuous', label: 'Continuous Uniform Distribution' },
      { id: 'exponential', label: 'Exponential Distribution' },
      { id: 'normal', label: 'Normal Distribution' },
      { id: 'gamma', label: 'Gamma Distribution' },
    ],
    correctId: 'uniform_continuous',
    explanation:
      'Because the arrival instant is completely uncoordinated with the fixed schedule, any waiting time between 0 and 15 minutes is equally probable. The density is flat across the interval [0, 15].',
    keySignals: [
      'Bounded continuous interval [0, 15]',
      'Every sub-interval of identical length has identical probability',
      'Flat density / maximum entropy over support',
    ],
    simulationCode: `# Uniform wait time between a = 0 and b = 15 minutes\nwait_times <- runif(n = 500, min = 0, max = 15)\nmean(wait_times)  # (0 + 15) / 2 = 7.5 min\n# Probability of waiting between 5 and 10 minutes:\npunif(10, min = 0, max = 15) - punif(5, min = 0, max = 15)  # 5/15 = 0.333`,
  },

  {
    id: 'card-8',
    category: 'Waiting time for multiple Poisson arrivals',
    title: 'Aggregate Rainfall Accumulation / Multiple Event Waiting',
    scenario:
      'In a hydrology study, a storm basin triggers an overflow alert only after it receives α = 4 storm surge pulses. Surge pulses occur according to a Poisson process with an average rate of β = 1.2 pulses per hour. We model the continuous total duration until the alert triggers.',
    options: [
      { id: 'gamma', label: 'Gamma Distribution' },
      { id: 'exponential', label: 'Exponential Distribution' },
      { id: 'poisson', label: 'Poisson Distribution' },
      { id: 'normal', label: 'Normal Distribution' },
    ],
    correctId: 'gamma',
    explanation:
      'The sum of α independent Exponential(rate = β) waiting times is distributed as Gamma(shape = α, rate = β). While Exponential models the wait for 1 event, Gamma models the continuous wait for α events (α = 4, β = 1.2).',
    keySignals: [
      'Continuous waiting time for α > 1 events',
      'Sum of independent exponential random variables',
      'Positive support (x > 0) with right-skewed shape',
    ],
    simulationCode: `# Shape alpha = 4 pulses, Rate beta = 1.2 pulses/hour\ntime_to_alert <- rgamma(n = 1000, shape = 4, rate = 1.2)\nmean(time_to_alert)  # 4 / 1.2 = 3.33 hours\n# Probability the alert takes less than 2 hours:\npgamma(2, shape = 4, rate = 1.2)`,
  },

  {
    id: 'card-9',
    category: 'Equally likely discrete outcomes',
    title: 'Randomizing Clinical Arms with a Fair Die',
    scenario:
      'In a six-arm pilot trial, an investigator rolls a standard balanced six-sided die to assign each participant to Arm 1, 2, 3, 4, 5, or 6 with strictly equal probability 1/6.',
    options: [
      { id: 'uniform_discrete', label: 'Discrete Uniform Distribution' },
      { id: 'binomial', label: 'Binomial Distribution' },
      { id: 'bernoulli', label: 'Bernoulli Distribution' },
      { id: 'uniform_continuous', label: 'Continuous Uniform Distribution' },
    ],
    correctId: 'uniform_discrete',
    explanation:
      'The random outcome is an integer from a finite set {1, 2, 3, 4, 5, 6} where each of the 6 outcomes has an identical probability of 1/6.',
    keySignals: [
      'Finite sequence of discrete integers {1, ..., 6}',
      'Each outcome has identical probability',
      'Discrete support',
    ],
    simulationCode: `# Discrete uniform roll from 1 to 6\nassignments <- sample(1:6, size = 100, replace = TRUE)\ntable(assignments) / 100`,
  },

  {
    id: 'card-10',
    category: 'Single binary trial',
    title: 'Single Quality Control Audit',
    scenario:
      'An aerospace inspector pulls a single bolt from an assembly line. It either satisfies structural tensile tolerances (coded as 1, probability 0.98) or fails tolerances (coded as 0, probability 0.02).',
    options: [
      { id: 'bernoulli', label: 'Bernoulli Distribution' },
      { id: 'binomial', label: 'Binomial Distribution' },
      { id: 'geometric', label: 'Geometric Distribution' },
      { id: 'uniform_discrete', label: 'Discrete Uniform Distribution' },
    ],
    correctId: 'bernoulli',
    explanation:
      'Only a single trial is observed with exactly two possible outcomes (0 or 1). This is the definition of a Bernoulli random variable with p = 0.98.',
    keySignals: [
      'Exactly one trial (n = 1)',
      'Binary outcome {0, 1}',
      'Probability of 1 is p = 0.98',
    ],
    simulationCode: `# Bernoulli trial with p = 0.98\nsingle_bolt <- rbinom(n = 1, size = 1, prob = 0.98)\nprint(single_bolt)`,
  },
];
