import { Info } from 'lucide-react';

interface DemoNoticeBannerProps {
  message?: string;
}

export function DemoNoticeBanner({
  message = "Environnement de démonstration : les tarifs, dates, témoignages et coordonnées affichés sont fictifs.",
}: DemoNoticeBannerProps) {
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-brand-50)] px-4 py-3 text-sm text-[var(--color-text-secondary)] flex items-start gap-3">
      <Info className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-brand-700)]" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
