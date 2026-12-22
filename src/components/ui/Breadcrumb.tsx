import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { BreadcrumbEntry } from '../../types/navigation';

interface BreadcrumbProps {
  entries: BreadcrumbEntry[];
  inverse?: boolean;
}

export function Breadcrumb({ entries, inverse = false }: BreadcrumbProps) {
  return (
    <nav aria-label="Fil d'Ariane" className="mb-6">
      <ol
        className={`flex flex-wrap items-center gap-1.5 text-sm ${
          inverse ? 'text-white/80' : 'text-[var(--color-text-muted)]'
        }`}
      >
        {entries.map((entry, idx) => {
          const isLast = idx === entries.length - 1;
          return (
            <li key={`${entry.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="w-4 h-4 opacity-60 shrink-0" aria-hidden="true" />}
              {entry.to && !isLast ? (
                <Link
                  to={entry.to}
                  className={`hover:underline transition-colors ${
                    inverse ? 'hover:text-white' : 'hover:text-[var(--color-brand-900)]'
                  }`}
                >
                  {entry.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={inverse ? 'text-white font-medium' : 'text-[var(--color-brand-950)] font-medium'}
                >
                  {entry.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
