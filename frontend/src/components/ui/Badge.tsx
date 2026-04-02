import { ReactNode } from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export const Badge = ({ children, variant = 'primary', className = '' }: BadgeProps) => {
  const variantClasses = {
    primary: 'bg-blue-100 text-blue-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-cyan-100 text-cyan-800',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge = ({ status, className = '' }: StatusBadgeProps) => {
  const statusConfig = {
    pending: { variant: 'warning' as const, label: 'Pending' },
    assigned: { variant: 'info' as const, label: 'Assigned' },
    in_progress: { variant: 'primary' as const, label: 'In Progress' },
    resolved: { variant: 'success' as const, label: 'Resolved' },
    cancelled: { variant: 'danger' as const, label: 'Cancelled' },
    available: { variant: 'success' as const, label: 'Available' },
    busy: { variant: 'warning' as const, label: 'Busy' },
    offline: { variant: 'danger' as const, label: 'Offline' },
  };

  const config = statusConfig[status as keyof typeof statusConfig];
  if (!config) return <Badge className={className}>{status}</Badge>;

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
};
