import type { LucideIcon } from 'lucide-react';
import { Loader2 } from 'lucide-react';

type Variant = 'primary' | 'accent' | 'secondary' | 'outline';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  icon?: LucideIcon;
}

export function Button({
  children,
  variant = 'primary',
  loading,
  icon: Icon,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`btn btn-${variant} ${className}`.trim()}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Loader2 size={20} className="spin" style={{ animation: 'spin 0.8s linear infinite' }} />
      ) : Icon ? (
        <Icon size={20} />
      ) : null}
      {children}
    </button>
  );
}
