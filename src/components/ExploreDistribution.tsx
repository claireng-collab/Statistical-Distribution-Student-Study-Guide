import React, { useState, useMemo } from 'react';
import { DISTRIBUTION_CATALOG } from '../data/distributionCatalog';
import { DistributionId, computeQuantile, remapBoundsToDomain } from '../lib/distributions';
import { CalcMode } from '../types/distribution';
import { generatePlotData } from '../lib/plotting';
import { calculateProbability } from '../lib/probability';
import { computeDistributionStats, getDomainBounds } from '../lib/distributions';
import { validateParams } from '../lib/validation';
import { DistributionPlot } from './DistributionPlot';
import { RCodeCallout } from './RCodeCallout';
import { MathFormula } from './MathFormula';
import {
  Sliders,
  Calculator,
  BookOpen,
  Layers,
  Sparkles,
  BarChart2,
  TrendingUp,
} from 'lucide-react';

export const ExploreDistribution: React.FC = () => {
  const [selectedDistId, setSelectedDistId] = useState<DistributionId>('normal');
  const [plotType, setPlotType] = useState<'pmfPdf' | 'cdf'>('pmfPdf');
  const [calcMode, setCalcMode] = useState<CalcMode>('interval');

  const meta = DISTRIBUTION_CATALOG[selectedDistId];

  // Initialize parameters with default values
  const [params, setParams] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    meta.parameters.forEach((p) => {
      init[p.id] = p.default;
    });
    return init;
  });

  // Calculate default domain bounds
  const domain = useMemo(() => {
    return getDomainBounds(selectedDistId, params);
  }, [selectedDistId, params]);

  // Probability bounds states
  const [lowerBound, setLowerBound] = useState<number>(() => {
    return Number((domain.min + (domain.max - domain.min) * 0.35).toFixed(1));
  });
  const [upperBound, setUpperBound] = useState<number>(() => {
    return Number((domain.min + (domain.max - domain.min) * 0.65).toFixed(1));
  });
  const [quantileProb, setQuantileProb] = useState<number>(0.95);

  // When changing distribution, reset parameters and bounds
  const handleSelectDistribution = (newId: DistributionId) => {
    setSelectedDistId(newId);
    const newMeta = DISTRIBUTION_CATALOG[newId];
    const newParams: Record<string, number> = {};
    newMeta.parameters.forEach((p) => {
      newParams[p.id] = p.default;
    });
    setParams(newParams);

    const newDomain = getDomainBounds(newId, newParams);
    const range = newDomain.max - newDomain.min;
    if (newMeta.type === 'discrete') {
      const low = Math.floor(newDomain.min + range * 0.3);
      const high = Math.floor(newDomain.min + range * 0.7);
      setLowerBound(low);
      setUpperBound(Math.max(low, high));
    } else {
      setLowerBound(Number((newDomain.min + range * 0.3).toFixed(1)));
      setUpperBound(Number((newDomain.min + range * 0.7).toFixed(1)));
    }
  };

  const handleParamChange = (paramId: string, value: number) => {
    const updated = { ...params, [paramId]: value };
    const validated = validateParams(selectedDistId, updated);
    const nextDomain = getDomainBounds(selectedDistId, validated.sanitized);
    const nextBounds = remapBoundsToDomain(
      { lower: lowerBound, upper: upperBound },
      domain,
      nextDomain,
      meta.type === 'discrete'
    );
    setParams(validated.sanitized);
    setLowerBound(nextBounds.lower);
    setUpperBound(nextBounds.upper);
  };

  // Compute theoretical stats
  const stats = useMemo(() => {
    return computeDistributionStats(selectedDistId, params);
  }, [selectedDistId, params]);

  // Compute calculated quantile for reference line
  const quantileValue = useMemo(() => {
    return computeQuantile(selectedDistId, quantileProb, params);
  }, [selectedDistId, quantileProb, params]);

  // Compute probability results and R code
  const probResult = useMemo(() => {
    return calculateProbability(
      selectedDistId,
      meta.type,
      params,
      calcMode,
      lowerBound,
      upperBound,
      quantileProb
    );
  }, [selectedDistId, meta.type, params, calcMode, lowerBound, upperBound, quantileProb]);

  // Generate chart data
  const chartData = useMemo(() => {
    return generatePlotData({
      id: selectedDistId,
      type: meta.type,
      params,
      lowerBound,
      upperBound,
      calcMode,
      plotType,
      customDomain: domain,
    });
  }, [selectedDistId, meta.type, params, lowerBound, upperBound, calcMode, plotType, domain]);

  const stepSize = meta.type === 'discrete' ? 1 : (domain.max - domain.min) / 100;

  return (
    <div className="explore-page">
      <div className="card">
        <p>
          Pick a distribution below to see how its formula, shape, and R code connect. Read the{' '}
          <strong>Concept Overview &amp; Application</strong> box first, adjust the sliders to test
          how parameters reshape the curve, and use <strong>Probability &amp; Shading</strong> to
          verify how R calculates tail and interval probabilities.
        </p>
      </div>

      <div className="card">
        <div className="card-title">
          <Layers size={18} color="var(--primary)" />
          <span>Select Distribution</span>
        </div>

        <div style={{ marginBottom: '0.75rem' }}>
          <select
            value={selectedDistId}
            onChange={(e) => handleSelectDistribution(e.target.value as DistributionId)}
            style={{
              width: '100%',
              padding: '0.6rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-medium)',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--text-main)',
              background: '#ffffff',
            }}
          >
            <optgroup label="Discrete Distributions">
              <option value="bernoulli">Bernoulli</option>
              <option value="binomial">Binomial</option>
              <option value="poisson">Poisson</option>
              <option value="geometric">Geometric</option>
              <option value="negative_binomial">Negative Binomial</option>
              <option value="uniform_discrete">Uniform (Discrete)</option>
            </optgroup>
            <optgroup label="Continuous Distributions">
              <option value="normal">Normal (Gaussian)</option>
              <option value="exponential">Exponential</option>
              <option value="gamma">Gamma</option>
              <option value="uniform_continuous">Uniform (Continuous)</option>
            </optgroup>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <span className={`badge ${meta.type === 'continuous' ? 'badge-blue' : 'badge-purple'}`}>
            {meta.type.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          <BookOpen size={18} color="var(--primary)" />
          <span>Concept Overview & Application</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
              Probability Function
            </h4>
            <MathFormula formula={meta.pmfPdfFormula} className="concept-formula" />
            <h4 className="moments-heading">Expectation and Variance</h4>
            <div className="moments-grid">
              <div className="moment-formula">
                <span>Expected value</span>
                <MathFormula formula={meta.meanFormula} className="concept-formula moment-equation" />
              </div>
              <div className="moment-formula">
                <span>Variance</span>
                <MathFormula formula={meta.varianceFormula} className="concept-formula moment-equation" />
              </div>
            </div>
          </div>

          <div>
            <h4 className="moments-heading">What it models</h4>
            <p className="distribution-description">
              {meta.description}
            </p>
            <h4 className="moments-heading">
              Real-World Scenario
            </h4>
            <div
              style={{
                background: 'var(--secondary-light)',
                border: '1px solid #99f6e4',
                borderRadius: 'var(--radius-sm)',
                padding: '0.75rem',
                fontSize: '0.85rem',
                color: 'var(--secondary)',
                marginBottom: '0.75rem',
                lineHeight: 1.5,
              }}
            >
              {meta.realWorldScenario}
            </div>
          </div>

        </div>
        {selectedDistId === 'bernoulli' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Slide <i>p</i> from <i>0.5</i> to <i>0.9</i> and watch both
            bars—notice that the variance is largest at <i>p = 0.5</i> (maximum uncertainty) and
            shrinks toward 0 as the outcome becomes nearly certain.
          </div>
        )}
        {selectedDistId === 'binomial' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Keep <i>n = 15</i> and slide <i>p</i> from <i>0.5</i> down to{' '}
            <i>0.1</i>. Notice how the bar chart shifts left and becomes strongly right-skewed—symmetry
            only happens when <i>p = 0.5</i>.
          </div>
        )}
        {selectedDistId === 'poisson' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Start at <i>λ = 1</i> (strongly right-skewed with a big bar at{' '}
            <i>0</i>) and drag <i>λ</i> up to <i>10</i>. Notice that the peak shifts right, the
            distribution becomes nearly symmetric, and both the mean and variance stay equal to{' '}
            <i>λ</i>.
          </div>
        )}
        {selectedDistId === 'negative_binomial' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Keep <i>p</i> fixed and drag <i>r</i> from <i>1</i> up to{' '}
            <i>5</i>. At <i>r = 1</i>, it behaves like a Geometric distribution (most likely to
            succeed right away); as <i>r</i> increases, the peak shifts away from <i>0</i> and the
            spread widens.
          </div>
        )}
        {selectedDistId === 'geometric' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Slide <i>p</i> from <i>0.2</i> to <i>0.8</i>. Notice that no
            matter how small or large <i>p</i> is, the probability strictly decreases at each step.
            A higher <i>p</i> just makes that drop-off much steeper and pulls the average wait time
            closer to <i>1</i>.
          </div>
        )}
        {selectedDistId === 'uniform_discrete' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Shift both endpoints up by the same amount and notice that only
            the mean moves while the variance stays the same. Then widen the gap between the min and
            max—every bar drops lower because total probability (<i>1</i>) has to be split across
            more outcomes.
          </div>
        )}
        {selectedDistId === 'normal' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Keep <i>μ = 0</i> and drag <i>σ</i> from <i>1</i> to <i>2</i>.
            Because total area under the curve must stay equal to <i>1</i>, widening the spread
            forces the peak height to drop.
          </div>
        )}
        {selectedDistId === 'exponential' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Slide <i>λ</i> from <i>0.5</i> up to <i>2.0</i>. Because events
            happen more frequently, long wait times become rare and short wait times dominate. Also,
            notice how the average wait time (<i>1/λ</i>) shrinks as <i>λ</i> grows.
          </div>
        )}
        {selectedDistId === 'gamma' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Hold <i>β</i> constant and drag <i>α</i> from <i>1</i> to{' '}
            <i>5</i>: the peak moves away from <i>0</i> and becomes more bell-shaped. Then reset{' '}
            <i>α = 1</i> and watch it collapse into an Exponential curve.
          </div>
        )}
        {selectedDistId === 'uniform_continuous' && (
          <div className="comparison-takeaway">
            <strong>Try this:</strong> Drag the upper bound <i>b</i> farther from <i>a</i>. Because
            the total area under the flat line must remain <i>1</i>, doubling the width forces the
            density height <i>1/(b − a)</i> to cut in half.
          </div>
        )}
      </div>

      <div className="explore-grid">
        {/* Parameter Controls and Probability Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Interactive Parameter Controls */}
        <div className="card">
          <div className="card-title">
            <Sliders size={18} color="var(--primary)" />
            <span>Parameter Controls</span>
          </div>

          {meta.parameters.map((param) => {
            const currentVal = params[param.id] ?? param.default;
            return (
              <div key={param.id} className="control-group">
                <div className="control-label-row">
                  <span className="control-label">
                    {param.label}
                    {!param.label.endsWith(`(${param.symbol})`) && ` (${param.symbol})`}
                  </span>
                  <span className="control-val">{currentVal}</span>
                </div>
                <input
                  type="range"
                  min={param.min}
                  max={param.max}
                  step={param.step}
                  value={currentVal}
                  onChange={(e) => handleParamChange(param.id, parseFloat(e.target.value))}
                  className="slider-input"
                />
                <div className="control-desc">{param.description}</div>
              </div>
            );
          })}
        </div>

        {/* Dynamic Probability Shading & Calculation Settings */}
        <div className="card">
          <div className="card-title">
            <Calculator size={18} color="var(--primary)" />
            <span>Probability & Shading</span>
          </div>
          <p className="probability-note">
            {meta.type === 'discrete' ? (
              <>
                In discrete distributions, the endpoints matter! Because outcomes are whole numbers,{' '}
                <i>P(a ≤ X ≤ b)</i> subtracts <i>P(X ≤ a − 1)</i>, rather than{' '}
                <i>P(X ≤ a)</i>.
              </>
            ) : (
              <>
                For continuous distributions, single points have zero probability (
                <i>P(X = a) = 0</i>), so &lt; and ≤ give the exact same area.
              </>
            )}
          </p>

          {/* Mode Selector */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.4rem', marginBottom: '1rem' }}>
            <button
              onClick={() => setCalcMode('interval')}
              className={`nav-tab-btn ${calcMode === 'interval' ? 'active' : ''}`}
              style={{ justifyContent: 'center', border: '1px solid var(--border-light)' }}
            >
              Interval P(a ≤ X ≤ b)
            </button>
            <button
              onClick={() => setCalcMode('leftTail')}
              className={`nav-tab-btn ${calcMode === 'leftTail' ? 'active' : ''}`}
              style={{ justifyContent: 'center', border: '1px solid var(--border-light)' }}
            >
              Left Tail P(X ≤ b)
            </button>
            <button
              onClick={() => setCalcMode('rightTail')}
              className={`nav-tab-btn ${calcMode === 'rightTail' ? 'active' : ''}`}
              style={{ justifyContent: 'center', border: '1px solid var(--border-light)' }}
            >
              Right Tail P(X ≥ a)
            </button>
            <button
              onClick={() => setCalcMode('quantile')}
              className={`nav-tab-btn ${calcMode === 'quantile' ? 'active' : ''}`}
              style={{ justifyContent: 'center', border: '1px solid var(--border-light)' }}
            >
              Quantile / Percentile
            </button>
          </div>

          {/* Bound Controls */}
          {calcMode === 'quantile' ? (
            <div className="control-group">
              <div className="control-label-row">
                <span className="control-label">Probability Threshold (p)</span>
                <span className="control-val">{quantileProb}</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={0.99}
                step={0.01}
                value={quantileProb}
                onChange={(e) => setQuantileProb(parseFloat(e.target.value))}
                className="slider-input"
              />
              <div className="control-desc">
                Finds cut-off value x where cumulative probability equals {quantileProb}
              </div>
            </div>
          ) : (
            <>
              {(calcMode === 'interval' || calcMode === 'rightTail') && (
                <div className="control-group">
                  <div className="control-label-row">
                    <span className="control-label">Lower Bound (a)</span>
                    <span className="control-val">{lowerBound}</span>
                  </div>
                  <input
                    type="range"
                    min={domain.min}
                    max={domain.max}
                    step={stepSize}
                    value={lowerBound}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setLowerBound(val);
                      if (calcMode === 'interval' && val > upperBound) {
                        setUpperBound(val);
                      }
                    }}
                    className="slider-input"
                  />
                </div>
              )}

              {(calcMode === 'interval' || calcMode === 'leftTail') && (
                <div className="control-group">
                  <div className="control-label-row">
                    <span className="control-label">Upper Bound (b)</span>
                    <span className="control-val">{upperBound}</span>
                  </div>
                  <input
                    type="range"
                    min={domain.min}
                    max={domain.max}
                    step={stepSize}
                    value={upperBound}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setUpperBound(val);
                      if (calcMode === 'interval' && val < lowerBound) {
                        setLowerBound(val);
                      }
                    }}
                    className="slider-input"
                  />
                </div>
              )}
            </>
          )}

          {/* Computed Value Highlight Callout */}
          <div
            style={{
              background: 'var(--primary-light)',
              border: '1px solid var(--primary-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem',
              marginTop: '0.5rem',
            }}
          >
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Calculated Probability:
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', marginTop: '0.1rem' }}>
              {probResult.notation}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-main)', marginTop: '0.2rem' }}>
              {probResult.explanation}
            </div>
          </div>
        </div>
      </div>

      {/* Distribution Plot, R Code Callout, and Summary Statistics */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Main Plot Card */}
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {meta.name}
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {plotType === 'cdf'
                  ? meta.type === 'discrete'
                    ? 'Cumulative Mass Function (CMF)'
                    : 'Cumulative Distribution Function (CDF)'
                  : meta.type === 'continuous'
                    ? 'Probability Density Function (PDF)'
                    : 'Probability Mass Function (PMF)'}
              </p>
            </div>

            {/* Toggle PMF/PDF vs CDF */}
            <div className="nav-tabs" style={{ margin: 0 }}>
              <button
                onClick={() => setPlotType('pmfPdf')}
                className={`nav-tab-btn ${plotType === 'pmfPdf' ? 'active' : ''}`}
              >
                <BarChart2 size={15} />
                <span>{meta.type === 'continuous' ? 'Density (PDF)' : 'Mass (PMF)'}</span>
              </button>
              <button
                onClick={() => setPlotType('cdf')}
                className={`nav-tab-btn ${plotType === 'cdf' ? 'active' : ''}`}
              >
                <TrendingUp size={15} />
                <span>Cumulative (CDF)</span>
              </button>
            </div>
          </div>

          <p className="plot-view-description" aria-live="polite">
            {plotType === 'cdf'
              ? meta.type === 'discrete'
                ? <>
                    <strong>How to read this chart:</strong> Each bar&apos;s height is the running total
                    of probability at or below <i>x</i>, <i>F(x) = P(X ≤ x)</i>. As <i>x</i> increases,
                    the bars step upward from 0 toward 1.{' '}
                    <em>(In R: <code>p*</code> functions give these cumulative heights.)</em>
                  </>
                : <>
                    <strong>How to read this chart:</strong> The curve&apos;s <strong>height</strong> at
                    any point <i>x</i> gives the cumulative probability <i>F(x) = P(X ≤ x)</i>—not the
                    area under the CDF curve. The shaded region simply highlights your selected range
                    on the x-axis; read the actual probability off the <strong>y-axis height</strong>{' '}
                    (or <i>F(b) − F(a)</i> for an interval).{' '}
                    <em>(In R: <code>p*</code> gives these heights.)</em>
                  </>
              : meta.type === 'discrete'
                ? <>
                    <strong>How to read this chart:</strong> Each bar&apos;s height equals the exact
                    probability of that outcome, <i>P(X = x)</i>. Highlighted bars show the outcomes
                    included in your selected range—add their heights together to get the total
                    probability.{' '}
                    <em>(In R: <code>d*</code> functions give these bar heights.)</em>
                  </>
                : <>
                    <strong>How to read this chart:</strong> The curve shows <strong>density</strong>{' '}
                    <i>f(x)</i>, not probability—single points have probability 0 (and density can even
                    exceed 1). Probability is the <strong>shaded area</strong> under the curve over
                    your selected range.{' '}
                    <em>(In R: <code>d*</code> gives curve height; <code>p*</code> gives area.)</em>
                  </>}
          </p>

          {/* Chart Component */}
          <DistributionPlot
            data={chartData}
            type={meta.type}
            plotType={plotType}
            calcMode={calcMode}
            quantileValue={calcMode === 'quantile' ? quantileValue : undefined}
            meanValue={stats.mean}
            lowerBound={lowerBound}
            upperBound={upperBound}
          />

          {/* R Code Callout directly beneath the graphic */}
          <RCodeCallout
            code={probResult.rCode}
            explanation={probResult.explanation}
            title={`Equivalent Base R Code (${meta.name})`}
          />
          <p className="r-function-legend">
            <strong>Tip:</strong> <code>p*</code> computes cumulative probabilities (
            <i>P(X ≤ x)</i>), <code>d*</code> computes heights (PMF/PDF), <code>q*</code> finds
            quantiles, and <code>r*</code> simulates random draws.
          </p>
        </div>

        {/* Summary Statistics Card */}
        <div className="card">
          <div className="card-title">
            <Sparkles size={18} color="var(--primary)" />
            <span>Theoretical Summary Metrics</span>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-label">Expected Value E[X]</div>
              <div className="stat-value">{stats.mean.toFixed(3)}</div>
            </div>

            <div className="stat-item">
              <div className="stat-label">Variance Var(X)</div>
              <div className="stat-value">{stats.variance.toFixed(3)}</div>
            </div>

            <div className="stat-item">
              <div className="stat-label">Std Deviation (σ)</div>
              <div className="stat-value">{stats.sd.toFixed(3)}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Spread: √Var(X)
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-label">Support</div>
              <div className="stat-value" style={{ fontSize: '0.9rem' }}>{meta.support}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Valid domain of X
              </div>
            </div>
          </div>
        </div>

      </div>
      </div>
    </div>
  );
};
