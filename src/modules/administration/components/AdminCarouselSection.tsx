import { ArrowDown, ArrowUp, Check, Eye, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEMO_CENTRES } from '../../../data/demo/centres';
import { DEMO_FORMATIONS } from '../../../data/demo/formations';
import { getDemoStore, updateCarouselConfig } from '../../../repositories/demo/demoStore';
import type { AdminUser, CarouselItemConfig } from '../../../types/admin';
import type { Formation } from '../../../types/domain';
import { clampCarouselInterval } from '../../../utils/validation';
import { Button } from '../../../components/ui/Button';
import { FeaturedCarousel } from '../../home/components/FeaturedCarousel';

interface AdminCarouselSectionProps {
  user: AdminUser;
  storeVersion: number;
}

export function AdminCarouselSection({ user, storeVersion }: AdminCarouselSectionProps) {
  void storeVersion;
  const initialConfig = getDemoStore().carousel;
  const [items, setItems] = useState<CarouselItemConfig[]>(() =>
    [...initialConfig.items].sort((a, b) => a.order - b.order),
  );
  const [intervalSeconds, setIntervalSeconds] = useState(() => clampCarouselInterval(initialConfig.intervalSeconds));
  const [previewOpen, setPreviewOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function toggleItem(formationId: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.formationId === formationId ? { ...item, enabled: !item.enabled } : item,
      ),
    );
    setFeedback(null);
  }

  function moveItem(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next.map((entry, idx) => ({ ...entry, order: idx + 1 }));
    });
    setFeedback(null);
  }

  function handleSave() {
    const safeInterval = clampCarouselInterval(intervalSeconds);
    const activeCount = items.filter((i) => i.enabled).length;
    if (activeCount === 0) {
      setFeedback('Activez au moins une formation avant d’enregistrer le carrousel.');
      return;
    }
    updateCarouselConfig(items, safeInterval, user);
    setIntervalSeconds(safeInterval);
    setFeedback(
      `Carrousel publié (${activeCount} formation(s) active(s), durée réglée à ${safeInterval} secondes).`,
    );
  }

  const previewFormations: Formation[] = useMemo(() => {
    const store = getDemoStore();
    return items
      .filter((entry) => entry.enabled)
      .map((entry) => {
        const base = DEMO_FORMATIONS.find((f) => f.id === entry.formationId);
        if (!base) return null;
        const published = store.formations[base.id]?.published;
        if (!published) return base;
        return {
          ...base,
          shortDescription: published.shortDescription,
          duration: published.duration,
          tuitionLabel: published.tuitionLabel,
          nextSessionDate: published.nextSessionDate,
          registrationDeadline: published.registrationDeadline,
          availability: published.availability,
        };
      })
      .filter((item): item is Formation => item !== null);
  }, [items]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl md:text-3xl text-[var(--color-brand-950)] tracking-tight">
          Formations à la une (carrousel)
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Sélectionnez les formations affichées, ajustez leur ordre et réglez la durée d’affichage entre 1 et 5 secondes. L’animation horizontale (800 ms, sans zoom) et le style restent verrouillés.
        </p>
      </div>

      {feedback && (
        <div className="rounded-[var(--radius-md)] bg-[var(--color-brand-50)] border border-[var(--color-border)] px-4 py-3 text-sm text-[var(--color-brand-900)]">
          {feedback}
        </div>
      )}

      <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-6">
        {/* Durée configurable de 1 à 5 secondes */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[var(--color-border)]">
          <div>
            <label
              htmlFor="carousel-duration-slider"
              className="font-display font-semibold text-base text-[var(--color-brand-950)] block"
            >
              Durée d’affichage par diapositive
            </label>
            <p className="text-xs text-[var(--color-text-muted)]">
              Choisissez la cadence de rotation : de 1 à 5 secondes.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <input
              id="carousel-duration-slider"
              type="range"
              min={1}
              max={5}
              step={1}
              value={intervalSeconds}
              onChange={(e) => setIntervalSeconds(Number(e.target.value))}
              className="w-40 accent-[var(--color-brand-900)]"
            />
            <span className="font-display font-bold text-lg text-[var(--color-brand-950)] tabular-nums w-14 text-right">
              {intervalSeconds} s
            </span>
          </div>
        </div>

        {/* Liste ordonnée */}
        <div className="divide-y divide-[var(--color-border)]">
          {items.map((entry, idx) => {
            const base = DEMO_FORMATIONS.find((f) => f.id === entry.formationId);
            if (!base) return null;
            return (
              <div
                key={entry.formationId}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="flex items-center gap-3.5">
                  <span className="font-display font-bold text-sm text-[var(--color-text-muted)] tabular-nums w-6">
                    {idx + 1}.
                  </span>
                  <input
                    id={`toggle-${entry.formationId}`}
                    type="checkbox"
                    checked={entry.enabled}
                    onChange={() => toggleItem(entry.formationId)}
                    className="w-4 h-4 accent-[var(--color-brand-900)] cursor-pointer"
                  />
                  <label htmlFor={`toggle-${entry.formationId}`} className="cursor-pointer">
                    <span className="font-display font-semibold text-sm text-[var(--color-brand-950)] block">
                      {base.title}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {base.category} · {base.duration} · {entry.enabled ? 'Affichée' : 'Masquée'}
                    </span>
                  </label>
                </div>

                <div className="flex items-center gap-2 pl-9 sm:pl-0">
                  <button
                    type="button"
                    aria-label={`Monter ${base.title}`}
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Descendre ${base.title}`}
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] text-[var(--color-brand-900)] hover:bg-[var(--color-brand-50)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => setPreviewOpen(true)}>
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Prévisualiser le carrousel</span>
          </Button>
          <Button variant="accent" size="sm" onClick={handleSave}>
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Enregistrer et publier</span>
          </Button>
        </div>
      </div>

      {/* Prévisualisation en direct */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-[var(--color-bg-page)] rounded-[var(--radius-xl)] max-w-5xl w-full overflow-hidden shadow-[var(--shadow-elevated)] max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white px-6 py-4 border-b border-[var(--color-border)] flex items-center justify-between sticky top-0 z-10">
              <span className="font-display font-semibold text-sm text-[var(--color-brand-950)]">
                Prévisualisation — cadence {intervalSeconds} secondes
              </span>
              <button
                type="button"
                aria-label="Fermer la prévisualisation"
                onClick={() => setPreviewOpen(false)}
                className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-brand-950)] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-2 md:p-4">
              {previewFormations.length > 0 ? (
                <FeaturedCarousel
                  formations={previewFormations}
                  centres={DEMO_CENTRES}
                  configuredIntervalSeconds={intervalSeconds}
                />
              ) : (
                <p className="p-10 text-center text-sm text-[var(--color-text-muted)]">
                  Activez au moins une formation pour prévisualiser le carrousel.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
