import React, { useState } from 'react';
import {
  VELA_RELEASE,
  formatExactBytes,
  hasConfiguredDownloadUrl,
  hasVerifiedDownload,
} from '../config/release';
import {
  Download,
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const VelaDownloadSection: React.FC = () => {
  const [copiedSha, setCopiedSha] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [showAllNotes, setShowAllNotes] = useState(false);

  const isUrlConfigured = hasConfiguredDownloadUrl(VELA_RELEASE);
  const isDownloadReady = hasVerifiedDownload(VELA_RELEASE);

  const handleCopySha = async () => {
    if (!VELA_RELEASE.sha256) return;
    try {
      await navigator.clipboard.writeText(VELA_RELEASE.sha256);
      setCopiedSha(true);
      setCopyFailed(false);
      setTimeout(() => setCopiedSha(false), 2000);
    } catch {
      setCopyFailed(true);
      setTimeout(() => setCopyFailed(false), 2500);
    }
  };

  return (
    <section
      id="download"
      aria-labelledby="download-heading"
      className="py-16 sm:py-20 px-4 sm:px-6 max-w-7xl mx-auto border-t border-vela-border"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <p className="text-xs font-mono text-vela-accent-text tracking-wide">
            Distribution
          </p>
          <h2
            id="download-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight text-vela-text"
          >
            Download VELA for Windows
          </h2>
          <p className="text-sm sm:text-base text-vela-text-secondary max-w-2xl mx-auto">
            {isDownloadReady
              ? 'Get the latest verified Windows release directly from the public release channel.'
              : isUrlConfigured
                ? 'The public release endpoint is configured and waiting for the published installer asset to be verified.'
                : 'Release artifacts can be connected via the central release configuration once published.'}
          </p>
        </div>

        <div className="bg-vela-surface/88 border border-vela-border rounded-xl overflow-hidden">
          {/* Header Row */}
          <div className="p-6 bg-vela-surface-elevated/92 border-b border-vela-border flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-vela-text">
                {VELA_RELEASE.version ? `VELA Desktop ${VELA_RELEASE.version}` : 'VELA Desktop for Windows'}
              </h3>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-vela-text-muted">
                <span>{VELA_RELEASE.platform}</span>
                {VELA_RELEASE.releaseDate && (
                  <>
                    <span aria-hidden="true" className="text-vela-border">·</span>
                    <span>Released {VELA_RELEASE.releaseDate}</span>
                  </>
                )}
                {VELA_RELEASE.installerSize && (
                  <>
                    <span aria-hidden="true" className="text-vela-border">·</span>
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
                  </>
                )}
                {!VELA_RELEASE.version && (
                  <>
                    <span aria-hidden="true" className="text-vela-border">·</span>
                    <span>{isUrlConfigured ? 'Pending verification' : 'Release URL pending'}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              {isDownloadReady && VELA_RELEASE.installerUrl ? (
                <a
                  href={VELA_RELEASE.installerUrl}
                  download={VELA_RELEASE.installerName ?? undefined}
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 py-2.5 bg-vela-accent hover:bg-vela-accent-hover active:bg-vela-accent-active text-white font-semibold rounded-lg text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Download size={16} aria-hidden="true" />
                  <span>{VELA_RELEASE.installerName ? `Download ${VELA_RELEASE.installerName}` : 'Download Installer'}</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="min-h-[44px] px-5 py-2.5 bg-vela-surface border border-vela-border text-vela-text-muted font-medium rounded-lg text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-not-allowed"
                >
                  <Download size={16} aria-hidden="true" />
                  <span>{isUrlConfigured ? 'Pending verification' : 'Installer link pending'}</span>
                </button>
              )}

              {VELA_RELEASE.portableUrl && (
                <a
                  href={VELA_RELEASE.portableUrl}
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2.5 bg-vela-surface hover:bg-vela-surface-hover text-vela-text-secondary hover:text-vela-text border border-vela-border hover:border-vela-border-active rounded-lg text-xs font-mono transition-colors inline-flex items-center justify-center whitespace-nowrap tabular-nums"
                >
                  {VELA_RELEASE.portableSize ? `Portable ZIP (${VELA_RELEASE.portableSize})` : 'Portable ZIP'}
                </a>
              )}
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Honest pending-release notice when no verified URL is configured */}
            {!isDownloadReady && (
              <div className="p-4 bg-vela-bg-secondary border border-vela-border rounded-lg flex items-start gap-3">
                <Info size={16} className="text-vela-accent-text shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1 text-xs sm:text-sm text-vela-text-secondary leading-relaxed">
                  <p className="font-medium text-vela-text">
                    {isUrlConfigured
                      ? 'Release asset pending verification'
                      : 'Download link not yet configured'}
                  </p>
                  <p>
                    {isUrlConfigured ? (
                      <>
                        The production installer URL for{' '}
                        <code className="font-mono text-vela-text">
                          {VELA_RELEASE.installerName ?? 'the installer'}
                        </code>{' '}
                        is set in <code className="font-mono text-vela-text">src/config/release.ts</code>.
                        Once the public release asset is live, set{' '}
                        <code className="font-mono text-vela-accent-text">installerVerified</code>{' '}
                        to <code className="font-mono text-vela-accent-text">true</code> (along with{' '}
                        <code className="font-mono text-vela-accent-text">version</code>,{' '}
                        <code className="font-mono text-vela-accent-text">installerSize</code>, and{' '}
                        <code className="font-mono text-vela-accent-text">sha256</code>) to enable
                        verified direct downloads.
                      </>
                    ) : (
                      <>
                        No verified Windows installer URL is connected yet, so simulated downloads are
                        disabled. Set <code className="font-mono text-vela-accent-text">installerUrl</code>,{' '}
                        <code className="font-mono text-vela-accent-text">version</code>,{' '}
                        <code className="font-mono text-vela-accent-text">installerSize</code>, and{' '}
                        <code className="font-mono text-vela-accent-text">sha256</code> in{' '}
                        <code className="font-mono text-vela-text">src/config/release.ts</code> once
                        your GitHub Release is live.
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            {/* SHA-256 checksum (only rendered when verified) */}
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
                    {copiedSha ? (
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

            {/* System Requirements */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono text-vela-text-muted">
                System requirements
              </h4>
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 bg-vela-surface-elevated border border-vela-border rounded-lg">
                  <dt className="font-mono text-vela-text-muted mb-1">Operating system</dt>
                  <dd className="text-vela-text font-medium">{VELA_RELEASE.requirements.os}</dd>
                </div>
                <div className="p-3.5 bg-vela-surface-elevated border border-vela-border rounded-lg">
                  <dt className="font-mono text-vela-text-muted mb-1">Architecture</dt>
                  <dd className="text-vela-text font-medium">{VELA_RELEASE.requirements.architecture}</dd>
                </div>
                <div className="p-3.5 bg-vela-surface-elevated border border-vela-border rounded-lg">
                  <dt className="font-mono text-vela-text-muted mb-1">Memory</dt>
                  <dd className="text-vela-text font-medium">{VELA_RELEASE.requirements.memory}</dd>
                </div>
                <div className="p-3.5 bg-vela-surface-elevated border border-vela-border rounded-lg">
                  <dt className="font-mono text-vela-text-muted mb-1">Storage</dt>
                  <dd className="text-vela-text font-medium">{VELA_RELEASE.requirements.storage}</dd>
                </div>
              </dl>
            </div>

            {/* Release Notes (only rendered when verified entries exist) */}
            {VELA_RELEASE.releaseNotes.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-vela-border">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-mono text-vela-text-muted">
                    {VELA_RELEASE.version ? `Release notes — v${VELA_RELEASE.version}` : 'Release notes'}
                  </h4>
                  {VELA_RELEASE.releaseNotes.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setShowAllNotes((prev) => !prev)}
                      className="text-xs font-mono text-vela-accent-text hover:text-vela-accent-tertiary inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>{showAllNotes ? 'Show less' : 'Show all'}</span>
                      {showAllNotes ? (
                        <ChevronUp size={13} aria-hidden="true" />
                      ) : (
                        <ChevronDown size={13} aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>

                <ul className="space-y-2">
                  {VELA_RELEASE.releaseNotes
                    .slice(0, showAllNotes ? undefined : 3)
                    .map((item) => (
                      <li
                        key={item.title}
                        className="p-3.5 rounded-lg bg-vela-surface-elevated border border-vela-border space-y-1"
                      >
                        <div className="text-sm font-semibold text-vela-text">{item.title}</div>
                        <p className="text-xs text-vela-text-secondary leading-relaxed">
                          {item.description}
                        </p>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {/* GitHub Releases link (only rendered when verified and configured) */}
            {isDownloadReady && VELA_RELEASE.githubReleasesUrl && (
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-vela-text-muted border-t border-vela-border gap-2">
                <span>Prefer viewing all published builds?</span>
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
    </section>
  );
};
