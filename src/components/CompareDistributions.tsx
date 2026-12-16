import React, { ReactNode, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DISTRIBUTION_CATALOG } from '../data/distributionCatalog';
import {
  computeDistributionStats,
  DistributionId,
} from '../lib/distributions';
import {
  createSeededRandom,
  generateRunningMeanData,
  generateSampleMeanDistribution,
  getDefaultDistributionParams,
  getMeanMatchedNegativeBinomialProbability,
  RunningMeanPoint,
} from '../lib/comparisonSimulations';
import { ComparisonCurveConfig, generateComparisonPlotData } from '../lib/plotting';
import { MathFormula } from './MathFormula';

const DISCRETE_DISTRIBUTIONS: DistributionId[] = [
  'bernoulli',
  'binomial',
  'poisson',
  'negative_binomial',
  'geometric',
  'uniform_discrete',
];

const CONTINUOUS_DISTRIBUTIONS: DistributionId[] = [
  'normal',
  'exponential',
  'uniform_continuous',
  'gamma',
];

const COMPARISON_SECTIONS = [
  { id: 'central-limit-theorem', label: 'Central Limit Theorem (CLT)' },
  { id: 'law-large-numbers', label: 'Law of Large Numbers' },
  { id: 'normal-standard-deviation', label: 'Normal standard deviation' },
  { id: 'sum-normals', label: 'Sum of two Normals' },
  { id: 'binomial-poisson', label: 'Binomial vs Poisson' },
  { id: 'poisson-negative-binomial', label: 'Poisson vs Negative Binomial' },
  { id: 'exponential-gamma', label: 'Exponential vs Gamma' },
];

const COLORS = {
  blue: '#2563eb',
  purple: '#6d28d9',
  green: '#047857',
  amber: '#b45309',
  rose: '#be123c',
};

function formatNumber(value: number, digits = 2): string {
  return Number(value.toFixed(digits)).toString();
}

interface ComparisonSectionProps {
  id: string;
  index: number;
  title: string;
  subtitle?: string;
  description: ReactNode;
  chart: ReactNode;
  controls: ReactNode;
  takeaway?: ReactNode;
}

const ComparisonSection: React.FC<ComparisonSectionProps> = ({
  id,
  index,
  title,
  subtitle,
  description,
  chart,
  controls,
  takeaway,
}) => (
  <section className="comparison-section card" id={id} aria-labelledby={`${id}-title`}>
    <div className="comparison-section-heading">
      <span className="comparison-section-number">{String(index).padStart(2, '0')}</span>
      <h2 id={`${id}-title`}>{title}</h2>
    </div>
    {subtitle && <p className="comparison-section-subtitle">{subtitle}</p>}
    {typeof description === 'string' ? (
      <p className="comparison-section-description">{description}</p>
    ) : (
      <div className="comparison-section-description">{description}</div>
    )}
    <div className="comparison-section-grid">
      <div className="comparison-chart-panel">{chart}</div>
      <div className="comparison-controls-panel">
        <h3>Explore this idea</h3>
        {controls}
      </div>
    </div>
    {takeaway && <div className="comparison-takeaway">{takeaway}</div>}
  </section>
);

interface RangeControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const RangeControl: React.FC<RangeControlProps> = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
}) => (
  <label className="comparison-range-control">
    <span className="comparison-control-heading">
      <span>{label}</span>
      <output>{formatNumber(value, step < 1 ? 2 : 0)}</output>
    </span>
    <input
      aria-label={label}
      className="slider-input"
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  </label>
);

interface DistributionSelectProps {
  label: string;
  value: DistributionId;
  onChange: (id: DistributionId) => void;
}

const DistributionSelect: React.FC<DistributionSelectProps> = ({ label, value, onChange }) => (
  <label className="comparison-select-control">
    <span>{label}</span>
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as DistributionId)}
    >
      <optgroup label="Discrete distributions">
        {DISCRETE_DISTRIBUTIONS.map((id) => (
          <option key={id} value={id}>{DISTRIBUTION_CATALOG[id].name}</option>
        ))}
      </optgroup>
      <optgroup label="Continuous distributions">
        {CONTINUOUS_DISTRIBUTIONS.map((id) => (
          <option key={id} value={id}>{DISTRIBUTION_CATALOG[id].name}</option>
        ))}
      </optgroup>
    </select>
  </label>
);

