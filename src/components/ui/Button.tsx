import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'outlineInverse' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-brand-900)] text-white hover:bg-[var(--color-brand-800)] border border-transparent',
  accent:
    'bg-[var(--color-accent-600)] text-white hover:bg-[var(--color-accent-700)] border border-transparent',
  secondary:
    'bg-white text-[var(--color-brand-900)] border border-[var(--color-border-strong)] hover:bg-[var(--color-brand-50)] hover:border-[var(--color-brand-700)]',
  outlineInverse:
    'bg-transparent text-white border border-white/45 hover:bg-white/12 hover:border-white',
  ghost:
    'bg-transparent text-[var(--color-brand-800)] hover:bg-[var(--color-brand-50)] border border-transparent',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm min-h-[40px]',
  md: 'px-5 py-2.5 text-sm min-h-[44px]',
  lg: 'px-6 py-3 text-base min-h-[48px]',
};

function composeClasses(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  return [
    'inline-flex items-center justify-center gap-2 font-medium rounded-[var(--radius-md)]',
    'whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-[160ms]',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    variantClasses[variant],
    sizeClasses[size],
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}

interface ButtonProps extends CommonProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  type?: 'button' | 'submit' | 'reset';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={composeClasses(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

interface LinkButtonProps extends CommonProps {
  to: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export function LinkButton({
  to,
  variant = 'primary',
  size = 'md',
  className,
  onClick,
  ariaLabel,
  children,
}: LinkButtonProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label={ariaLabel}
      className={composeClasses(variant, size, className)}
    >
      {children}
    </Link>
  );
}
