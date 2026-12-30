import * as THREE from 'three';

export interface VelaBookTextures {
  leftHudMap: THREE.CanvasTexture;
  rightPageMap: THREE.CanvasTexture;
  pageEdgeMap: THREE.CanvasTexture;
  coverOuterMap: THREE.CanvasTexture;
  coverInnerMap: THREE.CanvasTexture;
  glowMap: THREE.CanvasTexture;
  floorShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  wrap: THREE.Wrapping = THREE.ClampToEdgeWrapping
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Left illuminated translucent glass-HUD page (inspired by dark violet UI schematic sheen).
 * Pure geometric layout lines — no fake legible text.
 */
function createLeftHudPageCanvas(): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(512, 704);
  const w = canvas.width;
  const h = canvas.height;

  // Deep translucent amethyst-violet base gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#361f7a');
  grad.addColorStop(0.32, '#1c1045');
  grad.addColorStop(0.75, '#100a26');
  grad.addColorStop(1, '#1d1145');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Diagonal luminous inner sheen radiating from top-outer corner
  const sheen = ctx.createRadialGradient(w * 0.2, h * 0.14, 16, w * 0.25, h * 0.2, w * 0.95);
  sheen.addColorStop(0, 'rgba(167, 139, 250, 0.26)');
  sheen.addColorStop(0.45, 'rgba(109, 72, 204, 0.09)');
  sheen.addColorStop(1, 'rgba(16, 10, 38, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural drafting grid
  ctx.strokeStyle = 'rgba(202, 182, 255, 0.13)';
  ctx.lineWidth = 1;
  const step = 48;
  for (let x = 36; x < w - 24; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 36);
    ctx.lineTo(x, h - 36);
    ctx.stroke();
  }
  for (let y = 36; y < h - 24; y += step) {
    ctx.beginPath();
    ctx.moveTo(36, y);
    ctx.lineTo(w - 24, y);
    ctx.stroke();
  }

  // Tiny grid vertex ticks
  ctx.fillStyle = 'rgba(232, 214, 255, 0.32)';
  for (let x = 36; x < w - 24; x += step * 2) {
    for (let y = 36; y < h - 24; y += step * 2) {
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }

  // Minimal geometric emblem top-left (abstract emblem matching futuristic editorial feel)
  ctx.save();
  ctx.translate(92, 92);
  ctx.strokeStyle = 'rgba(240, 228, 255, 0.8)';
  ctx.fillStyle = 'rgba(220, 192, 255, 0.28)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(19, 14);
  ctx.lineTo(-19, 14);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Header abstract bar lines
  ctx.fillStyle = 'rgba(242, 234, 255, 0.72)';
  ctx.fillRect(132, 78, 128, 10);
  ctx.fillStyle = 'rgba(210, 190, 255, 0.48)';
  ctx.fillRect(132, 96, 176, 6);

  // Subtle schematic horizontal rule rows (left side)
  ctx.fillStyle = 'rgba(226, 210, 255, 0.35)';
  const rows = [168, 200, 226, 260, 294, 336, 368, 412, 444, 492, 526];
  rows.forEach((y, i) => {
    const len = 54 + ((i * 29) % 72);
    ctx.fillRect(62, y, len, 4);
  });

  // Soft muted lavender-violet highlight blocks
  const blocks = [
    { x: 184, y: 248, bw: 96, bh: 16, a: 0.36 },
    { x: 240, y: 368, bw: 112, bh: 28, a: 0.44 },
    { x: 148, y: 454, bw: 68, bh: 18, a: 0.4 },
    { x: 318, y: 512, bw: 56, bh: 22, a: 0.34 },
  ];
  for (const b of blocks) {
    ctx.save();
    ctx.shadowColor = 'rgba(167, 139, 250, 0.45)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = `rgba(196, 168, 250, ${b.a})`;
    ctx.fillRect(b.x, b.y, b.bw, b.bh);
    ctx.restore();
  }

  // Faint vertical guide boxes
  ctx.strokeStyle = 'rgba(182, 158, 235, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(156, 228, 248, 276);
  ctx.beginPath();
  ctx.moveTo(280, 228);
  ctx.lineTo(280, 504);
  ctx.stroke();

  // Gutter shadow toward right edge (where page meets the spine)
  const gutter = ctx.createLinearGradient(w - 90, 0, w, 0);
  gutter.addColorStop(0, 'rgba(10, 6, 24, 0)');
  gutter.addColorStop(1, 'rgba(10, 6, 24, 0.68)');
  ctx.fillStyle = gutter;
  ctx.fillRect(w - 90, 0, 90, h);

  // Subtle violet perimeter rim
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.38)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  return canvas;
}

