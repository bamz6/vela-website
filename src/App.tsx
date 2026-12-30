import React, { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { VelaHeader } from './components/VelaHeader';
import { VelaHero } from './components/VelaHero';
import { VelaFeatures } from './components/VelaFeatures';
import { VelaDownloadSection } from './components/VelaDownloadSection';
import { VelaPhilosophy } from './components/VelaPhilosophy';
import { VelaFooter } from './components/VelaFooter';
import { VELA_RELEASE, hasVerifiedDownload, triggerDirectDownload } from './config/release';

const VelaDownloadModal = lazy(() =>
  import('./components/VelaDownloadModal').then((m) => ({ default: m.VelaDownloadModal }))
);
const ShortcutsModal = lazy(() =>
  import('./components/ShortcutsModal').then((m) => ({ default: m.ShortcutsModal }))
);

export default function App() {
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const openDownloadModal = () => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setIsShortcutsModalOpen(false);
    setIsDownloadModalOpen(true);
    if (hasVerifiedDownload(VELA_RELEASE) && VELA_RELEASE.installerUrl) {
      triggerDirectDownload(VELA_RELEASE.installerUrl, VELA_RELEASE.installerName);
    }
  };

  const openShortcutsModal = () => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setIsDownloadModalOpen(false);
    setIsShortcutsModalOpen(true);
  };

  const closeModals = () => {
    setIsDownloadModalOpen(false);
    setIsShortcutsModalOpen(false);
    const toRestore = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (toRestore && typeof toRestore.focus === 'function') {
      requestAnimationFrame(() => toRestore.focus());
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
          e.preventDefault();
          if (isShortcutsModalOpen) {
            closeModals();
          } else {
            openShortcutsModal();
          }
        }
      }
      if (e.key === 'Escape' && (isDownloadModalOpen || isShortcutsModalOpen)) {
        closeModals();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDownloadModalOpen, isShortcutsModalOpen]);

  return (
    <div className="relative min-h-screen bg-[#050505] text-vela-text selection:bg-vela-accent/30 selection:text-white flex flex-col font-sans overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-vela-accent focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <VelaHeader onOpenDownload={openDownloadModal} />

      <main id="main-content" className="flex-1">
        <VelaHero onOpenDownload={openDownloadModal} />
        <VelaFeatures />
        <VelaDownloadSection />
        <VelaPhilosophy />
      </main>

      <VelaFooter onOpenShortcuts={openShortcutsModal} />

      <Suspense fallback={null}>
        {isDownloadModalOpen && (
          <VelaDownloadModal isOpen={isDownloadModalOpen} onClose={closeModals} />
        )}
        {isShortcutsModalOpen && (
          <ShortcutsModal isOpen={isShortcutsModalOpen} onClose={closeModals} />
        )}
      </Suspense>
    </div>
  );
}
