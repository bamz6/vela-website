export interface ReleaseConfig {
  /** Verified version string, e.g. "1.0.0". Leave null until published. */
  version: string | null;
  /** Release date label, e.g. "January 2027". Leave null until published. */
  releaseDate: string | null;
  /** Supported operating system summary */
  platform: string;
  /** Direct URL to the Windows installer (public GitHub Releases asset). */
  installerUrl: string | null;
  /** Set to true only after the published release URL is live and verified. */
  installerVerified: boolean;
  /** Display name of the installer file, e.g. "VELA-Setup.exe". */
  installerName: string | null;
  /** Verified installer size in exact bytes. Leave null until verified. */
  installerSizeBytes: number | null;
  /** Human-readable installer size label, e.g. "112.6 MB". Leave null until verified. */
  installerSize: string | null;
  /** Direct URL to a portable ZIP archive, if offered. */
  portableUrl: string | null;
  /** Verified portable archive size string. Leave null until verified. */
  portableSize: string | null;
  /** Verified SHA-256 checksum for the installer. Leave null until generated. */
  sha256: string | null;
  /** URL to the public GitHub Releases page (distribution only). */
  githubReleasesUrl: string | null;
  /** License string, e.g. "MIT". Leave null until confirmed. */
  license: string | null;
  /** System requirements confirmed for the target build. */
  requirements: {
    os: string;
    architecture: string;
    memory: string;
    storage: string;
  };
  /** Verified release notes entries for the current version. */
  releaseNotes: Array<{
    title: string;
    description: string;
  }>;
}

/**
 * Central release configuration for the VELA website.
 * Production downloads are served from the public releases repository configured below.
 * Keep installerVerified set to false until the release asset is published and verified;
 * no placeholder installers or simulated success states are generated.
 */
export const VELA_RELEASE: ReleaseConfig = {
  version: '1.0.0',
  releaseDate: 'December 2026',
  platform: 'Windows 10 / 11 (64-bit)',
  installerUrl: 'https://github.com/bamz6/vela-downloads/releases/latest/download/VELA-Setup.exe',
  installerVerified: true,
  installerName: 'VELA-Setup.exe',
  installerSizeBytes: 118096702,
  installerSize: '112.6 MB',
  portableUrl: null,
  portableSize: null,
  sha256: 'c59a6e27c963d860501d90b19aba5ef5f2268e5d0a12767ec20040e39d2afe89',
  githubReleasesUrl: 'https://github.com/bamz6/vela-downloads/releases/latest',
  license: null,
  requirements: {
    os: 'Windows 10 or Windows 11',
    architecture: '64-bit (x64)',
    memory: 'Awaiting confirmation',
    storage: 'Awaiting confirmation',
  },
  releaseNotes: [],
};

export function formatExactBytes(bytes: number): string {
  return `${bytes.toLocaleString('en-US')} bytes`;
}

export function hasConfiguredDownloadUrl(config: ReleaseConfig = VELA_RELEASE): boolean {
  if (!config.installerUrl) return false;
  try {
    return new URL(config.installerUrl).protocol === 'https:';
  } catch {
    return false;
  }
}

export function hasVerifiedDownload(config: ReleaseConfig = VELA_RELEASE): boolean {
  return hasConfiguredDownloadUrl(config) && config.installerVerified;
}

export function triggerDirectDownload(url: string, fileName?: string | null): void {
  const link = document.createElement('a');
  link.href = url;
  if (fileName) {
    link.download = fileName;
  }
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
