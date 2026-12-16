import { DistributionId } from '../lib/distributions';

export interface Flashcard {
  id: string;
  category: string;
  title: string;
  scenario: string;
  parameters?: Record<string, number>;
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
  {
    id: 'card-11', category: 'Fixed number of trials with binary outcome', title: 'Vaccine Seroconversion',
    scenario: 'A study enrolls 18 volunteers and records whether each develops antibodies after vaccination. The estimated probability of seroconversion is 0.72 for every volunteer.',
    parameters: { n: 18, p: 0.72 }, options: [{id:'binomial',label:'Binomial Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'bernoulli',label:'Bernoulli Distribution'},{id:'geometric',label:'Geometric Distribution'}],
    correctId:'binomial', explanation:'The outcome is the count of successes among a fixed number of independent binary trials.', keySignals:['Fixed n = 18 volunteers','Two outcomes per volunteer','Constant probability p = 0.72'],
    simulationCode:'# 18 volunteers, 72% seroconversion probability\nrbinom(n = 1000, size = 18, prob = 0.72)'
  },
  {
    id: 'card-12', category: 'Fixed number of trials with binary outcome', title: 'Free-Throw Attempts',
    scenario: 'A basketball player takes exactly 12 free throws in practice. The probability of making any one shot is 0.65, and shots are independent.',
    parameters: { n: 12, p: 0.65 }, options: [{id:'binomial',label:'Binomial Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'uniform_discrete',label:'Discrete Uniform Distribution'},{id:'normal',label:'Normal Distribution'}],
    correctId:'binomial', explanation:'A binomial random variable counts successes across a known number n of independent Bernoulli trials.', keySignals:['Exactly 12 attempts','Success/failure outcome','Constant success probability'],
    simulationCode:'# n = 12 shots, p = 0.65\nrbinom(n = 1000, size = 12, prob = 0.65)'
  },
  {
    id: 'card-13', category: 'Fixed number of trials with binary outcome', title: 'Manufacturing Inspection',
    scenario: 'A plant inspects exactly 40 circuit boards and records how many meet all specifications. Each board passes independently with probability 0.93.',
    parameters: { n: 40, p: 0.93 }, options: [{id:'binomial',label:'Binomial Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'geometric',label:'Geometric Distribution'},{id:'bernoulli',label:'Bernoulli Distribution'}],
    correctId:'binomial', explanation:'This is a count of passing boards from a fixed batch of independent two-outcome inspections.', keySignals:['Fixed batch size','Pass/fail coding','Independent equal-p trials'],
    simulationCode:'# 40 boards, p = 0.93\nrbinom(n = 1000, size = 40, prob = 0.93)'
  },
  {
    id: 'card-14', category: 'Fixed number of trials with binary outcome', title: 'Genetic Inheritance',
    scenario: 'Ten offspring are observed for the presence of a recessive trait. Each offspring has a 25% independent probability of exhibiting the trait.',
    parameters: { n: 10, p: 0.25 }, options: [{id:'binomial',label:'Binomial Distribution'},{id:'normal',label:'Normal Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'uniform_discrete',label:'Discrete Uniform Distribution'}],
    correctId:'binomial', explanation:'The number with the trait is a count of successes in ten independent binary outcomes.', keySignals:['Fixed number of offspring','Trait present or absent','Independent p = 0.25'],
    simulationCode:'# 10 offspring, p = 0.25\nrbinom(n = 1000, size = 10, prob = 0.25)'
  },
  {
    id: 'card-15', category: 'Single binary trial', title: 'Survey Response',
    scenario: 'A randomly selected household is asked one yes/no question: whether it recycles weekly. The response is modeled as yes with probability 0.58.',
    parameters: { p: 0.58 }, options: [{id:'bernoulli',label:'Bernoulli Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'}],
    correctId:'bernoulli', explanation:'A single yes/no outcome is a Bernoulli random variable.', keySignals:['Exactly one trial','Binary yes/no outcome','Probability of yes is 0.58'],
    simulationCode:'# Single Bernoulli trial with p = 0.58\nrbinom(n = 1000, size = 1, prob = 0.58)'
  },
  {
    id: 'card-16', category: 'Counts over a fixed interval', title: 'Text Messages',
    scenario: 'A support channel receives about 11 messages per hour. The count for an upcoming hour is modeled as independent events at a constant average rate.',
    parameters: { lambda: 11 }, options: [{id:'poisson',label:'Poisson Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'geometric',label:'Geometric Distribution'},{id:'normal',label:'Normal Distribution'}],
    correctId:'poisson', explanation:'A Poisson model is appropriate for event counts in a fixed interval at a constant rate.', keySignals:['Count over one hour','Constant average rate','No fixed upper bound'],
    simulationCode:'# lambda = 11 messages/hour\nrpois(n = 1000, lambda = 11)'
  },
  {
    id: 'card-17', category: 'Counts over a fixed interval', title: 'Website Broken-Link Events',
    scenario: 'A website averages 2.5 broken-link errors during each 24-hour period, with occurrences spread independently through the day.',
    parameters: { lambda: 2.5 }, options: [{id:'poisson',label:'Poisson Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'exponential',label:'Exponential Distribution'},{id:'binomial',label:'Binomial Distribution'}],
    correctId:'poisson', explanation:'Counts of independent rare events over a fixed time period follow Poisson with the observed rate.', keySignals:['Fixed 24-hour window','Constant error rate','Count with no fixed maximum'],
    simulationCode:'# lambda = 2.5 errors/day\nrpois(n = 1000, lambda = 2.5)'
  },
  {
    id: 'card-18', category: 'Counts over a fixed interval', title: 'Street Crossing Defects',
    scenario: 'Inspectors count vehicle conflicts at an intersection during 30-minute periods. Historical data show an average of 6 conflicts per period.',
    parameters: { lambda: 6 }, options: [{id:'poisson',label:'Poisson Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'uniform_discrete',label:'Discrete Uniform Distribution'},{id:'normal',label:'Normal Distribution'}],
    correctId:'poisson', explanation:'The outcome is a nonnegative event count in a fixed observation period.', keySignals:['Thirty-minute count','Independent conflicts','Constant average rate'],
    simulationCode:'# lambda = 6 conflicts/30 minutes\nrpois(n = 1000, lambda = 6)'
  },
  {
    id: 'card-19', category: 'Counts over a fixed interval', title: 'Lab Dust Particles',
    scenario: 'A clean-room monitor counts dust particles in each 1-cubic-meter air sample. The mean count is 1.8 particles per sample.',
    parameters: { lambda: 1.8 }, options: [{id:'poisson',label:'Poisson Distribution'},{id:'gamma',label:'Gamma Distribution'},{id:'normal',label:'Normal Distribution'},{id:'geometric',label:'Geometric Distribution'}],
    correctId:'poisson', explanation:'Particle counts in equal fixed volumes are classic Poisson process counts when particles occur independently.', keySignals:['Count in fixed volume','Independent locations','No fixed upper limit'],
    simulationCode:'# lambda = 1.8 particles/cubic meter\nrpois(n = 1000, lambda = 1.8)'
  },
  {
    id: 'card-20', category: 'Single binary trial', title: 'Rain Gauge Sensor Check',
    scenario: 'A rain sensor is checked once. It either reports a detectable drop (coded 1) or no drop (coded 0), with detection probability 0.72.',
    parameters: { p: 0.72 }, options: [{id:'bernoulli',label:'Bernoulli Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'geometric',label:'Geometric Distribution'}],
    correctId:'bernoulli', explanation:'A single binary sensor event is Bernoulli.', keySignals:['One check','Detect/no-detect outcome','Constant detection probability'],
    simulationCode:'# One Bernoulli trial with p = 0.72\nrbinom(n = 1000, size = 1, prob = 0.72)'
  },
  {
    id: 'card-21', category: 'Symmetric measurement error or natural variation', title: 'Human Reaction Time Residual',
    scenario: 'After adjusting for a person-specific average, small reaction-time measurement residuals are approximately symmetric and arise from many additive sources.',
    parameters: { mean: 0, sd: 25 }, options: [{id:'normal',label:'Normal Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'gamma',label:'Gamma Distribution'},{id:'exponential',label:'Exponential Distribution'}],
    correctId:'normal', explanation:'Many small additive sources often produce symmetric, bell-shaped continuous variation.', keySignals:['Bell-shaped residuals','Continuous measurements','Symmetry around a mean'],
    simulationCode:'# mean = 0 ms, sd = 25 ms\nrnorm(n = 1000, mean = 0, sd = 25)'
  },
  {
    id: 'card-22', category: 'Symmetric measurement error or natural variation', title: 'Repeated Blood Pressure',
    scenario: 'Repeated systolic blood-pressure measurements for a patient vary around 128 mmHg because of many small environmental and physiological effects.',
    parameters: { mean: 128, sd: 6 }, options: [{id:'normal',label:'Normal Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'exponential',label:'Exponential Distribution'},{id:'gamma',label:'Gamma Distribution'}],
    correctId:'normal', explanation:'A symmetric continuous measurement centered at a mean is commonly modeled with a Normal distribution.', keySignals:['Continuous measurement','Center near 128','Symmetric variation'],
    simulationCode:'# mean = 128, sd = 6\nrnorm(n = 1000, mean = 128, sd = 6)'
  },
  {
    id: 'card-23', category: 'Symmetric measurement error or natural variation', title: 'Seedling Height',
    scenario: 'A greenhouse measures the heights of mature seedlings of the same variety. The continuous heights cluster symmetrically around 32 cm.',
    parameters: { mean: 32, sd: 3.2 }, options: [{id:'normal',label:'Normal Distribution'},{id:'gamma',label:'Gamma Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'normal', explanation:'Symmetric natural variation around a mean is modeled with a Normal distribution in this scenario.', keySignals:['Continuous heights','Symmetric cluster','Averages around 32 cm'],
    simulationCode:'# mean = 32 cm, sd = 3.2 cm\nrnorm(n = 1000, mean = 32, sd = 3.2)'
  },
  {
    id: 'card-24', category: 'Symmetric measurement error or natural variation', title: 'Exam Score',
    scenario: 'A large group of similarly prepared students receives an exam score from 0 to 100. Scores are bell-shaped around a mean of 78.',
    parameters: { mean: 78, sd: 9 }, options: [{id:'normal',label:'Normal Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'gamma',label:'Gamma Distribution'}],
    correctId:'normal', explanation:'Bell-shaped aggregate measurements around a mean are represented by a Normal distribution.', keySignals:['Symmetric distribution','Large aggregate sample','Continuous score variable'],
    simulationCode:'# mean = 78, sd = 9\nrnorm(n = 1000, mean = 78, sd = 9)'
  },
  {
    id: 'card-25', category: 'Single binary trial', title: 'Machined Shaft Pass',
    scenario: 'A shaft is inspected once. It passes tolerance with probability 0.96 and fails otherwise.',
    parameters: { p: 0.96 }, options: [{id:'bernoulli',label:'Bernoulli Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'uniform_discrete',label:'Discrete Uniform Distribution'},{id:'geometric',label:'Geometric Distribution'}],
    correctId:'bernoulli', explanation:'One pass/fail inspection is a Bernoulli outcome.', keySignals:['Exactly one inspection','Pass/fail coding','Fixed p = 0.96'],
    simulationCode:'# One pass/fail trial with p = 0.96\nrbinom(n = 1000, size = 1, prob = 0.96)'
  },
  {
    id: 'card-26', category: 'Waiting times until an event', title: 'Radioactive Decay Interval',
    scenario: 'The waiting time between two independent decay events in a stable isotope sample has mean 6 seconds and no aging effect.',
    parameters: { rate: 1/6 }, options: [{id:'exponential',label:'Exponential Distribution'},{id:'gamma',label:'Gamma Distribution'},{id:'geometric',label:'Geometric Distribution'},{id:'normal',label:'Normal Distribution'}],
    correctId:'exponential', explanation:'An interarrival waiting time with a constant event rate is Exponential.', keySignals:['Continuous time','Memoryless constant hazard','Waiting for one event'],
    simulationCode:'# mean = 6 seconds, rate = 1/6\nrexp(n = 1000, rate = 1/6)'
  },
  {
    id: 'card-27', category: 'Waiting times until an event', title: 'Server Failure Time',
    scenario: 'A server failure can occur at any continuous time, with the hazard remaining constant at 0.02 failures per hour.',
    parameters: { rate: 0.02 }, options: [{id:'exponential',label:'Exponential Distribution'},{id:'normal',label:'Normal Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'}],
    correctId:'exponential', explanation:'A constant-hazard waiting time for the first failure has an Exponential distribution.', keySignals:['Time until first failure','Constant hazard','Positive continuous support'],
    simulationCode:'# rate = 0.02 failures/hour\nrexp(n = 1000, rate = 0.02)'
  },
  {
    id: 'card-28', category: 'Waiting times until an event', title: 'ATM Arrival Gap',
    scenario: 'Customers arrive at an ATM independently and randomly. The mean gap between arrivals is 3 minutes.',
    parameters: { rate: 1/3 }, options: [{id:'exponential',label:'Exponential Distribution'},{id:'geometric',label:'Geometric Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'}],
    correctId:'exponential', explanation:'The time between independent random arrivals is Exponential when the arrival rate is constant.', keySignals:['Waiting time between arrivals','Continuous minutes','Constant rate'],
    simulationCode:'# mean gap = 3 minutes\nrexp(n = 1000, rate = 1/3)'
  },
  {
    id: 'card-29', category: 'Waiting times until an event', title: 'Machine Repair',
    scenario: 'A machine fails according to a constant-risk process. The mean time to the next failure is 500 operating hours.',
    parameters: { rate: 1/500 }, options: [{id:'exponential',label:'Exponential Distribution'},{id:'gamma',label:'Gamma Distribution'},{id:'normal',label:'Normal Distribution'},{id:'binomial',label:'Binomial Distribution'}],
    correctId:'exponential', explanation:'A waiting time for one event with constant risk follows Exponential.', keySignals:['Mean waiting time','Constant hazard','No discrete trial count'],
    simulationCode:'# mean = 500 hours, rate = 1/500\nrexp(n = 1000, rate = 1/500)'
  },
  {
    id: 'card-30', category: 'Single binary trial', title: 'Customer First Purchase',
    scenario: 'A new visitor either makes a purchase during the first visit (coded 1) or does not (coded 0). The purchase probability is 0.14.',
    parameters: { p: 0.14 }, options: [{id:'bernoulli',label:'Bernoulli Distribution'},{id:'exponential',label:'Exponential Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'geometric',label:'Geometric Distribution'}],
    correctId:'bernoulli', explanation:'The outcome of one visit is a single binary Bernoulli variable.', keySignals:['One visit','Purchase/no purchase','Fixed p = 0.14'],
    simulationCode:'# One Bernoulli visit outcome with p = 0.14\nrbinom(n = 1000, size = 1, prob = 0.14)'
  },
  {
    id: 'card-31', category: 'Positive skewed time or rate processes', title: 'Insurance Claim Amount',
    scenario: 'A model describes the positive, right-skewed total cost of aggregate claims before completion. The shape parameter is 3 and rate is 0.5.',
    parameters: { shape: 3, rate: 0.5 }, options: [{id:'gamma',label:'Gamma Distribution'},{id:'exponential',label:'Exponential Distribution'},{id:'normal',label:'Normal Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'}],
    correctId:'gamma', explanation:'Gamma models positive continuous totals or waiting times for multiple events and can be right-skewed.', keySignals:['Positive continuous quantity','Right-skewed','Shape greater than 1'],
    simulationCode:'# shape = 3, rate = 0.5\nrgamma(n = 1000, shape = 3, rate = 0.5)'
  },
  {
    id: 'card-32', category: 'Positive skewed time or rate processes', title: 'Rainfall Total',
    scenario: 'Daily rainfall totals in a wet climate are positive and right-skewed, with a Gamma shape of 2 and rate of 1.25.',
    parameters: { shape: 2, rate: 1.25 }, options: [{id:'gamma',label:'Gamma Distribution'},{id:'exponential',label:'Exponential Distribution'},{id:'normal',label:'Normal Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'gamma', explanation:'Gamma is useful for positive, often skewed rainfall amounts.', keySignals:['Positive continuous amount','Right tail','Sum or accumulation process'],
    simulationCode:'# shape = 2, rate = 1.25\nrgamma(n = 1000, shape = 2, rate = 1.25)'
  },
  {
    id: 'card-33', category: 'Waiting time for multiple events', title: 'Three Network Failures',
    scenario: 'A system sends an alert after the third independent network failure. Failures occur at rate 0.4 per hour.',
    parameters: { shape: 3, rate: 0.4 }, options: [{id:'gamma',label:'Gamma Distribution'},{id:'exponential',label:'Exponential Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'gamma', explanation:'The total waiting time for a fixed number of Poisson events is Gamma.', keySignals:['Waiting for 3 events','Continuous total time','Sum of exponential waits'],
    simulationCode:'# shape = 3, rate = 0.4\nrgamma(n = 1000, shape = 3, rate = 0.4)'
  },
  {
    id: 'card-34', category: 'Positive skewed time or rate processes', title: 'Fiber Bundle Lifetimes',
    scenario: 'A reliability engineer models total cumulative stress until failure using a positive continuous Gamma process with shape 4 and rate 0.8.',
    parameters: { shape: 4, rate: 0.8 }, options: [{id:'gamma',label:'Gamma Distribution'},{id:'exponential',label:'Exponential Distribution'},{id:'normal',label:'Normal Distribution'},{id:'geometric',label:'Geometric Distribution'}],
    correctId:'gamma', explanation:'Gamma handles positive, skewed continuous lifetime-like quantities with shape flexibility.', keySignals:['Positive continuous lifetime','Accumulated stress','Right-skewed shape'],
    simulationCode:'# shape = 4, rate = 0.8\nrgamma(n = 1000, shape = 4, rate = 0.8)'
  },
  {
    id: 'card-35', category: 'Equally likely continuous outcomes', title: 'Call-Processing Queue Time',
    scenario: 'A random processing delay is equally likely anywhere between 5 and 12 minutes.',
    parameters: { a: 5, b: 12 }, options: [{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'gamma',label:'Gamma Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'normal',label:'Normal Distribution'}],
    correctId:'uniform_continuous', explanation:'Equal density across a fixed bounded interval is Continuous Uniform.', keySignals:['Flat density','Bounded [5,12] interval','No favored delay'],
    simulationCode:'# Uniform delay from 5 to 12 minutes\nrunif(n = 1000, min = 5, max = 12)'
  },
  {
    id: 'card-36', category: 'Failures before fixed number of successes', title: 'Sales Calls',
    scenario: 'A representative continues making sales calls until 5 purchases occur. Each call succeeds independently with probability 0.20.',
    parameters: { r: 5, p: 0.20 }, options: [{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'geometric',label:'Geometric Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'negative_binomial', explanation:'The variable counts failures before a fixed number r of successes is reached.', keySignals:['Fixed 5 successes','Random number of calls','Count failures before target'],
    simulationCode:'# r = 5 successes, p = 0.20\nrnbinom(n = 1000, size = 5, prob = 0.20)'
  },
  {
    id: 'card-37', category: 'Failures before fixed number of successes', title: 'Cricket Runs',
    scenario: 'A bowler records deliveries until taking 4 wickets. Any delivery is an independent wicket with probability 0.08.',
    parameters: { r: 4, p: 0.08 }, options: [{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'geometric',label:'Geometric Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'negative_binomial', explanation:'The number of non-wicket deliveries before r wickets is Negative Binomial in R convention.', keySignals:['Target r = 4 wickets','Failures before target','Independent constant p'],
    simulationCode:'# r = 4, p = 0.08\nrnbinom(n = 1000, size = 4, prob = 0.08)'
  },
  {
    id: 'card-38', category: 'Failures before fixed number of successes', title: 'Job Interviews',
    scenario: 'A student attends interviews until receiving 3 job offers. Each interview independently yields an offer with probability 0.10.',
    parameters: { r: 3, p: 0.10 }, options: [{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'geometric',label:'Geometric Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'exponential',label:'Exponential Distribution'}],
    correctId:'negative_binomial', explanation:'Three fixed successes are required, so the random number of prior failures is Negative Binomial.', keySignals:['Fixed target successes','Independent offers','Waiting through failures'],
    simulationCode:'# r = 3 offers, p = 0.10\nrnbinom(n = 1000, size = 3, prob = 0.10)'
  },
  {
    id: 'card-39', category: 'Failures before fixed number of successes', title: 'Rare Mineral Samples',
    scenario: 'A geologist collects rock samples until finding 6 samples with a mineral deposit. Each sample independently has deposit probability 0.04.',
    parameters: { r: 6, p: 0.04 }, options: [{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'gamma',label:'Gamma Distribution'}],
    correctId:'negative_binomial', explanation:'The random number of unsuccessful samples before six successes is Negative Binomial.', keySignals:['Six target successes','No fixed sample limit','Counting failures'],
    simulationCode:'# r = 6, p = 0.04\nrnbinom(n = 1000, size = 6, prob = 0.04)'
  },
  {
    id: 'card-40', category: 'Equally likely continuous outcomes', title: 'Adoption Office Arrival',
    scenario: 'A volunteer arrives at any equally likely time between 1:00 and 3:00 PM.',
    parameters: { a: 0, b: 120 }, options: [{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'exponential',label:'Exponential Distribution'}],
    correctId:'uniform_continuous', explanation:'Every equal-width subinterval in the two-hour window is equally likely.', keySignals:['Flat continuous density','Fixed bounds','No arrival-time preference'],
    simulationCode:'# Uniform arrival time from 0 to 120 minutes\nrunif(n = 1000, min = 0, max = 120)'
  },
  {
    id: 'card-41', category: 'Failures before the very first success', title: 'Fluorescent Lighting',
    scenario: 'A switch can fail to start on each attempt with probability 0.20 and works with probability 0.80. Count failed starts before the first success.',
    parameters: { p: 0.80 }, options: [{id:'geometric',label:'Geometric Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'bernoulli',label:'Bernoulli Distribution'},{id:'binomial',label:'Binomial Distribution'}],
    correctId:'geometric', explanation:'Geometric models the number of failures before the first success in repeated Bernoulli trials.', keySignals:['First success target','Random number of failures','Constant p = 0.80'],
    simulationCode:'# success probability p = 0.80\nrgeom(n = 1000, prob = 0.80)'
  },
  {
    id: 'card-42', category: 'Failures before the very first success', title: 'Pest Trap Capture',
    scenario: 'Each independent trap night succeeds in capturing an insect with probability 0.12. Count the unsuccessful nights before the first capture.',
    parameters: { p: 0.12 }, options: [{id:'geometric',label:'Geometric Distribution'},{id:'poisson',label:'Poisson Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'binomial',label:'Binomial Distribution'}],
    correctId:'geometric', explanation:'This is a waiting time for the first success, modeled by Geometric with R success convention.', keySignals:['First capture','Count of failures','Repeated independent nights'],
    simulationCode:'# p = 0.12\nrgeom(n = 1000, prob = 0.12)'
  },
  {
    id: 'card-43', category: 'Failures before the very first success', title: 'Warehouse Pick',
    scenario: 'A picker randomly searches bins. Each bin has a 5% independent chance of containing the correct part. Count wrong bins before the first correct bin.',
    parameters: { p: 0.05 }, options: [{id:'geometric',label:'Geometric Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'uniform_discrete',label:'Discrete Uniform Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'geometric', explanation:'The random number of failures before success is Geometric when all trials are independent with constant p.', keySignals:['First successful bin','Count wrong searches','Constant 5% success rate'],
    simulationCode:'# p = 0.05\nrgeom(n = 1000, prob = 0.05)'
  },
  {
    id: 'card-44', category: 'Failures before the very first success', title: 'Website Login',
    scenario: 'A bot attempts logins until the first successful authentication. Each attempt succeeds independently with probability 0.22.',
    parameters: { p: 0.22 }, options: [{id:'geometric',label:'Geometric Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'negative_binomial',label:'Negative Binomial Distribution'},{id:'bernoulli',label:'Bernoulli Distribution'}],
    correctId:'geometric', explanation:'Geometric counts failures before the first success in repeated independent binary attempts.', keySignals:['Stop at first success','Discrete number of failures','Independent constant p'],
    simulationCode:'# p = 0.22\nrgeom(n = 1000, prob = 0.22)'
  },
  {
    id: 'card-45', category: 'Equally likely continuous outcomes', title: 'Key Ring Random Position',
    scenario: 'A random cut is placed at any continuous position equally likely from 0 to 8 cm.',
    parameters: { a: 0, b: 8 }, options: [{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'geometric',label:'Geometric Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'uniform_discrete',label:'Discrete Uniform Distribution'}],
    correctId:'uniform_continuous', explanation:'A continuously flat position over fixed bounds is Continuous Uniform.', keySignals:['Continuous bounded position','Constant density','Equal subinterval chances'],
    simulationCode:'# Uniform position from 0 to 8 cm\nrunif(n = 1000, min = 0, max = 8)'
  },
  {
    id: 'card-46', category: 'Equally likely continuous outcomes', title: 'Delivery Time Window',
    scenario: 'A courier is assigned to exactly one of 6 ten-minute arrival slots, and every slot is equally likely.',
    parameters: { a: 1, b: 6 }, options: [{id:'uniform_discrete',label:'Discrete Uniform Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'uniform_discrete', explanation:'One of a finite set of equally likely integer slots is Discrete Uniform.', keySignals:['Six finite slots','Equal probabilities','Discrete outcome'],
    simulationCode:'# Discrete uniform slot 1 through 6\nsample(1:6, size = 1000, replace = TRUE)'
  },
  {
    id: 'card-47', category: 'Equally likely discrete outcomes', title: 'Random Sensor Phase',
    scenario: 'A sensor reports exactly one phase code from 0, 1, 2, 3, or 4, with each code equally likely.',
    parameters: { a: 0, b: 4 }, options: [{id:'uniform_discrete',label:'Discrete Uniform Distribution'},{id:'binomial',label:'Binomial Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'uniform_discrete', explanation:'A finite set of equally likely integer outcomes is Discrete Uniform.', keySignals:['Finite integer codes','Equal probability','No natural count rate'],
    simulationCode:'# Discrete uniform code 0 through 4\nsample(0:4, size = 1000, replace = TRUE)'
  },
  {
    id: 'card-48', category: 'Equally likely discrete outcomes', title: 'Random Angle Sector',
    scenario: 'A dial reports one of 8 numbered sectors, and all sectors are equally likely.',
    parameters: { a: 1, b: 8 }, options: [{id:'uniform_discrete',label:'Discrete Uniform Distribution'},{id:'normal',label:'Normal Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'binomial',label:'Binomial Distribution'}],
    correctId:'uniform_discrete', explanation:'The numbered finite outcome set has equal probability for every sector.', keySignals:['Eight finite sectors','Equal odds','Discrete numbering'],
    simulationCode:'# Discrete uniform sector 1 through 8\nsample(1:8, size = 1000, replace = TRUE)'
  },
  {
    id: 'card-49', category: 'Equally likely discrete outcomes', title: 'Random Production Batch',
    scenario: 'A label printer assigns a batch a number from 10 to 20 inclusive, with all integer labels equally likely.',
    parameters: { a: 10, b: 20 }, options: [{id:'uniform_discrete',label:'Discrete Uniform Distribution'},{id:'gamma',label:'Gamma Distribution'},{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'poisson',label:'Poisson Distribution'}],
    correctId:'uniform_discrete', explanation:'Integer labels on a finite equal-probability range follow Discrete Uniform.', keySignals:['Finite consecutive integers','Equal batch-label probability','No count-rate interpretation'],
    simulationCode:'# Discrete uniform batch labels 10 through 20\nsample(10:20, size = 1000, replace = TRUE)'
  },
  {
    id: 'card-50', category: 'Equally likely continuous outcomes', title: 'Random Decimal',
    scenario: 'A random number generator produces a decimal between 0 and 1 such that equal-width intervals are equally likely.',
    parameters: { a: 0, b: 1 }, options: [{id:'uniform_continuous',label:'Continuous Uniform Distribution'},{id:'exponential',label:'Exponential Distribution'},{id:'normal',label:'Normal Distribution'},{id:'gamma',label:'Gamma Distribution'}],
    correctId:'uniform_continuous', explanation:'A random number uniformly selected from [0,1] is Continuous Uniform.', keySignals:['Flat density','[0,1] support','Equal interval probability'],
    simulationCode:'# Uniform from 0 to 1\nrunif(n = 1000, min = 0, max = 1)'
  },
];
