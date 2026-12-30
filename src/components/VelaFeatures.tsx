import React from 'react';
import {
  Type,
  ListTree,
  Highlighter,
  Search,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Type,
    iconColor: 'text-vela-accent-secondary',
    title: 'Comfortable Typography and Themes',
    editorialIndex: '01',
    description:
      'Designed around legible text rendering and calm canvas contrast so long reading sessions stay easy on the eyes.',
    details: [
      'Balanced page margins that prioritize document content',
      'Dark navy reading environment for low-light focus',
      'Consistent visual hierarchy across panels and controls',
    ],
  },
  {
    icon: ListTree,
    iconColor: 'text-vela-accent-tertiary',
    title: 'Document Outline and Navigation',
    editorialIndex: '02',
    description:
      'Move cleanly through structured documents with chapter navigation, direct page controls, and visual browsing.',
    details: [
      'Clear section and heading navigation rail',
      'Direct page stepping and quick jumping',
      'Sidebar panels designed to stay out of the way',
    ],
  },
  {
    icon: Highlighter,
    iconColor: 'text-vela-accent-secondary',
    title: 'Highlighting and Notes',
    editorialIndex: '03',
    description:
      'Keep key passages marked while studying technical papers, reference manuals, and long-form books.',
    details: [
      'Focused highlight accents built for readability',
      'Organized review workflow for saved passages',
      'Restrained visual treatment that respects the page',
    ],
  },
  {
    icon: Search,
    iconColor: 'text-vela-accent-text',
    title: 'In-Document Search',
    editorialIndex: '04',
    description:
      'Locate exact terms, headings, and references quickly without leaving the reading viewport.',
    details: [
      'Inline search controls accessible from the toolbar',
      'Clear match navigation for moving through results',
      'Keyboard-friendly workflow for rapid review',
    ],
  },
  {
    icon: BookOpen,
    iconColor: 'text-vela-accent-tertiary',
    title: 'Flexible Reading Layouts',
    editorialIndex: '05',
    description:
      'Adapt how pages are framed to match your monitor width and the structure of the document.',
    details: [
      'Single-page and spread-friendly framing options',
      'Straightforward zoom scaling for dense layouts',
      'Minimal chrome for uninterrupted reading',
    ],
  },
  {
    icon: ShieldCheck,
    iconColor: 'text-vela-accent-secondary',
    title: 'Local-First Reading Experience',
    editorialIndex: '06',
    description:
      'Built as a dedicated desktop application focused on keeping your documents and attention on your own machine.',
    details: [
      'No cluttered web popups or distracting feeds',
      'Clean desktop ergonomics for daily reading',
      'Designed specifically for focused local workflows',
    ],
  },
];

export const VelaFeatures: React.FC = () => {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto border-t border-vela-border"
    >
      <div className="max-w-3xl mb-12 space-y-3">
        <p className="text-xs font-mono text-vela-accent-text tracking-wide">
          Capabilities
        </p>
        <h2
          id="features-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-vela-text text-balance"
        >
          Designed to feel like calm desktop software, not a noisy browser tab.
        </h2>
        <p className="text-sm sm:text-base text-vela-text-secondary leading-relaxed">
          Every panel inside VELA is structured around comfortable PDF reading, clear navigation,
          and minimal interface distraction.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <article
              key={feature.editorialIndex}
              className="bg-vela-surface/88 border border-vela-border rounded-xl p-6 flex flex-col justify-between hover:border-vela-border-active hover:bg-vela-surface-elevated/92 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-vela-border">
                  <div className="p-2 rounded-lg bg-vela-surface-elevated border border-vela-border">
                    <Icon className={feature.iconColor} size={18} aria-hidden="true" />
                  </div>
                  <span className="text-xs font-mono text-vela-text-muted tabular-nums">
                    {feature.editorialIndex}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-vela-text tracking-tight mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-vela-text-secondary leading-relaxed mb-5">
                  {feature.description}
                </p>
              </div>

              <ul className="pt-4 border-t border-vela-border space-y-2">
                {feature.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2 text-xs text-vela-text-muted">
                    <span className="text-vela-accent-text select-none" aria-hidden="true">›</span>
                    <span className="leading-relaxed">{detail}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
};
