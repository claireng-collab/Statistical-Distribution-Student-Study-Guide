import React, { useState } from 'react';
import { Copy, Check, Terminal, Info } from 'lucide-react';

interface RCodeCalloutProps {
  code: string;
  explanation: string;
  title?: string;
}

export const RCodeCallout: React.FC<RCodeCalloutProps> = ({
  code,
  explanation,
  title = 'Reactive Base R Code Snippet',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="code-callout-container">
      <div className="code-callout-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Terminal size={15} color="#38bdf8" />
          <span>{title}</span>
        </div>
        <button
          onClick={handleCopy}
          className="copy-btn"
          title="Copy R code to clipboard"
          aria-label="Copy R code"
        >
          {copied ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <pre className="code-block">
        <code>{code}</code>
      </pre>

      {explanation && (
        <div className="code-explanation">
          <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{explanation}</span>
        </div>
      )}
    </div>
  );
};
