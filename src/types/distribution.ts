export type DistributionType = 'continuous' | 'discrete';

export interface ParameterDef {
  id: string;
  label: string;
  symbol: string;
  description: string;
  min: number;
  max: number;
  step: number;
  default: number;
  integerOnly?: boolean;
}

export interface DistributionMeta {
  id: string;
  name: string;
  family: string;
  type: DistributionType;
  support: string;
  description: string;
  useCases: string[];
  realWorldScenario: string;
  parameters: ParameterDef[];
  pmfPdfFormula: string;
  cdfFormula: string;
  meanFormula: string;
  varianceFormula: string;
  rFunctions: {
    density: string;
    probability: string;
    quantile: string;
    random: string;
  };
  rExampleSnippet: string;
}

export interface DistributionStats {
  mean: number;
  variance: number;
  sd: number;
  support: string;
}

export type CalcMode = 'interval' | 'leftTail' | 'rightTail' | 'quantile';

export interface PlotDataPoint {
  x: number;
  y: number;
  shadedY?: number;
  inRange: boolean;
  label?: string;
}
