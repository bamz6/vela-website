import React, { useState, useEffect } from 'react';
import { VelaLogo } from './VelaBrand';
import { Menu, X } from 'lucide-react';

interface VelaHeaderProps {
  onOpenDownload: () => void;
}

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#features', label: 'Features' },
  { href: '#download', label: 'Download' },
  { href: '#philosophy', label: 'Philosophy' },
];

export const VelaHeader: React.FC<VelaHeaderProps> = ({ onOpenDownload }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#050505]/92 border-b border-vela-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#overview"
          className="inline-flex items-center shrink-0 rounded-md py-1.5"
          aria-label="VELA home"
        >
          <VelaLogo />
        </a>

        {/* Zone 2: Desktop navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-vela-text-secondary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1.5 hover:text-vela-text transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenDownload}
            className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-vela-accent hover:bg-vela-accent-hover active:bg-vela-accent-active rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Download VELA
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden min-h-[44px] min-w-[44px] rounded-lg border border-vela-border bg-vela-surface text-vela-text-secondary hover:text-vela-text hover:bg-vela-surface-elevated hover:border-vela-border-active flex items-center justify-center transition-colors cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Accessible mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-vela-border bg-vela-surface"
        >
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] px-3 flex items-center text-sm font-medium text-vela-text-secondary hover:text-vela-text hover:bg-vela-surface-elevated rounded-lg transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