/**
 * Right luminous frosted lavender-ivory editorial page.
 * Creates balanced high-contrast pairing against the deep violet left page.
 */
function createRightEditorialPageCanvas(): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(512, 704);
  const w = canvas.width;
  const h = canvas.height;

  // Muted twilight lavender-slate base (refined, easy on the eyes)
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#8f84b0');
  grad.addColorStop(0.28, '#aba0c8');
  grad.addColorStop(0.72, '#b0a5cf');
  grad.addColorStop(1, '#8c80ad');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft violet light falloff near top-outer edge
  const glow = ctx.createRadialGradient(w * 0.72, h * 0.12, 10, w * 0.72, h * 0.15, w * 0.95);
  glow.addColorStop(0, 'rgba(232, 224, 250, 0.34)');
  glow.addColorStop(0.55, 'rgba(148, 128, 204, 0.08)');
  glow.addColorStop(1, 'rgba(64, 48, 120, 0.18)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle top editorial mark
  ctx.fillStyle = 'rgba(76, 54, 130, 0.34)';
  ctx.beginPath();
  ctx.arc(82, 72, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(104, 66, 90, 5);
  ctx.fillStyle = 'rgba(76, 54, 130, 0.2)';
  ctx.fillRect(104, 76, 58, 3.5);

  // Abstract chapter heading rule bars
  ctx.fillStyle = 'rgba(58, 38, 108, 0.62)';
  ctx.fillRect(68, 134, 184, 18);
  ctx.fillStyle = 'rgba(92, 64, 160, 0.24)';
  ctx.fillRect(68, 160, 128, 7);

  // Hairline divider
  ctx.strokeStyle = 'rgba(96, 68, 164, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(68, 192);
  ctx.lineTo(w - 68, 192);
  ctx.stroke();

  // Refined abstract paragraph lines (quiet rhythm, zero readable text)
  const paragraphs = [
    { startY: 222, lines: 5 },
    { startY: 320, lines: 6 },
    { startY: 438, lines: 4 },
  ];
  for (const p of paragraphs) {
    for (let i = 0; i < p.lines; i++) {
      const isLast = i === p.lines - 1;
      const lineW = isLast ? (w - 136) * 0.58 : w - 136 - ((i * 19) % 24);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(66, 46, 118, 0.28)' : 'rgba(66, 46, 118, 0.2)';
      ctx.fillRect(68, p.startY + i * 16, lineW, 4);
    }
  }

  // Subtle decorative minimalist margin block lower-right (reminiscent of editorial page folio)
  ctx.strokeStyle = 'rgba(84, 56, 148, 0.26)';
  ctx.lineWidth = 2;
  ctx.strokeRect(w - 172, h - 116, 104, 48);
  ctx.fillStyle = 'rgba(84, 56, 148, 0.22)';
  ctx.fillRect(w - 154, h - 98, 42, 12);
  ctx.fillRect(w - 104, h - 98, 18, 12);

  // Gutter shadow along left edge (where page meets the spine)
  const gutter = ctx.createLinearGradient(0, 0, 105, 0);
  gutter.addColorStop(0, 'rgba(62, 34, 132, 0.52)');
  gutter.addColorStop(0.5, 'rgba(96, 62, 182, 0.18)');
  gutter.addColorStop(1, 'rgba(96, 62, 182, 0)');
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, 105, h);

  // Subtle soft lavender border rim
  ctx.strokeStyle = 'rgba(216, 204, 248, 0.36)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  return canvas;
}

/**
 * Striated layered paper edges for the curved side thickness of left & right page blocks.
 */
