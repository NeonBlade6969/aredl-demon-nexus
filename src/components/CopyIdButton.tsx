import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyIdButtonProps {
  levelId: number;
  compact?: boolean;
  className?: string;
}

export const CopyIdButton: React.FC<CopyIdButtonProps> = ({
  levelId,
  compact = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(String(levelId));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const el = document.createElement('textarea');
      el.value = String(levelId);
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copy Level ID: ${levelId}`}
      className={`inline-flex items-center gap-1.5 rounded-lg font-mono text-xs font-medium transition-all ${
        copied
          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
          : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 border border-rose-500/30 hover:border-rose-400/50'
      } ${compact ? 'px-2 py-1' : 'px-3 py-1.5'} ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span>Copied {levelId}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-rose-400" />
          <span>{compact ? levelId : `Copy ID: ${levelId}`}</span>
        </>
      )}
    </button>
  );
};
