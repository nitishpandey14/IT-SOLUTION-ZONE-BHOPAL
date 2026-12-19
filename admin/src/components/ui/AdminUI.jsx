import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Info,
} from 'lucide-react';

export function PageHeader({ title, subtitle, backTo, backLabel, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="min-w-0">
        {backTo && (
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-primary mb-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {backLabel || 'Back'}
          </Link>
        )}
        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
          {title}
        </h3>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">{actions}</div>}
    </div>
  );
}

const ALERT_STYLES = {
  success: {
    wrap: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    Icon: CheckCircle2,
    iconClass: 'text-emerald-600',
  },
  error: {
    wrap: 'bg-red-50 border-red-200 text-red-700',
    Icon: AlertCircle,
    iconClass: 'text-red-600',
  },
  info: {
    wrap: 'bg-blue-50 border-blue-200 text-blue-800',
    Icon: Info,
    iconClass: 'text-accent',
  },
};

export function AlertBanner({ type = 'error', message }) {
  if (!message) return null;
  const style = ALERT_STYLES[type] || ALERT_STYLES.error;
  const { Icon } = style;
  return (
    <div
      role="alert"
      className={`border px-4 py-3 rounded-lg text-sm flex items-center gap-2.5 ${style.wrap}`}
    >
      <Icon className={`w-4 h-4 flex-shrink-0 ${style.iconClass}`} />
      <span>{message}</span>
    </div>
  );
}

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="admin-card p-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2.5">
      <Loader2 className="w-4 h-4 animate-spin text-accent" />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="admin-card p-12 text-center">
      {Icon && (
        <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h4 className="font-bold text-slate-900 text-base">{title}</h4>
      {description && <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function FilterStatusTabs({ tabs, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200/70">
      {tabs.map((tab) => {
        const selected = value === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              selected
                ? 'bg-white text-primary shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
