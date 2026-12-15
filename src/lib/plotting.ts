import { DistributionId, ParamValues, computePdf, computeCdf, getDomainBounds } from './distributions';
import { CalcMode, DistributionType, PlotDataPoint } from '../types/distribution';

export interface GeneratePlotOptions {
  id: DistributionId;
  type: DistributionType;
  params: ParamValues;
  lowerBound: number;
  upperBound: number;
  calcMode: CalcMode;
  plotType?: 'pmfPdf' | 'cdf';
  customDomain?: { min: number; max: number };
}

/**
 * Generate chart-ready data points for Recharts
 */
export function generatePlotData(options: GeneratePlotOptions): PlotDataPoint[] {
  const {
    id,
    type,
    params,
    lowerBound,
    upperBound,
    calcMode,
    plotType = 'pmfPdf',
    customDomain,
  } = options;
  const highlightInterval = calcMode !== 'quantile';

  const domain = customDomain || getDomainBounds(id, params);
  const shadingLowerBound = calcMode === 'leftTail' ? domain.min : lowerBound;
  const shadingUpperBound = calcMode === 'rightTail' ? domain.max : upperBound;

  if (type === 'discrete') {
    const minK = Math.max(0, Math.floor(domain.min));
    const maxK = Math.ceil(domain.max);
    const points: PlotDataPoint[] = [];

    const effectiveLower = Math.ceil(shadingLowerBound);
    const effectiveUpper = Math.floor(shadingUpperBound);

    for (let k = minK; k <= maxK; k++) {
      const y = plotType === 'cdf'
        ? computeCdf(id, k, params)
        : computePdf(id, k, params);

      const inRange = highlightInterval && k >= effectiveLower && k <= effectiveUpper;

      points.push({
        x: k,
        y: Number(y.toFixed(5)),
        shadedY: inRange ? Number(y.toFixed(5)) : 0,
        inRange,
        label: `x = ${k}`,
      });
    }

    return points;
  } else {
    // Continuous distribution
    const numPoints = 180;
    const step = (domain.max - domain.min) / numPoints;
    const points: PlotDataPoint[] = [];

    for (let i = 0; i <= numPoints; i++) {
      const x = domain.min + i * step;
      const y = plotType === 'cdf'
        ? computeCdf(id, x, params)
        : computePdf(id, x, params);

      const inRange = highlightInterval && x >= shadingLowerBound && x <= shadingUpperBound;

      points.push({
        x: Number(x.toFixed(4)),
        y: Number(y.toFixed(5)),
        shadedY: inRange ? Number(y.toFixed(5)) : 0,
        inRange,
      });
    }

    return points;
  }
}

export interface ComparisonCurveConfig {
  id: DistributionId;
  label: string;
  color: string;
  params: ParamValues;
}

export interface ComparisonPlotPoint {
  x: number;
  [key: string]: number;
}

/**
 * Generate combined overlay data for Compare Curves tab
 */
export function generateComparisonPlotData(
  curves: ComparisonCurveConfig[],
  plotType: 'pmfPdf' | 'cdf'
): { points: ComparisonPlotPoint[]; xMin: number; xMax: number } {
  if (curves.length === 0) return { points: [], xMin: 0, xMax: 10 };

  // Calculate union domain across all selected curves
  let globalMin = Infinity;
  let globalMax = -Infinity;
  let hasDiscrete = false;
  let hasContinuous = false;

  curves.forEach((c) => {
    const b = getDomainBounds(c.id, c.params);
    if (b.min < globalMin) globalMin = b.min;
    if (b.max > globalMax) globalMax = b.max;
    if (['bernoulli', 'binomial', 'poisson', 'negative_binomial', 'geometric', 'uniform_discrete'].includes(c.id)) {
      hasDiscrete = true;
    } else {
      hasContinuous = true;
    }
  });

  // Clamp reasonable defaults
  if (globalMin === Infinity) globalMin = 0;
  if (globalMax === -Infinity) globalMax = 10;
  if (globalMax - globalMin < 0.1) globalMax = globalMin + 1;

  const points: ComparisonPlotPoint[] = [];

  if (hasDiscrete && !hasContinuous) {
    // Discrete-only comparison: use integer steps
    const minK = Math.max(0, Math.floor(globalMin));
    const maxK = Math.ceil(globalMax);

    for (let k = minK; k <= maxK; k++) {
      const pt: ComparisonPlotPoint = { x: k };
      curves.forEach((c, idx) => {
        const val = plotType === 'cdf'
          ? computeCdf(c.id, k, c.params)
          : computePdf(c.id, k, c.params);
        pt[`curve_${idx}`] = Number(val.toFixed(5));
      });
      points.push(pt);
    }
  } else {
    // Continuous or mixed: use continuous grid
    const numPoints = 160;
    const step = (globalMax - globalMin) / numPoints;

    for (let i = 0; i <= numPoints; i++) {
      const x = globalMin + i * step;
      const pt: ComparisonPlotPoint = { x: Number(x.toFixed(3)) };
      curves.forEach((c, idx) => {
        const val = plotType === 'cdf'
          ? computeCdf(c.id, x, c.params)
          : computePdf(c.id, x, c.params);
        pt[`curve_${idx}`] = Number(val.toFixed(5));
      });
      points.push(pt);
    }
  }

  return { points, xMin: globalMin, xMax: globalMax };
}
