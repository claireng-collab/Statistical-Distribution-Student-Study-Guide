import React from 'react';
import { renderToString } from 'katex';
import 'katex/dist/katex.min.css';

interface MathFormulaProps {
  formula: string;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({ formula, className }) => (
  <div
    className={className}
    dangerouslySetInnerHTML={{
      __html: renderToString(formula, { displayMode: true, throwOnError: true }),
    }}
  />
);
