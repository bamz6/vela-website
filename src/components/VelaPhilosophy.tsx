import React from 'react';
import { Feather, Shield, EyeOff, Zap } from 'lucide-react';

const PRINCIPLES = [
  {
    icon: EyeOff,
    title: 'The Interface Should Recede',
    description:
      'When opening a book or technical paper, the document should hold your attention. Toolbars and side panels stay quiet and structured so reading remains calm.',
  },
  {
    icon: Shield,
    title: 'Focused Local Reading',
    description:
      'Reading happens on your own desktop without unnecessary accounts, marketing banners, or background clutter competing with the page.',
  },
  {
    icon: Zap,
    title: 'Responsive Desktop Ergonomics',
    description:
      'Common tasks—stepping through pages, searching terms, adjusting zoom, and navigating outlines—should feel immediate and predictable.',
  },
  {
    icon: Feather,
    title: 'Respect for Typography',
    description:
      'Clear hierarchy, balanced spacing, and restrained dark contrast help make long reading sessions more comfortable.',
  },
];

export const VelaPhilosophy: React.FC = () => {
  return (
    <section
      id="philosophy"
      aria-labelledby="philosophy-heading"
      className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto border-t border-vela-border"
    >
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-mono text-vela-accent-text tracking-wide">
            About VELA
          </p>
          <h2
            id="philosophy-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-vela-text"
          >
            Built around calm, comfortable PDF reading
          </h2>
          <p className="text-sm sm:text-base text-vela-text-secondary leading-relaxed">
            Most PDF software packs viewing tools behind heavy menus, promotional panels, and
            complicated suites. VELA takes a quieter approach: a focused desktop reader designed
            for people who simply want to read well.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PRINCIPLES.map((principle) => {
            const Icon = principle.icon;
            return (
              <article
                key={principle.title}
                className="bg-vela-surface/88 border border-vela-border rounded-xl p-6 space-y-3 hover:border-vela-border-active hover:bg-vela-surface-elevated/92 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-vela-surface-elevated border border-vela-border text-vela-accent-secondary shrink-0">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-vela-text text-base">
                    {principle.title}
                  </h3>
                </div>
                <p className="text-sm text-vela-text-secondary leading-relaxed">
                  {principle.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
