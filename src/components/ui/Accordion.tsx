import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import type { FaqItem } from '../../types/domain';

interface AccordionProps {
  items: FaqItem[];
  defaultOpenId?: string;
}

export function Accordion({ items, defaultOpenId }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const triggerId = `faq-trigger-${item.id}`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full py-5 flex items-start justify-between gap-6 text-left cursor-pointer group min-h-[48px]"
              >
                <div className="space-y-1">
                  <span className="text-xs font-medium text-[var(--color-text-muted)] block">
                    {item.category}
                  </span>
                  <span className="font-display font-semibold text-base md:text-lg text-[var(--color-brand-950)] group-hover:text-[var(--color-brand-700)] transition-colors">
                    {item.question}
                  </span>
                </div>
                <ChevronDown
                  aria-hidden="true"
                  className={`w-5 h-5 mt-1 shrink-0 text-[var(--color-brand-700)] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="pb-6 pr-8 text-[15px] leading-relaxed text-[var(--color-text-secondary)] max-w-[70ch]"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
