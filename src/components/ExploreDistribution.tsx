import React, { useState, useMemo } from 'react';
import { DISTRIBUTION_CATALOG } from '../data/distributionCatalog';
import { DistributionId, computeQuantile } from '../lib/distributions';
import { CalcMode } from '../types/distribution';
import { generatePlotData } from '../lib/plotting';
import { calculateProbability } from '../lib/probability';
import { computeDistributionStats, getDomainBounds } from '../lib/distributions';
import { validateParams } from '../lib/validation';
import { DistributionPlot } from './DistributionPlot';
import { RCodeCallout } from './RCodeCallout';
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
    setParams(validated.sanitized);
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
      highlightInterval: calcMode !== 'quantile',
      plotType,
      customDomain: domain,
    });
  }, [selectedDistId, meta.type, params, lowerBound, upperBound, calcMode, plotType, domain]);

  const stepSize = meta.type === 'discrete' ? 1 : (domain.max - domain.min) / 100;

  return (
    <div className="explore-grid">
      {/* Left Sidebar: Distribution Selection & Parameter Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Distribution Selector Card */}
        <div className="card">
          <div className="card-title">
            <Layers size={18} color="#2563eb" />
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
              <optgroup label="Continuous Distributions">
                <option value="normal">Normal (Gaussian)</option>
                <option value="exponential">Exponential</option>
                <option value="gamma">Gamma</option>
                <option value="uniform_continuous">Uniform (Continuous)</option>
              </optgroup>
              <optgroup label="Discrete Distributions">
                <option value="binomial">Binomial</option>
                <option value="poisson">Poisson</option>
                <option value="negative_binomial">Negative Binomial</option>
                <option value="geometric">Geometric</option>
                <option value="uniform_discrete">Uniform (Discrete)</option>
                <option value="bernoulli">Bernoulli</option>
              </optgroup>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <span className={`badge ${meta.type === 'continuous' ? 'badge-blue' : 'badge-purple'}`}>
              {meta.type.toUpperCase()}
            </span>
            <span className="badge badge-teal">{meta.family}</span>
          </div>
        </div>

        {/* Interactive Parameter Controls */}
        <div className="card">
          <div className="card-title">
            <Sliders size={18} color="#2563eb" />
            <span>Parameter Controls</span>
          </div>

          {meta.parameters.map((param) => {
            const currentVal = params[param.id] ?? param.default;
            return (
              <div key={param.id} className="control-group">
                <div className="control-label-row">
                  <span className="control-label">
                    {param.label} ({param.symbol})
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
            <Calculator size={18} color="#2563eb" />
            <span>Probability & Shading</span>
          </div>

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

      {/* Right Main Panel: Distribution Plot, Statistics, R Code Callout, and Conceptual Overview */}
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
                {meta.type === 'continuous' ? 'Probability Density Function (PDF)' : 'Probability Mass Function (PMF)'} with dynamic interval shading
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

          {/* Chart Component */}
          <DistributionPlot
            data={chartData}
            type={meta.type}
            plotType={plotType}
            calcMode={calcMode}
            quantileValue={calcMode === 'quantile' ? quantileValue : undefined}
            lowerBound={lowerBound}
            upperBound={upperBound}
          />

          {/* R Code Callout directly beneath the graphic */}
          <RCodeCallout
            code={probResult.rCode}
            explanation={probResult.explanation}
            title={`Equivalent Base R Code (${meta.name})`}
          />
        </div>

        {/* Summary Statistics Card */}
        <div className="card">
          <div className="card-title">
            <Sparkles size={18} color="#2563eb" />
            <span>Theoretical Summary Metrics</span>
          </div>

          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-label">Expected Value E[X]</div>
              <div className="stat-value">{stats.mean.toFixed(3)}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Formula: {meta.meanFormula}
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-label">Variance Var(X)</div>
              <div className="stat-value">{stats.variance.toFixed(3)}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Formula: {meta.varianceFormula}
              </div>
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

        {/* Conceptual Understanding & Real-World Example Card */}
        <div className="card">
          <div className="card-title">
            <BookOpen size={18} color="#2563eb" />
            <span>Concept Overview & Application</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <div>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                Mathematical Formulation
              </h4>
              <div
                style={{
                  background: 'var(--bg-subtle)',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.82rem',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-light)',
                  marginBottom: '0.75rem',
                }}
              >
                {meta.pmfPdfFormula}
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {meta.description}
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                Real-World Teaching Scenario
              </h4>
              <div
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.75rem',
                  fontSize: '0.85rem',
                  color: '#166534',
                  marginBottom: '0.75rem',
                  lineHeight: 1.5,
                }}
              >
                {meta.realWorldScenario}
              </div>

              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                Common Statistical Use Cases:
              </h4>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                {meta.useCases.map((uc, i) => (
                  <li key={i}>{uc}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
