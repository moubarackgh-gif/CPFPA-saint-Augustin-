import { RotateCcw, Search } from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  FORMATION_CATEGORIES,
} from '../../../services/formationService';
import type {
  AvailabilityStatus,
  FormationCategory,
  TrainingCentre,
} from '../../../types/domain';

interface FormationFiltersProps {
  search: string;
  category: FormationCategory | 'Toutes';
  centreId: string;
  availability: AvailabilityStatus | 'Toutes';
  centres: TrainingCentre[];
  resultCount: number;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: FormationCategory | 'Toutes') => void;
  onCentreChange: (value: string) => void;
  onAvailabilityChange: (value: AvailabilityStatus | 'Toutes') => void;
  onReset: () => void;
}

export function FormationFilters({
  search,
  category,
  centreId,
  availability,
  centres,
  resultCount,
  onSearchChange,
  onCategoryChange,
  onCentreChange,
  onAvailabilityChange,
  onReset,
}: FormationFiltersProps) {
  const hasActiveFilters =
    search.trim().length > 0 ||
    category !== 'Toutes' ||
    centreId !== 'tous' ||
    availability !== 'Toutes';

  return (
    <div className="bg-white border border-[var(--color-border)] rounded-[var(--radius-lg)] p-5 md:p-6 space-y-5">
      {/* Ligne 1 : Recherche + sélecteurs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5">
          <label
            htmlFor="catalog-search"
            className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5"
          >
            Rechercher une formation
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Ex. conduite, délégué, gestion…"
              className="w-full min-h-[44px] pl-10 pr-4 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="catalog-centre"
            className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5"
          >
            Centre de formation
          </label>
          <select
            id="catalog-centre"
            value={centreId}
            onChange={(event) => onCentreChange(event.target.value)}
            className="w-full min-h-[44px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] text-[var(--color-text-primary)] focus:bg-white transition-colors"
          >
            <option value="tous">Tous les centres</option>
            {centres.map((centre) => (
              <option key={centre.id} value={centre.id}>
                {centre.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="catalog-availability"
            className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5"
          >
            Disponibilité
          </label>
          <select
            id="catalog-availability"
            value={availability}
            onChange={(event) =>
              onAvailabilityChange(event.target.value as AvailabilityStatus | 'Toutes')
            }
            className="w-full min-h-[44px] px-3.5 text-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg-page)] text-[var(--color-text-primary)] focus:bg-white transition-colors"
          >
            {AVAILABILITY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option === 'Toutes' ? 'Toutes les disponibilités' : option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ligne 2 : Catégories interactives + compteur / réinitialisation */}
      <div className="pt-4 border-t border-[var(--color-border)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[var(--color-bg-subtle)] rounded-[var(--radius-md)]"
          role="group"
          aria-label="Filtrer par catégorie"
        >
          {FORMATION_CATEGORIES.map((cat) => {
            const isActive = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-[var(--radius-sm)] whitespace-nowrap shrink-0 cursor-pointer transition-colors min-h-[36px] ${
                  isActive
                    ? 'bg-white text-[var(--color-brand-950)] shadow-xs'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-brand-950)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-4 text-sm">
          <p className="text-[var(--color-text-muted)] tabular-nums">
            <strong className="text-[var(--color-brand-950)] font-semibold">{resultCount}</strong>{' '}
            formation{resultCount > 1 ? 's' : ''} trouvée{resultCount > 1 ? 's' : ''}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-brand-800)] hover:text-[var(--color-accent-700)] cursor-pointer transition-colors min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
