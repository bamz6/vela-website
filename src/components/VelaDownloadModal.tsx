import React, { useState, useEffect, useRef } from 'react';
import {
  VELA_RELEASE,
  formatExactBytes,
  hasConfiguredDownloadUrl,
  hasVerifiedDownload,
} from '../config/release';
import { VelaIcon } from './VelaBrand';
import {
  Download,
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  Cpu,
  Monitor,
  HardDrive,
  Info,
  X,
} from 'lucide-react';

interface VelaDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VelaDownloadModal: React.FC<VelaDownloadModalProps> = ({ isOpen, onClose }) => {
  const [copiedHash, setCopiedHash] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isUrlConfigured = hasConfiguredDownloadUrl(VELA_RELEASE);
  const isDownloadReady = hasVerifiedDownload(VELA_RELEASE);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopySha = async () => {
    if (!VELA_RELEASE.sha256) return;
    try {
      await navigator.clipboard.writeText(VELA_RELEASE.sha256);
      setCopiedHash(true);
      setCopyFailed(false);
      setTimeout(() => setCopiedHash(false), 2200);
    } catch {
      setCopyFailed(true);
      setTimeout(() => setCopyFailed(false), 2500);
    }
  };

  return (
    <div
      className="vela-dialog-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
      onClick={onClose}
    >
      <div
        className="vela-dialog-panel w-full max-w-2xl bg-vela-surface border border-vela-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="download-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="min-h-[52px] bg-vela-surface-elevated border-b border-vela-border px-5 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <VelaIcon size={18} decorative />
            <h2
              id="download-modal-title"
              className="font-semibold text-sm text-vela-text truncate"
            >
              Download VELA for Windows
            </h2>
            {VELA_RELEASE.version && (
              <span className="text-xs font-mono text-vela-text-muted tabular-nums shrink-0">
                v{VELA_RELEASE.version}
              </span>
            )}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close download dialog"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-vela-text-muted hover:text-vela-text hover:bg-vela-surface rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          <div className="bg-vela-surface-elevated border border-vela-border rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-semibold text-base text-vela-text">
                  Windows installer
                </h3>
                <p className="text-sm text-vela-text-secondary leading-relaxed">
                  {VELA_RELEASE.platform}
                </p>
                {(VELA_RELEASE.installerSize || VELA_RELEASE.installerSizeBytes || VELA_RELEASE.releaseDate) && (
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-vela-text-muted pt-1">
                    {VELA_RELEASE.installerSize && (
                      <span
                        className="tabular-nums"
                        title={
                          VELA_RELEASE.installerSizeBytes
                            ? formatExactBytes(VELA_RELEASE.installerSizeBytes)
                            : undefined
                        }
                      >
                        {VELA_RELEASE.installerSize}
                        {VELA_RELEASE.installerSizeBytes
                          ? ` (${formatExactBytes(VELA_RELEASE.installerSizeBytes)})`
                          : ''}
                      </span>
                    )}
                    {VELA_RELEASE.installerSize && VELA_RELEASE.releaseDate && (
                      <span aria-hidden="true" className="text-vela-border">·</span>
                    )}
                    {VELA_RELEASE.releaseDate && (
                      <span>{VELA_RELEASE.releaseDate}</span>
                    )}
                  </div>
                )}
              </div>

              {isDownloadReady && VELA_RELEASE.installerUrl ? (
                <a
                  href={VELA_RELEASE.installerUrl}
                  download={VELA_RELEASE.installerName ?? undefined}
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 py-2.5 bg-vela-accent hover:bg-vela-accent-hover active:bg-vela-accent-active text-white font-semibold rounded-lg text-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
                >
                  <Download size={16} aria-hidden="true" />
                  <span>{VELA_RELEASE.version ? `Download v${VELA_RELEASE.version}` : 'Download VELA'}</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="min-h-[44px] px-5 py-2.5 bg-vela-surface border border-vela-border text-vela-text-muted font-medium rounded-lg text-sm inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap cursor-not-allowed"
                >
                  <Download size={16} aria-hidden="true" />
                  <span>{isUrlConfigured ? 'Pending verification' : 'Pending release URL'}</span>
                </button>
              )}
            </div>

            {VELA_RELEASE.portableUrl && (
              <div className="pt-3 border-t border-vela-border flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-vela-text-secondary">
                  Portable archive (no installation required):
                </span>
                <a
                  href={VELA_RELEASE.portableUrl}
                  rel="noopener noreferrer"
                  className="text-vela-accent-text hover:text-vela-accent-tertiary font-mono inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download size={13} aria-hidden="true" />
                  <span>
                    {VELA_RELEASE.portableSize
                      ? `ZIP (${VELA_RELEASE.portableSize})`
                      : 'Download ZIP'}
                  </span>
                </a>
              </div>
            )}
          </div>

          {!isDownloadReady && (
            <div className="p-4 bg-vela-bg-secondary border border-vela-border rounded-lg flex items-start gap-3">
              <Info size={16} className="text-vela-accent-text shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs sm:text-sm text-vela-text-secondary leading-relaxed">
                {isUrlConfigured ? (
                  <>
                    The production release URL for{' '}
                    <code className="font-mono text-vela-text">
                      {VELA_RELEASE.installerName ?? 'the installer'}
                    </code>{' '}
                    is configured, but direct downloads stay disabled until the asset is published
                    and <code className="font-mono text-vela-text">installerVerified</code> is set
                    to <code className="font-mono text-vela-text">true</code> in{' '}
                    <code className="font-mono text-vela-text">src/config/release.ts</code>.
                  </>
                ) : (
                  <>
                    This build does not generate placeholder executables. Add your published GitHub
                    Release link and metadata to{' '}
                    <code className="font-mono text-vela-text">src/config/release.ts</code> to
                    enable direct downloads.
                  </>
                )}
              </p>
            </div>
          )}

          {VELA_RELEASE.sha256 && (
            <div className="bg-vela-bg border border-vela-border rounded-lg p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono text-vela-text-muted inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-vela-accent-text" aria-hidden="true" />
                  SHA-256 checksum
                </span>
                <button
                  type="button"
                  onClick={handleCopySha}
                  className="min-h-[32px] px-2 text-xs font-mono text-vela-accent-text hover:text-vela-accent-tertiary inline-flex items-center gap-1.5 transition-colors cursor-pointer rounded"
                >
                  {copiedHash ? (
                    <>
                      <Check size={13} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : copyFailed ? (
                    <span>Copy unavailable</span>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>Copy checksum</span>
                    </>
                  )}
                </button>
              </div>
              <div className="font-mono text-xs text-vela-text-secondary break-all select-all">
                {VELA_RELEASE.sha256}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <h4 className="text-xs font-mono text-vela-text-muted">System requirements</h4>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="bg-vela-surface-elevated border border-vela-border p-3 rounded-lg flex items-center gap-2.5">
                <Monitor size={15} className="text-vela-accent-secondary shrink-0" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-vela-text-muted">Operating system</dt>
                  <dd className="text-vela-text font-medium">{VELA_RELEASE.requirements.os}</dd>
                </div>
              </div>
              <div className="bg-vela-surface-elevated border border-vela-border p-3 rounded-lg flex items-center gap-2.5">
                <Cpu size={15} className="text-vela-accent-secondary shrink-0" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-vela-text-muted">Architecture</dt>
                  <dd className="text-vela-text font-medium">{VELA_RELEASE.requirements.architecture}</dd>
                </div>
              </div>
              <div className="bg-vela-surface-elevated border border-vela-border p-3 rounded-lg flex items-center gap-2.5">
                <HardDrive size={15} className="text-vela-accent-secondary shrink-0" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-vela-text-muted">Storage</dt>
                  <dd className="text-vela-text font-medium">{VELA_RELEASE.requirements.storage}</dd>
                </div>
              </div>
              <div className="bg-vela-surface-elevated border border-vela-border p-3 rounded-lg flex items-center gap-2.5">
                <Info size={15} className="text-vela-accent-secondary shrink-0" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-vela-text-muted">Memory</dt>
                  <dd className="text-vela-text font-medium">{VELA_RELEASE.requirements.memory}</dd>
                </div>
              </div>
            </dl>
          </div>

          {isDownloadReady && VELA_RELEASE.githubReleasesUrl && (
            <div className="pt-3 flex items-center justify-between gap-2 text-xs text-vela-text-muted border-t border-vela-border">
              <span>Looking for previous releases?</span>
              <a
                href={VELA_RELEASE.githubReleasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-vela-accent-text hover:text-vela-accent-tertiary inline-flex items-center gap-1.5 font-mono"
              >
                <span>GitHub Releases</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
