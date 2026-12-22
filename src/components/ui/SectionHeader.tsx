import type { ReactNode } from 'react';

interface SectionHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  inverse?: boolean;
}

export function SectionHeader({
  kicker,
  title,
  description,
  action,
  align = 'left',
  inverse = false,
}: SectionHeaderProps) {
  const isCenter = align === 'center';

  return (
    <div
      className={`flex flex-col gap-4 ${
        isCenter ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={isCenter ? 'max-w-2xl' : 'max-w-2xl'}>
        {kicker && (
          <p
            className={`text-sm font-semibold mb-2 ${
              inverse ? 'text-[#f6be86]' : 'text-[var(--color-accent-700)]'
            }`}
          >
            {kicker}
          </p>
        )}
        <h2
          className={`font-display font-bold tracking-tight leading-tight text-[var(--text-h2)] ${
            inverse ? 'text-white' : 'text-[var(--color-brand-950)]'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-3 text-base leading-relaxed max-w-[65ch] ${
              inverse ? 'text-[var(--color-text-inverse-muted)]' : 'text-[var(--color-text-secondary)]'
            } ${isCenter ? 'mx-auto' : ''}`}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
