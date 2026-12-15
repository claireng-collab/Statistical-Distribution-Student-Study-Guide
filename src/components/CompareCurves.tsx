import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { DISTRIBUTION_CATALOG } from '../data/distributionCatalog';
import { generateComparisonPlotData, ComparisonCurveConfig } from '../lib/plotting';
import { Sliders, Layers, BarChart2, TrendingUp, HelpCircle } from 'lucide-react';

interface PresetComparison {
  id: string;
  name: string;
  description: string;
  teachingPoint: string;
  curves: ComparisonCurveConfig[];
}

const PRESETS: PresetComparison[] = [
  {
    id: 'overdispersion',
    name: 'Poisson vs Negative Binomial (Overdispersion)',
    description:
      'Compare Poisson(λ = 5) with Negative Binomial having identical mean (E[X] = 5) but extra variance.',
    teachingPoint:
      'While Poisson enforces Equidispersion (Var = Mean = 5), Negative Binomial has heavier tails and higher dispersion (Var = 11.25), capturing unobserved heterogeneity in real count data.',
    curves: [
      { id: 'poisson', label: 'Poisson (λ = 5, Var = 5)', color: '#2563eb', params: { lambda: 5 } },
      { id: 'negative_binomial', label: 'NegBinom (r = 4, p = 0.444, Var = 11.25)', color: '#be123c', params: { r: 4, p: 0.444 } },
    ],
  },
  {
    id: 'exponential_gamma',
    name: 'Exponential vs Gamma (Waiting for 1 vs α Events)',
    description:
      'Exponential is a Gamma with shape α = 1. As shape α increases to 3, the peak shifts right and variance tightens relative to the mean.',
    teachingPoint:
      'Exponential waiting times peak at zero with immediate high probability mass, whereas Gamma(α = 3) requires waiting for 3 consecutive arrivals, resulting in a unimodal bell-like rightward hump.',
    curves: [
      { id: 'exponential', label: 'Exponential (rate = 1, wait for 1 event)', color: '#2563eb', params: { rate: 1 } },
      { id: 'gamma', label: 'Gamma (shape = 3, rate = 1, wait for 3 events)', color: '#047857', params: { shape: 3, rate: 1 } },
    ],
  },
  {
    id: 'normal_variance',
    name: 'Normal Spread & Precision (Effect of σ)',
    description:
      'Compare standard Normal(0, 1) against higher variance Normal(0, 2) and tighter Normal(0, 0.5).',
    teachingPoint:
      'Larger standard deviation σ flattens the curve and fattens the tails, but the total area under each curve remains strictly equal to 1.0.',
    curves: [
      { id: 'normal', label: 'Standard Normal (μ = 0, σ = 1)', color: '#2563eb', params: { mean: 0, sd: 1 } },
      { id: 'normal', label: 'High Variance (μ = 0, σ = 2)', color: '#be123c', params: { mean: 0, sd: 2 } },
      { id: 'normal', label: 'Tight Spread (μ = 0, σ = 0.5)', color: '#047857', params: { mean: 0, sd: 0.5 } },
    ],
  },
  {
    id: 'binomial_poisson',
    name: 'Binomial vs Poisson (Law of Rare Events)',
    description:
      'Binomial(n = 30, p = 0.1) compared to its Poisson limit (λ = np = 3).',
    teachingPoint:
      'When the number of trials n is moderately large and event probability p is small, the Binomial distribution converges closely to the Poisson distribution with parameter λ = n·p.',
    curves: [
      { id: 'binomial', label: 'Binomial (n = 30, p = 0.10)', color: '#6d28d9', params: { n: 30, p: 0.1 } },
      { id: 'poisson', label: 'Poisson Approximation (λ = 3)', color: '#b45309', params: { lambda: 3 } },
    ],
  },
];