interface CurveChartProps {
  curves: ComparisonCurveConfig[];
  discrete?: boolean;
}

const CurveChart: React.FC<CurveChartProps> = ({ curves, discrete = false }) => {
  const { points, xMin, xMax } = useMemo(
    () => generateComparisonPlotData(curves, 'pmfPdf'),
    [curves],
  );

  if (!points.length) return null;

  return (
    <div className="comparison-chart">
      <div className="comparison-chart-plot">
        <ResponsiveContainer width="100%" height="100%">
          {discrete ? (
            <ScatterChart margin={{ top: 12, right: 20, bottom: 25, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="x"
                type="number"
                domain={[xMin, xMax]}
                tick={{ fontSize: 11, fill: '#64748b' }}
                label={{ value: 'Count / outcome', position: 'insideBottom', offset: -15, fontSize: 11 }}
              />
              <YAxis
                type="number"
                dataKey="y"
                tick={{ fontSize: 11, fill: '#64748b' }}
                label={{ value: 'Probability mass', angle: -90, position: 'insideLeft', fontSize: 11 }}
              />
              <Tooltip
                formatter={(value: number) => Number(value).toFixed(4)}
                labelFormatter={(value) => `Outcome x = ${formatNumber(Number(value))}`}
              />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: '0.75rem', paddingBottom: '0.5rem' }} />
              {curves.map((curve, index) => (
                <Scatter
                  key={`${curve.id}-${index}`}
                  name={curve.label}
                  data={points.map((point) => ({ x: point.x, y: point[`curve_${index}`] }))}
                  fill={curve.color}
                  line={{ stroke: curve.color, strokeWidth: 1.5 }}
                  shape="circle"
                />
              ))}
            </ScatterChart>
          ) : (
            <LineChart data={points} margin={{ top: 12, right: 20, bottom: 25, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="x"
                type="number"
                domain={[xMin, xMax]}
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(value) => formatNumber(Number(value))}
                label={{ value: 'Outcome x', position: 'insideBottom', offset: -15, fontSize: 11 }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                label={{ value: 'Probability density', angle: -90, position: 'insideLeft', fontSize: 11 }}
              />
              <Tooltip
                formatter={(value: number) => Number(value).toFixed(4)}
                labelFormatter={(value) => `x = ${formatNumber(Number(value))}`}
              />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: '0.75rem', paddingBottom: '0.5rem' }} />
              {curves.map((curve, index) => (
                <Line
                  key={`${curve.id}-${index}`}
                  name={curve.label}
                  type="monotone"
                  dataKey={`curve_${index}`}
                  stroke={curve.color}
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
      <p className="comparison-chart-caption">
        {discrete ? 'Probability mass function (PMF)' : 'Probability density function (PDF)'}
      </p>
    </div>
  );
};
interface SampleMeanChartProps {
  data: ReturnType<typeof generateSampleMeanDistribution>;
}

const SampleMeanChart: React.FC<SampleMeanChartProps> = ({ data }) => (
  <div className="comparison-chart">
    <div className="comparison-chart-plot">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data.bins} margin={{ top: 12, right: 20, bottom: 25, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="x"
            type="number"
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickFormatter={(value) => formatNumber(Number(value))}
            label={{ value: 'Sample average', position: 'insideBottom', offset: -15, fontSize: 11 }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748b' }}
            label={{ value: 'Density', angle: -90, position: 'insideLeft', fontSize: 11 }}
          />
          <Tooltip
            formatter={(value: number) => Number(value).toFixed(4)}
            labelFormatter={(value) => `Sample average = ${formatNumber(Number(value))}`}
          />
          <Legend verticalAlign="top" wrapperStyle={{ fontSize: '0.75rem', paddingBottom: '0.5rem' }} />
          <Bar
            name="Simulated sample averages"
            dataKey="empiricalDensity"
            fill={COLORS.purple}
            fillOpacity={0.45}
            isAnimationActive={false}
          />
          <Line
            name="Normal curve"
            type="monotone"
            dataKey="normalDensity"
            stroke={COLORS.amber}
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
    <p className="comparison-chart-caption">600 simulated sample averages with the matching Normal curve</p>
  </div>
);

interface RunningMeanChartProps {
  data: RunningMeanPoint[];
  theoreticalMean: number;
}

const RunningMeanChart: React.FC<RunningMeanChartProps> = ({ data, theoreticalMean }) => (
  <div className="comparison-chart">
    <div className="comparison-chart-plot">
      {data.length ? (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 18, right: 20, bottom: 25, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="observations"
              type="number"
              domain={[1, 'dataMax']}
              tick={{ fontSize: 11, fill: '#64748b' }}
              label={{ value: 'Observations', position: 'insideBottom', offset: -15, fontSize: 11 }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748b' }}
              domain={['auto', 'auto']}
              label={{ value: 'Running average', angle: -90, position: 'insideLeft', fontSize: 11 }}
            />
            <Tooltip
              formatter={(value: number) => Number(value).toFixed(4)}
              labelFormatter={(value) => `Observations = ${value}`}
            />
            <ReferenceLine
              y={theoreticalMean}
              stroke={COLORS.amber}
              strokeDasharray="5 4"
              label={{ value: `Theoretical mean ${formatNumber(theoreticalMean)}`, position: 'insideTopRight', fill: COLORS.amber, fontSize: 11 }}
            />
            <Line
              name="Running sample average"
              type="monotone"
              dataKey="average"
              stroke={COLORS.blue}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
            <Legend verticalAlign="top" wrapperStyle={{ fontSize: '0.75rem', paddingBottom: '0.5rem' }} />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="comparison-chart-empty">
          <span>
            Choose a population, then select{' '}<strong>Run simulation</strong>{' '}to watch its running average.
          </span>
        </div>
      )}
    </div>
    <p className="comparison-chart-caption">One simulated sequence; the dashed line marks the population mean</p>
  </div>
);

export const CompareDistributions: React.FC = () => {
  const [binomialN, setBinomialN] = useState(30);
  const [binomialP, setBinomialP] = useState(0.1);
  const binomialLambda = binomialN * binomialP;
  const binomialPoissonCurves = useMemo((): ComparisonCurveConfig[] => [
    {
      id: 'binomial',
      label: `Binomial (n = ${binomialN}, p = ${formatNumber(binomialP)})`,
      color: COLORS.purple,
      params: { n: binomialN, p: binomialP },
    },
    {
      id: 'poisson',
      label: `Poisson (λ = ${formatNumber(binomialLambda)})`,
      color: COLORS.amber,
      params: { lambda: binomialLambda },
    },
  ], [binomialN, binomialP, binomialLambda]);

  const [cltSource, setCltSource] = useState<DistributionId>('exponential');
  const [cltSampleSize, setCltSampleSize] = useState(2);
  const cltParams = useMemo(() => getDefaultDistributionParams(cltSource), [cltSource]);
  const cltDistribution = useMemo(
    () => generateSampleMeanDistribution(
      cltSource,
      cltSampleSize,
      cltParams,
      600,
      createSeededRandom(1801 + DISCRETE_DISTRIBUTIONS.indexOf(cltSource) + CONTINUOUS_DISTRIBUTIONS.indexOf(cltSource) * 11 + cltSampleSize),
    ),
    [cltSource, cltSampleSize, cltParams],
  );

  const [llnSource, setLlnSource] = useState<DistributionId>('exponential');
  const [llnData, setLlnData] = useState<RunningMeanPoint[]>([]);
  const [visibleLlnCount, setVisibleLlnCount] = useState(0);
  const llnParams = useMemo(() => getDefaultDistributionParams(llnSource), [llnSource]);
  const llnMean = computeDistributionStats(llnSource, llnParams).mean;
  const llnIsRunning = visibleLlnCount > 0 && visibleLlnCount < llnData.length;
  const visibleLlnData = useMemo(
    () => llnData.slice(0, visibleLlnCount),
    [llnData, visibleLlnCount],
  );

  useEffect(() => {
    if (!llnIsRunning) return undefined;
    const timer = window.setTimeout(
      () => setVisibleLlnCount((count) => Math.min(count + 5, llnData.length)),
      45,
    );
    return () => window.clearTimeout(timer);
  }, [llnIsRunning, visibleLlnCount, llnData.length]);

  const [normalMeanA, setNormalMeanA] = useState(-1);
  const [normalSdA, setNormalSdA] = useState(1);
  const [normalMeanB, setNormalMeanB] = useState(2);
  const [normalSdB, setNormalSdB] = useState(1.5);
  const sumMean = normalMeanA + normalMeanB;
  const sumVariance = normalSdA ** 2 + normalSdB ** 2;
  const normalSumCurves = useMemo<ComparisonCurveConfig[]>(() => [
    {
      id: 'normal',
      label: `Normal 1 (μ = ${formatNumber(normalMeanA)}, σ = ${formatNumber(normalSdA)})`,
      color: COLORS.blue,
      params: { mean: normalMeanA, sd: normalSdA },
    },
    {
      id: 'normal',
      label: `Normal 2 (μ = ${formatNumber(normalMeanB)}, σ = ${formatNumber(normalSdB)})`,
      color: COLORS.purple,
      params: { mean: normalMeanB, sd: normalSdB },
    },
    {
      id: 'normal',
      label: `Sum (μ = ${formatNumber(sumMean)}, σ = ${formatNumber(Math.sqrt(sumVariance))})`,
      color: COLORS.green,
      params: { mean: sumMean, sd: Math.sqrt(sumVariance) },
    },
  ], [normalMeanA, normalSdA, normalMeanB, normalSdB, sumMean, sumVariance]);

  const [narrowSd, setNarrowSd] = useState(0.5);
  const [referenceSd, setReferenceSd] = useState(1);
  const [wideSd, setWideSd] = useState(2);
  const normalSpreadCurves = useMemo<ComparisonCurveConfig[]>(() => [
    { id: 'normal', label: `Curve 1 (σ = ${formatNumber(narrowSd)})`, color: COLORS.purple, params: { mean: 0, sd: narrowSd } },
    { id: 'normal', label: `Curve 2 (σ = ${formatNumber(referenceSd)})`, color: COLORS.blue, params: { mean: 0, sd: referenceSd } },
    { id: 'normal', label: `Curve 3 (σ = ${formatNumber(wideSd)})`, color: COLORS.rose, params: { mean: 0, sd: wideSd } },
  ], [narrowSd, referenceSd, wideSd]);

  const [gammaRate, setGammaRate] = useState(1);
  const [gammaShape, setGammaShape] = useState(1);
  const exponentialGammaCurves = useMemo((): ComparisonCurveConfig[] => [
    { id: 'exponential', label: `Exponential (rate = ${formatNumber(gammaRate)})`, color: COLORS.blue, params: { rate: gammaRate } },
    { id: 'gamma', label: `Gamma (shape = ${formatNumber(gammaShape)}, rate = ${formatNumber(gammaRate)})`, color: COLORS.green, params: { shape: gammaShape, rate: gammaRate } },
  ], [gammaRate, gammaShape]);

  const [poissonMean, setPoissonMean] = useState(5);
  const [negativeBinomialSize, setNegativeBinomialSize] = useState(4);
  const negativeBinomialP = getMeanMatchedNegativeBinomialProbability(poissonMean, negativeBinomialSize);
  const poissonNegativeBinomialCurves = useMemo((): ComparisonCurveConfig[] => [
    {
      id: 'poisson',
      label: `Poisson (λ = ${formatNumber(poissonMean)})`,
      color: COLORS.blue,
      params: { lambda: poissonMean },
    },
    {
      id: 'negative_binomial',
      label: `Negative Binomial (r = ${negativeBinomialSize}, p = ${formatNumber(negativeBinomialP)})`,
      color: COLORS.rose,
      params: { r: negativeBinomialSize, p: negativeBinomialP },
    },
  ], [poissonMean, negativeBinomialSize, negativeBinomialP]);

  const runLlnSimulation = () => {
    const idSeed = [...llnSource].reduce((seed, character) => seed + character.charCodeAt(0), 0);
    const data = generateRunningMeanData(
      llnSource,
      250,
      llnParams,
      createSeededRandom(615 + idSeed),
    );
    setLlnData(data);
    setVisibleLlnCount(1);
  };

  const resetLlnSimulation = () => {
    setLlnData([]);
    setVisibleLlnCount(0);
  };

  return (
    <div className="comparison-page">
      <div className="comparison-layout">
        <header className="comparison-overview card">
          <span className="comparison-eyebrow">LEARN THROUGH COMPARISON</span>
          <h1>Compare Distributions</h1>
          <p>
            Probability distributions aren&apos;t isolated formulas—they are governed by core{' '}
            <strong>limit theorems</strong>, <strong>algebraic properties</strong>, and{' '}
            <strong>parameter relationships</strong>. Scroll through the interactive experiments below
            to see how key statistical laws emerge in practice and when one distribution can approximate
            another.
          </p>
          <p className="comparison-overview-note">
            <strong>How to study this page:</strong> The first few cards visualize fundamental theorems
            and properties (like the CLT, Law of Large Numbers, and changing variance), while the later
            cards compare related distributions side-by-side. Before dragging a slider,{' '}
            <strong>predict</strong> how the curve will behave, then check the yellow takeaway bar to
            verify your intuition.
          </p>
        </header>

        <aside className="comparison-toc card">
          <h2>On this page</h2>
          <nav aria-label="Comparison concepts">
            {COMPARISON_SECTIONS.map((section, index) => (
              <a key={section.id} href={`#${section.id}`}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                {section.label}
              </a>
            ))}
          </nav>
        </aside>

        <div className="comparison-sections">
          <ComparisonSection
            id="central-limit-theorem"
            index={1}
            title="Central Limit Theorem (CLT)"
            subtitle="Why does the Normal bell curve show up everywhere in statistics—even when raw data is heavily skewed?"
            description={(
              <>
                <p>
                  Even if individual measurements{' '}
                  <MathFormula formula="X_1, \dots, X_n" displayMode={false} /> come from a skewed
                  distribution with mean <MathFormula formula="\mu" displayMode={false} /> and
                  variance <MathFormula formula="\sigma^2" displayMode={false} />, the sample mean{' '}
                  <MathFormula formula="\bar{X}_n" displayMode={false} /> converges in distribution
                  to a Normal curve as sample size <MathFormula formula="n" displayMode={false} /> grows:
                </p>
                <MathFormula
                  formula="\bar{X}_n \approx \mathcal{N}\left(\mu, \frac{\sigma^2}{n}\right), \quad \frac{\bar{X}_n - \mu}{\sigma / \sqrt{n}} \xrightarrow{d} \mathcal{N}(0, 1)"
                  className="concept-formula comparison-section-formula"
                />
              </>
            )}
            chart={<SampleMeanChart data={cltDistribution} />}
            controls={(
              <>
                <DistributionSelect label="Source population" value={cltSource} onChange={setCltSource} />
                <RangeControl label="Sample size (n)" value={cltSampleSize} min={1} max={100} step={1} onChange={setCltSampleSize} />
                <div className="comparison-prompt">
                  Try a skewed distribution, such as the Exponential. Increase n and watch the sample averages become more bell-shaped.
                </div>
              </>
            )}
            takeaway={(
              <>
                <strong>What to watch:</strong> Start with the skewed <strong>Exponential</strong> population at{' '}
                <MathFormula formula="n = 2" displayMode={false} /> and slowly drag <MathFormula formula="n" displayMode={false} /> to{' '}
                <MathFormula formula="30" displayMode={false} />. Notice two things: the histogram loses its skew and centers at{' '}
                <MathFormula formula="\mu" displayMode={false} />, and its spread shrinks according to the standard error{' '}
                <MathFormula formula="\sigma / \sqrt{n}" displayMode={false} />.
              </>
            )}
          />

          <ComparisonSection
            id="law-large-numbers"
            index={2}
            title="Law of Large Numbers (LLN)"
            subtitle="How many observations does it actually take before a sample average becomes reliable?"
            description={(
              <>
                <p>
                  While the CLT describes the <em>shape</em> of sample averages, the Law of Large Numbers
                  guarantees their <em>accuracy</em>: as <MathFormula formula="n" displayMode={false} /> increases,
                  the running sample average <MathFormula formula="\bar{X}_n" displayMode={false} /> converges to
                  the true population mean <MathFormula formula="\mu" displayMode={false} />: with the following
                  formula:
                </p>
                <MathFormula
                  formula="\bar{X}_n = \frac{1}{n}\sum_{i=1}^{n} X_i \;\xrightarrow{p}\; \mu \quad \text{as } n \to \infty"
                  className="concept-formula comparison-section-formula"
                />
              </>
            )}
            chart={<RunningMeanChart data={visibleLlnData} theoreticalMean={llnMean} />}
            controls={(
              <>
                <DistributionSelect
                  label="Source population"
                  value={llnSource}
                  onChange={(id) => {
                    setLlnSource(id);
                    resetLlnSimulation();
                  }}
                />
                <div className="comparison-derived-value">
                  Theoretical mean <strong>{formatNumber(llnMean)}</strong>
                </div>
                <div className="comparison-button-row">
                  <button className="comparison-action-button" type="button" onClick={runLlnSimulation} disabled={llnIsRunning}>
                    {llnIsRunning ? 'Running…' : 'Run simulation'}
                  </button>
                  <button className="comparison-reset-button" type="button" onClick={resetLlnSimulation}>
                    Reset
                  </button>
                </div>
                <p className="comparison-control-note">Each run adds 250 observations one at a time.</p>
              </>
            )}
            takeaway={(
              <>
                <strong>What to watch:</strong> Click <strong>Run simulation</strong> for each of the different distributions.
                Notice how wildly <MathFormula formula="\bar{X}_n" displayMode={false} /> swings during the first
                ~30 observations (&quot;small sample noise&quot;) before stabilizing onto the dashed theoretical mean
                line <MathFormula formula="\mu" displayMode={false} />.
              </>
            )}
          />

          <ComparisonSection
            id="normal-standard-deviation"
            index={3}
            title="How standard deviation changes a Normal distribution"
            subtitle="Why does a taller peak mean less variability, and why must the curve flatten when spread increases?"
            description={(
              <p>
                Every valid probability density function (PDF) must have a <strong>total area equal to 1</strong>.
                Standard deviation (<MathFormula formula="\sigma" displayMode={false} />) controls how tightly
                probability is packed around the mean.
              </p>
            )}
            chart={<CurveChart curves={normalSpreadCurves} />}
            controls={(
              <>
                <RangeControl label="Curve 1 standard deviation (σ)" value={narrowSd} min={0.3} max={4} step={0.1} onChange={setNarrowSd} />
                <RangeControl label="Curve 2 standard deviation (σ)" value={referenceSd} min={0.3} max={4} step={0.1} onChange={setReferenceSd} />
                <RangeControl label="Curve 3 standard deviation (σ)" value={wideSd} min={0.3} max={4} step={0.1} onChange={setWideSd} />
                <div className="comparison-derived-value">
                  All three curves share <strong>mean μ = 0</strong>
                </div>
              </>
            )}
            takeaway={(
              <>
                <strong>Key Takeaway:</strong> Because total area is locked at 1, squeezing data closer to the mean (
                <MathFormula formula="\sigma = 0.5" displayMode={false} />) forces the peak upward to keep the area
                constant. Spreading data out (<MathFormula formula="\sigma = 2" displayMode={false} />) pulls
                probability into the tails and flattens the peak.
              </>
            )}
          />

          <ComparisonSection
            id="sum-normals"
            index={4}
            title="The sum of two Normal distributions"
            subtitle="Why is it special that adding two Normal distributions still gives you a Normal distribution?"
            description={(
              <>
                <p>
                  For most distributions, adding two independent variables changes the shape completely (for example,
                  adding two Uniform variables creates a triangle, and adding two Exponentials creates a Gamma). The
                  Normal family is uniquely <strong>closed under addition</strong>—summing two independent Normals{' '}
                  <em>always</em> produces another Normal, where means add and variances add:
                </p>
                <MathFormula
                  formula="X_1 + X_2 \sim \mathcal{N}\!\left(\mu_1 + \mu_2,\; \sigma_1^2 + \sigma_2^2\right)"
                  className="concept-formula comparison-section-formula"
                />
              </>
            )}
            chart={<CurveChart curves={normalSumCurves} />}
            controls={(
              <>
                <RangeControl label="Normal 1 mean (μ₁)" value={normalMeanA} min={-5} max={5} step={0.5} onChange={setNormalMeanA} />
                <RangeControl label="Normal 1 standard deviation (σ₁)" value={normalSdA} min={0.3} max={4} step={0.1} onChange={setNormalSdA} />
                <RangeControl label="Normal 2 mean (μ₂)" value={normalMeanB} min={-5} max={5} step={0.5} onChange={setNormalMeanB} />
                <RangeControl label="Normal 2 standard deviation (σ₂)" value={normalSdB} min={0.3} max={4} step={0.1} onChange={setNormalSdB} />
                <div className="comparison-derived-value">
                  Sum: <strong>μ = {formatNumber(sumMean)}, variance = {formatNumber(sumVariance)}</strong>
                </div>
              </>
            )}
            takeaway={(
              <>
                <strong>Key Takeaway:</strong> No matter how much you shift{' '}
                <MathFormula formula="\mu_1, \mu_2" displayMode={false} /> or stretch{' '}
                <MathFormula formula="\sigma_1, \sigma_2" displayMode={false} />, the green sum curve always stays a
                true Normal bell curve—a rare stability property that makes linear combinations of Normal data easy
                to model. Also note that variances add (
                <MathFormula formula="\sigma_1^2 + \sigma_2^2" displayMode={false} />), so the combined standard
                deviation <MathFormula formula="\sqrt{\sigma_1^2 + \sigma_2^2}" displayMode={false} /> is always
                smaller than <MathFormula formula="\sigma_1 + \sigma_2" displayMode={false} />.
              </>
            )}
          />

          <ComparisonSection
            id="binomial-poisson"
            index={5}
            title="Binomial versus Poisson"
            subtitle="When can I replace a potentially complicated Binomial calculation with a simpler Poisson approximation?"
            description={(
              <p>
                Binomial counts successes in <MathFormula formula="n" displayMode={false} /> fixed trials, while
                Poisson counts events occurring at an average rate <MathFormula formula="\lambda" displayMode={false} />.
                When <MathFormula formula="n" displayMode={false} /> is large and success probability{' '}
                <MathFormula formula="p" displayMode={false} /> is tiny (rare events), Poisson closely approximates
                Binomial using <MathFormula formula="\lambda = n \times p" displayMode={false} />.
              </p>
            )}
            chart={<CurveChart curves={binomialPoissonCurves} discrete />}
            controls={(
              <>
                <RangeControl label="Binomial trials (n)" value={binomialN} min={5} max={100} step={1} onChange={setBinomialN} />
                <RangeControl label="Success probability (p)" value={binomialP} min={0.01} max={0.5} step={0.01} onChange={setBinomialP} />
                <div className="comparison-derived-value">
                  Matching Poisson rate <strong>λ = n × p = {formatNumber(binomialLambda)}</strong>
                </div>
              </>
            )}
            takeaway={(
              <>
                <strong>When the approximation breaks:</strong> Set <MathFormula formula="n = 10" displayMode={false} /> and{' '}
                <MathFormula formula="p = 0.5" displayMode={false} /> (<MathFormula formula="\lambda = 5" displayMode={false} />)—the curves mismatch because Binomial is capped at{' '}
                <MathFormula formula="n = 10" displayMode={false} />. Now push <MathFormula formula="n = 100" displayMode={false} /> and{' '}
                <MathFormula formula="p = 0.05" displayMode={false} /> (still <MathFormula formula="\lambda = 5" displayMode={false} />): the curves become nearly identical.
              </>
            )}
          />

          <ComparisonSection
            id="poisson-negative-binomial"
            index={6}
            title="Poisson versus Negative Binomial"
            subtitle={'What do I use when count data is more spread out ("overdispersed") than a Poisson model allows?'}
            description={(
              <p>
                A Poisson distribution forces its variance to equal its mean (
                <MathFormula formula="\text{Var} = \lambda" displayMode={false} />
                ), which is often too restrictive for real-world count data (like ER visits or insurance claims).
                Negative Binomial adds a dispersion parameter (
                <MathFormula formula="r" displayMode={false} />
                ) to model extra variability while keeping the same mean.
              </p>
            )}
            chart={<CurveChart curves={poissonNegativeBinomialCurves} discrete />}
            controls={(
              <>
                <RangeControl label="Shared mean (Poisson λ)" value={poissonMean} min={1} max={15} step={0.5} onChange={setPoissonMean} />
                <RangeControl label="Negative Binomial size (r)" value={negativeBinomialSize} min={1} max={100} step={1} onChange={setNegativeBinomialSize} />
                <div className="comparison-derived-value">
                  Mean-matching probability <strong>p = r / (r + λ) = {formatNumber(negativeBinomialP, 3)}</strong>
                </div>
                <div className="comparison-derived-value">
                  Negative Binomial variance <strong>λ + λ² / r = {formatNumber(poissonMean + poissonMean ** 2 / negativeBinomialSize)}</strong>
                </div>
              </>
            )}
            takeaway={(
              <>
                Keep <MathFormula formula="\lambda = 5" displayMode={false} /> fixed and drag{' '}
                <strong>size (<MathFormula formula="r" displayMode={false} />)</strong> down toward{' '}
                <MathFormula formula="1" displayMode={false} />: the red Negative Binomial curve flattens and
                stretches into a heavy right tail (overdispersion). Drag <MathFormula formula="r" displayMode={false} />{' '}
                up toward <MathFormula formula="20+" displayMode={false} />: the extra variance vanishes and it
                converges back to the blue Poisson curve.
              </>
            )}
          />

          <ComparisonSection
            id="exponential-gamma"
            index={7}
            title="Exponential versus Gamma"
            subtitle="How does waiting for 1 customer differ from waiting for α customers to arrive?"
            description={(
              <p>
                Both distributions model continuous waiting times in a Poisson process with arrival rate{' '}
                <MathFormula formula="\lambda" displayMode={false} />. <strong>Exponential</strong> models the wait
                for the <em>very first</em> event, while <strong>Gamma</strong> models the total wait time for{' '}
                <MathFormula formula="\alpha" displayMode={false} /> consecutive events.
              </p>
            )}
            chart={<CurveChart curves={exponentialGammaCurves} />}
            controls={(
              <>
                <RangeControl label="Shared rate (λ)" value={gammaRate} min={0.2} max={3} step={0.1} onChange={setGammaRate} />
                <RangeControl label="Gamma shape (α)" value={gammaShape} min={0.5} max={6} step={0.5} onChange={setGammaShape} />
                <div className="comparison-derived-value">
                  At <strong className="comparison-derived-inline">α = 1</strong>, Gamma and Exponential have the same distribution.
                </div>
              </>
            )}
            takeaway={(
              <>
                At <MathFormula formula="\alpha = 1" displayMode={false} />, Gamma and Exponential are identical
                (peaking at <MathFormula formula="0" displayMode={false} />, meaning short waits are most likely).
                Increase <strong>Gamma shape (<MathFormula formula="\alpha" displayMode={false} />)</strong> to{' '}
                <MathFormula formula="3" displayMode={false} /> or <MathFormula formula="5" displayMode={false} />:
                the peak shifts away from <MathFormula formula="0" displayMode={false} /> and becomes bell-shaped,
                because waiting for multiple events is unlikely to happen instantaneously.
              </>
            )}
          />
        </div>
      </div>
    </div>
  );
};
