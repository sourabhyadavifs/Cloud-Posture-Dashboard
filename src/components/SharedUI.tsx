import React, { useEffect, useRef } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Clock,
  Info,
  ScanSearch,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { CloudProvider, RemediationStatus, SeverityLevel } from '../types';

export function SeverityBadge({ severity }: { severity: SeverityLevel }) {
  const styles: Record<SeverityLevel, { classes: string; Icon: React.ElementType }> = {
    Critical: {
      classes: 'bg-red-50 text-red-800 border-red-200',
      Icon: ShieldAlert,
    },
    High: {
      classes: 'bg-amber-50 text-amber-800 border-amber-200',
      Icon: AlertTriangle,
    },
    Medium: {
      classes: 'bg-sky-50 text-sky-800 border-sky-200',
      Icon: AlertCircle,
    },
    Low: {
      classes: 'bg-slate-100 text-slate-700 border-slate-200',
      Icon: Info,
    },
  };

  const { classes, Icon } = styles[severity];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{severity}</span>
    </span>
  );
}

export function StatusBadge({ status }: { status: RemediationStatus }) {
  const styles: Record<RemediationStatus, { classes: string; Icon: React.ElementType }> = {
    Open: {
      classes: 'bg-slate-100 text-slate-800 border-slate-200',
      Icon: CircleDot,
    },
    'In Progress': {
      classes: 'bg-blue-50 text-blue-800 border-blue-200',
      Icon: Clock,
    },
    'Ready for Verification': {
      classes: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      Icon: ScanSearch,
    },
    'Verification Failed': {
      classes: 'bg-red-50 text-red-800 border-red-200',
      Icon: XCircle,
    },
    Resolved: {
      classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      Icon: CheckCircle2,
    },
  };

  const { classes, Icon } = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function ProviderMark({ provider }: { provider: CloudProvider }) {
  const palette: Record<CloudProvider, string> = {
    AWS: 'text-amber-800 bg-amber-50 border-amber-200',
    Azure: 'text-sky-800 bg-sky-50 border-sky-200',
    GCP: 'text-indigo-800 bg-indigo-50 border-indigo-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-xs font-medium whitespace-nowrap ${palette[provider]}`}
    >
      {provider}
    </span>
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function Modal({ open, onClose, title, description, children }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = `modal-title-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  useEffect(() => {
    if (!open) return;
    const previousFocused = document.activeElement as HTMLElement | null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    // Focus the modal container on open for keyboard accessibility
    panelRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-xl outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-semibold text-slate-900">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm text-slate-600">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
