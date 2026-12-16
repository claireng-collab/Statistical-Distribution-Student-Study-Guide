import React from 'react';
import { renderToString } from 'katex';
import 'katex/dist/katex.min.css';

interface MathFormulaProps {
  formula: string;
  className?: string;
  displayMode?: boolean;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  formula,
  className,
  displayMode = true,
}) => {
  const Element = displayMode ? 'div' : 'span';

  return (
    <Element
      className={className}
      dangerouslySetInnerHTML={{
        __html: renderToString(formula, { displayMode, throwOnError: true }),
      }}
    />
  );
};
