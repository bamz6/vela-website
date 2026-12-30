import React from 'react';
import { VelaLogo } from './VelaBrand';
import { VELA_RELEASE, hasVerifiedDownload } from '../config/release';
import { ExternalLink } from 'lucide-react';

interface VelaFooterProps {
  onOpenShortcuts: () => void;
}

export const VelaFooter: React.FC<VelaFooterProps> = ({ onOpenShortcuts }) => {
  return (
    <footer className="border-t border-vela-border bg-[#050505]/85 text-vela-text-secondary py-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-2.5">
          <VelaLogo />
          <p className="text-sm text-vela-text-secondary max-w-sm leading-relaxed">
            A distraction-free desktop PDF reader crafted for focus and comfortable reading on
            Windows.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-vela-text-muted">
            <span>{VELA_RELEASE.platform}</span>
            {VELA_RELEASE.version && (
              <>
                <span aria-hidden="true" className="text-vela-border">·</span>
                <span className="tabular-nums">v{VELA_RELEASE.version}</span>
              </>
            )}
            {VELA_RELEASE.license && (
              <>
                <span aria-hidden="true" className="text-vela-border">·</span>
                <span>{VELA_RELEASE.license} License</span>
              </>
            )}
          </div>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-vela-text-muted">
          <a href="#overview" className="py-1 hover:text-vela-text transition-colors">
            Overview
          </a>
          <a href="#features" className="py-1 hover:text-vela-text transition-colors">
            Features
          </a>
          <a href="#download" className="py-1 hover:text-vela-text transition-colors">
            Download
          </a>
          <a href="#philosophy" className="py-1 hover:text-vela-text transition-colors">
            Philosophy
          </a>
          <button
            type="button"
            onClick={onOpenShortcuts}
            className="py-1 hover:text-vela-text transition-colors cursor-pointer"
          >
            Shortcuts
          </button>
          {hasVerifiedDownload(VELA_RELEASE) && VELA_RELEASE.githubReleasesUrl && (
            <a
              href={VELA_RELEASE.githubReleasesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 text-vela-accent-text hover:text-vela-accent-tertiary inline-flex items-center gap-1"
            >
              <span>Releases</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </nav>
      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-vela-border flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-vela-text-muted gap-2">
        <span>© {new Date().getFullYear()} VELA</span>
        <span>Desktop PDF reader for Windows</span>
      </div>
    </footer>
  );
};
