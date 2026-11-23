import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import { PlotDataPoint, DistributionType, CalcMode } from '../types/distribution';

interface DistributionPlotProps {
  data: PlotDataPoint[];
  type: DistributionType;
  plotType: 'pmfPdf' | 'cdf';
  calcMode: CalcMode;
  quantileValue?: number;
  lowerBound: number;
  upperBound: number;
}

export const DistributionPlot: React.FC<DistributionPlotProps> = ({
  data,
  type,
  plotType,
  calcMode,
  quantileValue,
  lowerBound,
  upperBound,
}) => {
  if (!data || data.length === 0) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>No plot data available</div>;
  }

  const yLabel = plotType === 'cdf' ? 'Cumulative F(x)' : type === 'discrete' ? 'PMF: P(X = x)' : 'PDF: f(x)';

  return (
    <div style={{ width: '100%', height: 350, position: 'relative' }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 15, right: 25, left: 0, bottom: 25 }}
        >
          <defs>
            <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="shadedIntervalGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.7} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.5} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />

          <XAxis
            dataKey="x"
            type="number"
            domain={['dataMin', 'dataMax']}
            tick={{ fontSize: 12, fill: '#64748b' }}
            tickFormatter={(val) => (type === 'discrete' ? `${val}` : Number(val.toFixed(2)).toString())}
            label={{
              value: type === 'discrete' ? 'Outcome (x)' : 'Value (x)',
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
            tickFormatter={(val) => Number(val.toFixed(3)).toString()}
            label={{
              value: yLabel,
              angle: -90,
              position: 'insideLeft',
              offset: 15,
              fontSize: 12,
              fill: '#475569',
              fontWeight: 500,
            }}
          />

          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const pt = payload[0].payload as PlotDataPoint;
                return (
                  <div
                    style={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      color: '#ffffff',
                      padding: '0.5rem 0.8rem',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2)',
                    }}
                  >
                    <div>
                      <strong>x:</strong> {type === 'discrete' ? pt.x : pt.x.toFixed(3)}
                    </div>
                    <div>
                      <strong>{yLabel}:</strong> {pt.y.toFixed(4)}
                    </div>
                    {pt.inRange && (
                      <div style={{ color: '#60a5fa', marginTop: '2px', fontWeight: 600 }}>
                        ✓ Inside selected region
                      </div>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />

          {calcMode === 'quantile' && quantileValue !== undefined && (
            <ReferenceLine
              x={quantileValue}
              stroke="#e11d48"
              strokeWidth={2}
              strokeDasharray="4 4"
              label={{
                value: `Quantile: x ≈ ${Number(quantileValue.toFixed(2))}`,
                fill: '#e11d48',
                fontSize: 12,
                position: 'top',
              }}
            />
          )}

          {type === 'continuous' ? (
            <>
              {/* Full base density curve */}
              <Area
                type="monotone"
                dataKey="y"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#curveGradient)"
                isAnimationActive={false}
              />
              {/* Dynamic probability shaded area */}
              {plotType === 'pmfPdf' && (
                <Area
                  type="monotone"
                  dataKey="shadedY"
                  stroke="#1d4ed8"
                  strokeWidth={0}
                  fill="url(#shadedIntervalGradient)"
                  isAnimationActive={false}
                />
              )}
            </>
          ) : (
            /* Discrete distribution bar representation */
            <Bar
              dataKey="y"
              isAnimationActive={false}
              radius={[4, 4, 0, 0]}
              barSize={Math.max(8, Math.min(28, 400 / data.length))}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.inRange ? '#2563eb' : '#cbd5e1'}
                />
              ))}
            </Bar>
          )}

          {/* Reference lines for interval bounds */}
          {calcMode === 'interval' && (
            <>
              <ReferenceLine x={lowerBound} stroke="#93c5fd" strokeDasharray="3 3" />
              <ReferenceLine x={upperBound} stroke="#93c5fd" strokeDasharray="3 3" />
            </>
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