export const CompareCurves: React.FC = () => {
  const [activePresetIndex, setActivePresetIndex] = useState<number>(0);
  const [plotType, setPlotType] = useState<'pmfPdf' | 'cdf'>('pmfPdf');

  // Working copy of curve configurations
  const [curves, setCurves] = useState<ComparisonCurveConfig[]>(PRESETS[0].curves);

  const handleSelectPreset = (index: number) => {
    setActivePresetIndex(index);
    setCurves(PRESETS[index].curves);
  };

  const handleParamChange = (curveIdx: number, paramKey: string, val: number) => {
    setCurves((prev) => {
      const copy = [...prev];
      copy[curveIdx] = {
        ...copy[curveIdx],
        params: { ...copy[curveIdx].params, [paramKey]: val },
      };
      return copy;
    });
  };

  const activePreset = PRESETS[activePresetIndex];

  // Generate comparison plot data
  const { points } = useMemo(() => {
    return generateComparisonPlotData(curves, plotType);
  }, [curves, plotType]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Banner: Preset Scenario Selector */}
      <div className="card">
        <div className="card-title">
          <Layers size={18} color="#2563eb" />
          <span>Curated Pedagogical Comparisons</span>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Select a comparison scenario to examine how different probability models relate in shape, variance, and limiting behavior.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.75rem' }}>
          {PRESETS.map((preset, idx) => {
            const isSelected = idx === activePresetIndex;
            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(idx)}
                style={{
                  textAlign: 'left',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-light)',
                  background: isSelected ? 'var(--primary-light)' : '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                  {preset.name}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem', lineHeight: 1.4 }}>
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Comparison Area: Chart + Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        {/* Overlay Plot */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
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
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                {activePreset.name}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Visualizing shape differences on a common horizontal axis
              </p>
            </div>

            <div className="nav-tabs" style={{ margin: 0 }}>
              <button
                onClick={() => setPlotType('pmfPdf')}
                className={`nav-tab-btn ${plotType === 'pmfPdf' ? 'active' : ''}`}
              >
                <BarChart2 size={15} />
                <span>Density / Mass Overlay</span>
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

          <div style={{ width: '100%', height: 380 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points} margin={{ top: 15, right: 25, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="x"
                  type="number"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickFormatter={(val) => Number(val.toFixed(2)).toString()}
                  label={{
                    value: 'Outcome (x)',
                    position: 'insideBottom',
                    offset: -15,
                    fontSize: 12,
                    fill: '#475569',
                    fontWeight: 500,
                  }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  domain={[0, plotType === 'cdf' ? 1.05 : 'auto']}
                  label={{
                    value: plotType === 'cdf' ? 'Cumulative F(x)' : 'Probability / Density',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 15,
                    fontSize: 12,
                    fill: '#475569',
                    fontWeight: 500,
                  }}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div
                          style={{
                            background: 'rgba(15, 23, 42, 0.95)',
                            color: '#ffffff',
                            padding: '0.6rem 0.85rem',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                          }}
                        >
                          <div style={{ marginBottom: '4px', borderBottom: '1px solid #334155', paddingBottom: '2px' }}>
                            <strong>x:</strong> {Number(label).toFixed(2)}
                          </div>
                          {payload.map((entry, i) => (
                            <div key={i} style={{ color: entry.color, marginTop: '2px' }}>
                              <span>{curves[i]?.label.split('(')[0]}:</span>{' '}
                              <strong>{Number(entry.value).toFixed(4)}</strong>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '10px', fontSize: '0.82rem' }}
                  formatter={(_value, _entry, index) => (
                    <span style={{ color: curves[index]?.color, fontWeight: 600 }}>
                      {curves[index]?.label}
                    </span>
                  )}
                />

                {curves.map((curve, idx) => (
                  <Line
                    key={idx}
                    type="monotone"
                    dataKey={`curve_${idx}`}
                    stroke={curve.color}
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Educational Interpretation Box */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.85rem 1rem',
              marginTop: '1rem',
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'flex-start',
            }}
          >
            <HelpCircle size={18} color="#2563eb" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                Statistical Insight & Takeaway:
              </div>
              <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {activePreset.teachingPoint}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Parameter Sliders for Each Curve */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <div className="card-title">
              <Sliders size={18} color="#2563eb" />
              <span>Adjust Curve Parameters</span>
            </div>

            {curves.map((curve, curveIdx) => {
              const meta = DISTRIBUTION_CATALOG[curve.id];
              return (
                <div
                  key={curveIdx}
                  style={{
                    borderLeft: `4px solid ${curve.color}`,
                    paddingLeft: '0.75rem',
                    marginBottom: '1.25rem',
                  }}
                >
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: curve.color, marginBottom: '0.5rem' }}>
                    {curve.label}
                  </div>

                  {meta.parameters.map((param) => {
                    const currentVal = curve.params[param.id] ?? param.default;
                    return (
                      <div key={param.id} className="control-group" style={{ marginBottom: '0.75rem' }}>
                        <div className="control-label-row">
                          <span className="control-label" style={{ fontSize: '0.8rem' }}>
                            {param.label} ({param.symbol})
                          </span>
                          <span className="control-val" style={{ fontSize: '0.75rem' }}>
                            {currentVal}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={param.min}
                          max={param.max}
                          step={param.step}
                          value={currentVal}
                          onChange={(e) => handleParamChange(curveIdx, param.id, parseFloat(e.target.value))}
                          className="slider-input"
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