function createPageEdgesCanvas(): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(256, 256);
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#2d1e5c';
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y++) {
    const wave = Math.sin(y * 0.65) * 0.5 + 0.5;
    const fine = (y % 3 === 0) ? 1 : (y % 3 === 1 ? 0.45 : 0.72);
    const bright = 0.25 + wave * 0.22 + fine * 0.28;
    const r = Math.min(255, Math.round(44 + bright * 98));
    const g = Math.min(255, Math.round(30 + bright * 78));
    const b = Math.min(255, Math.round(88 + bright * 88));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, w, 1);
  }

  return canvas;
}

/**
 * Dark obsidian-navy hardcover grain with restrained violet embossed border & sail emblem.
 */
function createCoverOuterCanvas(): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(512, 704);
  const w = canvas.width;
  const h = canvas.height;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#161a30');
  grad.addColorStop(0.5, '#0c0f1d');
  grad.addColorStop(1, '#121226');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine cloth/linen weave texture
  ctx.fillStyle = 'rgba(140, 128, 220, 0.028)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
  for (let x = 0; x < w; x += 4) {
    ctx.fillRect(x, 0, 1, h);
  }

  // Spine crease indentation line
  const crease = ctx.createLinearGradient(0, 0, 48, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0.45)');
  crease.addColorStop(0.5, 'rgba(139,92,246,0.22)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(0, 0, 48, h);

  // Subtle recessed border frame
  ctx.strokeStyle = 'rgba(124, 96, 214, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Minimal geometric VELA emblem silhouette on the outer cover
  ctx.save();
  ctx.translate(w * 0.52, h * 0.44);
  ctx.strokeStyle = 'rgba(148, 124, 224, 0.36)';
  ctx.fillStyle = 'rgba(92, 68, 184, 0.08)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.lineTo(54, 48);
  ctx.lineTo(-10, 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-8, -32);
  ctx.lineTo(-48, 48);
  ctx.lineTo(-12, 34);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  return canvas;
}

/**
 * Dark velvet-indigo inner endpaper lining inside covers.
 */
function createCoverInnerCanvas(): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#18142e');
  grad.addColorStop(1, '#0c0b1a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(139, 92, 246, 0.1)';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, 14, 228, 228);
  return canvas;
}

/**
 * Smooth radial violet-magenta glow sprite for ambient halo & floor reflection.
 */
function createSoftGlowCanvas(innerHex: string, midHex: string, outerRgba: string): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(256, 256);
  const cx = 128;
  const cy = 128;
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 128);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.36, midHex);
  grad.addColorStop(1, outerRgba);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return canvas;
}

export function createVelaBookTextures(maxAnisotropy: number): VelaBookTextures {
  const leftHudMap = configureColorTexture(createLeftHudPageCanvas(), maxAnisotropy);
  const rightPageMap = configureColorTexture(createRightEditorialPageCanvas(), maxAnisotropy);
  const pageEdgeMap = configureColorTexture(createPageEdgesCanvas(), maxAnisotropy, THREE.RepeatWrapping);
  const coverOuterMap = configureColorTexture(createCoverOuterCanvas(), maxAnisotropy);
  const coverInnerMap = configureColorTexture(createCoverInnerCanvas(), maxAnisotropy);
  const glowMap = configureColorTexture(
    createSoftGlowCanvas('rgba(116, 84, 214, 0.22)', 'rgba(68, 36, 152, 0.08)', 'rgba(5, 5, 5, 0)'),
    maxAnisotropy
  );
  const floorShadowMap = configureColorTexture(
    createSoftGlowCanvas('rgba(104, 62, 196, 0.26)', 'rgba(48, 24, 110, 0.1)', 'rgba(5, 5, 5, 0)'),
    maxAnisotropy
  );

  return {
    leftHudMap,
    rightPageMap,
    pageEdgeMap,
    coverOuterMap,
    coverInnerMap,
    glowMap,
    floorShadowMap,
    dispose: () => {
      leftHudMap.dispose();
      rightPageMap.dispose();
      pageEdgeMap.dispose();
      coverOuterMap.dispose();
      coverInnerMap.dispose();
      glowMap.dispose();
      floorShadowMap.dispose();
    },
  };
}
