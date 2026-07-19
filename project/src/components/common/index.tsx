import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export { PageHeader, FadeIn, Stagger, StaggerItem } from './PageHeader';

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <Loader2 className={`w-5 h-5 animate-spin text-primary-600 ${className}`} />
  );
}

export function LoadingOverlay({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 dark:border-slate-800" />
        <div className="absolute inset-0 w-12 h-12 rounded-full border-4 border-transparent border-t-primary-600 animate-spin" />
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return <div className={`skeleton h-32 ${className}`} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {icon && (
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ScoreCircle({
  score,
  size = 140,
  label,
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 80
      ? '#22c55e'
      : score >= 60
        ? '#3b82f6'
        : score >= 40
          ? '#f59e0b'
          : '#ef4444';

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth="8"
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth="8"
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-3xl font-bold font-heading"
          style={{ color }}
        >
          {score}
        </span>
        {label && (
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  max = 100,
  className = '',
}: {
  value: number;
  max?: number;
  className?: string;
}) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div
      className={`w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden ${className}`}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-700 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Badge({
  children,
  variant = 'default',
  className = '',
}: {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'primary' | 'accent';
  className?: string;
}) {
  const styles = {
    default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    success: 'bg-success-100 text-success-700 dark:bg-success-500/20 dark:text-success-500',
    warning: 'bg-warning-100 text-warning-600 dark:bg-warning-500/20 dark:text-warning-500',
    danger: 'bg-danger-100 text-danger-600 dark:bg-danger-500/20 dark:text-danger-500',
    primary: 'bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300',
    accent: 'bg-accent-100 text-accent-700 dark:bg-accent-500/20 dark:text-accent-300',
  };
  return <span className={`badge ${styles[variant]} ${className}`}>{children}</span>;
}

export function Card({
  children,
  className = '',
  glass = false,
}: {
  children: ReactNode;
  className?: string;
  glass?: boolean;
}) {
  return (
    <div className={`${glass ? 'glass-card' : 'card'} ${className}`}>
      {children}
    </div>
  );
}
