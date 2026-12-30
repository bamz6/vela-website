import React, { useEffect, useRef, useState } from 'react';
import type { VelaBookSceneController } from '../scene/velaBookScene';

/** Lightweight vector fallback shown only if WebGL is unavailable on a device. */
const BookSvgFallback: React.FC = () => (
  <div className="w-full h-full flex items-center justify-center lg:justify-end lg:pr-12 pointer-events-none select-none opacity-85">
    <svg
      viewBox="0 0 420 300"
      className="w-[300px] sm:w-[390px] lg:w-[460px] h-auto"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="velaBookFallbackGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.42" />
          <stop offset="65%" stopColor="#4c1d95" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#050505" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="velaLeftPage" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6d38e8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#1e1345" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="velaRightPage" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e8e1fb" />
          <stop offset="100%" stopColor="#c4b5fd" />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy="242" rx="145" ry="26" fill="url(#velaBookFallbackGlow)" />
      <g transform="translate(0,-10) rotate(-6 210 150)">
        <path
          d="M210 185 C155 155 105 162 56 178 L88 86 C132 72 174 82 210 116 Z"
          fill="url(#velaLeftPage)"
          stroke="#c4b5fd"
          strokeWidth="2"
        />
        <path
          d="M210 185 C265 158 318 164 366 178 L334 86 C290 72 246 82 210 116 Z"
          fill="url(#velaRightPage)"
          stroke="#f5f3ff"
          strokeWidth="2"
        />
        <path d="M56 178 L52 192 C106 174 156 168 210 198 L210 185 C155 155 105 162 56 178 Z" fill="#5b34b8" />
        <path d="M366 178 L370 192 C318 176 266 170 210 198 L210 185 C265 158 318 164 366 178 Z" fill="#8b5cf6" />
        <path d="M210 116 L210 198" stroke="#ede9fe" strokeWidth="1.5" strokeOpacity="0.8" />
      </g>
    </svg>
  </div>
);

export const VelaBackground3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    let controller: VelaBookSceneController | null = null;
    let initSceneFn: ((el: HTMLElement, reducedMotion: boolean) => VelaBookSceneController | null) | null = null;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const mountScene = async () => {
      try {
        const mod = await import('../scene/velaBookScene');
        if (cancelled) return;
        initSceneFn = mod.initVelaBookScene;
        controller = initSceneFn(container, motionQuery.matches);
        if (!controller) {
          setFallbackActive(true);
        } else {
          setSceneReady(true);
        }
      } catch {
        if (!cancelled) {
          setFallbackActive(true);
        }
      }
    };

    // Defer Three.js chunk download until after first paint so headline and CTAs render immediately
    let idleId: number | null = null;
    let timerId: number | null = null;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(() => {
        void mountScene();
      }, { timeout: 250 });
    } else {
      timerId = window.setTimeout(() => {
        void mountScene();
      }, 16);
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (!initSceneFn) return;
      controller?.dispose();
      controller = initSceneFn(container, e.matches);
      if (!controller) {
        setSceneReady(false);
        setFallbackActive(true);
      }
    };

    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', handleMotionChange);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      if (typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
      controller?.dispose();
    };
  }, []);

  return (
    <div
      id="vela-3d-bg"
      ref={mountRef}
      className={`vela-hero-3d transition-opacity duration-500 ${sceneReady || fallbackActive ? 'opacity-100' : 'opacity-0'}`}
      aria-hidden="true"
    >
      {fallbackActive && <BookSvgFallback />}
    </div>
  );
};
