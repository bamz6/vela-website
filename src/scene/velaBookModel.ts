import * as THREE from 'three';
import { VelaBookTextures } from './velaBookTextures';

export const BOOK_WIDTH = 2.15; // single page width
export const BOOK_HEIGHT = 2.96; // page height along Z
export const COVER_THICKNESS = 0.068;
export const SPINE_HALF_WIDTH = 0.2;
export const TURNING_PAGE_COUNT = 8;

const PAGE_SEG_X = 18;
const PAGE_SEG_Z = 6;
const BLOCK_SEG_X = 16;

interface TurningPageRig {
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  geometry: THREE.PlaneGeometry;
  baseX: Float32Array;
  baseZ: Float32Array;
  edgeLine: THREE.Line;
  edgePositions: Float32Array;
  edgeIndices: number[];
  material: THREE.MeshPhysicalMaterial;
  edgeMat: THREE.LineBasicMaterial;
  offsetIndex: number;
}

export interface VelaBookAssembly {
  root: THREE.Group;
  update: (params: {
    openProgress: number; // 0 = nearly closed peek, 1 = wide cinematic open spread
    pagePhase: number; // continuous loop phase [0, 1)
    loopTimeSec: number;
  }) => void;
  dispose: () => void;
}

/**
 * Evaluates a realistic curved open-book page arch height for normalized distance t ∈ [0, 1]
 * from the spine seam (t = 0) out to the fore-edge (t = 1).
 */
function pageArchY(t: number, archHeight: number): number {
  return Math.sin(t * Math.PI * 0.92) * archHeight + (1 - Math.cos(t * Math.PI * 0.5)) * (archHeight * 0.06);
}

/**
 * Builds a closed curved solid block representing a stack of layered paper sheets
 * on either the left (-1) or right (+1) side of the book spine.
 */
function buildCurvedPageBlockGeometry(
  side: -1 | 1,
  width: number,
  height: number,
  thickness: number,
  archHeight: number,
  segX = BLOCK_SEG_X
): THREE.BufferGeometry {
  const halfH = height * 0.5;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pushQuad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
    ua: [number, number],
    ub: [number, number],
    uc: [number, number],
    ud: [number, number],
    flip: boolean
  ) => {
    const base = verts.length / 3;
    verts.push(...a, ...b, ...c, ...d);
    uvs.push(...ua, ...ub, ...uc, ...ud);
    if (flip) {
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    } else {
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  };

  for (let i = 0; i < segX; i++) {
    const t0 = i / segX;
    const t1 = (i + 1) / segX;
    const x0 = side * (t0 * width);
    const x1 = side * (t1 * width);

    const arch0 = pageArchY(t0, archHeight);
    const arch1 = pageArchY(t1, archHeight);
    // Subtle fan thickness curve near spine
    const yBot0 = arch0 * 0.25;
    const yBot1 = arch1 * 0.25;
    const yTop0 = thickness + arch0;
    const yTop1 = thickness + arch1;

    const u0 = side === 1 ? t0 : 1 - t0;
    const u1 = side === 1 ? t1 : 1 - t1;

    // Top surface (textured with group 0)
    pushQuad(
      [x0, yTop0, -halfH],
      [x1, yTop1, -halfH],
      [x0, yTop0, halfH],
      [x1, yTop1, halfH],
      [u0, 1],
      [u1, 1],
      [u0, 0],
      [u1, 0],
      side === -1
    );

    // Bottom surface (touches inner cover)
    pushQuad(
      [x0, yBot0, -halfH],
      [x1, yBot1, -halfH],
      [x0, yBot0, halfH],
      [x1, yBot1, halfH],
      [u0, 1],
      [u1, 1],
      [u0, 0],
      [u1, 0],
      side === 1
    );
  }

  const topCount = segX * 6 * 2; // 2 quads (top + bottom) per segment, 6 indices each

  // Side striated paper edges (group 1)
  for (let i = 0; i < segX; i++) {
    const t0 = i / segX;
    const t1 = (i + 1) / segX;
    const x0 = side * (t0 * width);
    const x1 = side * (t1 * width);
    const yBot0 = pageArchY(t0, archHeight) * 0.25;
    const yBot1 = pageArchY(t1, archHeight) * 0.25;
    const yTop0 = thickness + pageArchY(t0, archHeight);
    const yTop1 = thickness + pageArchY(t1, archHeight);

    // Front (+Z) edge
    pushQuad(
      [x0, yBot0, halfH],
      [x1, yBot1, halfH],
      [x0, yTop0, halfH],
      [x1, yTop1, halfH],
      [t0, 0],
      [t1, 0],
      [t0, 1],
      [t1, 1],
      side === -1
    );
    // Back (-Z) edge
    pushQuad(
      [x0, yBot0, -halfH],
      [x1, yBot1, -halfH],
      [x0, yTop0, -halfH],
      [x1, yTop1, -halfH],
      [t0, 0],
      [t1, 0],
      [t0, 1],
      [t1, 1],
      side === 1
    );
  }

  // Outer fore-edge (at t = 1)
  const fx = side * width;
  const fBot = pageArchY(1, archHeight) * 0.25;
  const fTop = thickness + pageArchY(1, archHeight);
  pushQuad(
    [fx, fBot, -halfH],
    [fx, fBot, halfH],
    [fx, fTop, -halfH],
    [fx, fTop, halfH],
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    side === 1
  );

  // Inner spine edge (at t = 0)
  pushQuad(
    [0, 0, -halfH],
    [0, 0, halfH],
    [0, thickness, -halfH],
    [0, thickness, halfH],
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    side === -1
  );

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.clearGroups();
  geom.addGroup(0, topCount, 0);
  geom.addGroup(topCount, indices.length - topCount, 1);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a rounded beveled cover board lying in XZ with its hinge sitting cleanly at x = 0.
 */
function buildCoverBoardGeometry(
  side: -1 | 1,
  width: number,
  height: number,
  thickness: number
): THREE.BufferGeometry {
  const r = 0.08;
  const hw = height * 0.5;
  const shape = new THREE.Shape();

  if (side === 1) {
    shape.moveTo(0, -hw);
    shape.lineTo(width - r, -hw);
    shape.quadraticCurveTo(width, -hw, width, -hw + r);
    shape.lineTo(width, hw - r);
    shape.quadraticCurveTo(width, hw, width - r, hw);
    shape.lineTo(0, hw);
    shape.lineTo(0, -hw);
  } else {
    shape.moveTo(0, -hw);
    shape.lineTo(-width + r, -hw);
    shape.quadraticCurveTo(-width, -hw, -width, -hw + r);
    shape.lineTo(-width, hw - r);
    shape.quadraticCurveTo(-width, hw, -width + r, hw);
    shape.lineTo(0, hw);
    shape.lineTo(0, -hw);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3,
    curveSegments: 8,
  });

  // Rotate from XY extrusion to XZ slab centered vertically along Y
  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, -thickness * 0.5, 0);

  // Normalize UVs onto [0, 1] across board face for crisp cover artwork
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    const u = side === 1 ? px / width : (px + width) / width;
    const v = 1 - (pz + hw) / height;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Thin glowing perimeter trim loop wrapping the 3 free outer edges of a cover board.
 */
function buildCoverTrimGeometry(
  side: -1 | 1,
  width: number,
  height: number,
  yOffset: number
): THREE.BufferGeometry {
  const hw = height * 0.5 + 0.014;
  const outer = side * (width + 0.014);
  const pts = [
    new THREE.Vector3(0, yOffset, -hw),
    new THREE.Vector3(outer, yOffset, -hw),
    new THREE.Vector3(outer, yOffset, hw),
    new THREE.Vector3(0, yOffset, hw),
  ];
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/**
 * Builds a single lightweight curved top sheet resting flush above a page block.
 */
function buildTopSheetGeometry(
  side: -1 | 1,
  width: number,
  height: number,
  baseY: number,
  archHeight: number
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, BLOCK_SEG_X, 2);
  geo.rotateX(-Math.PI * 0.5);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const localX = pos.getX(i); // [-w/2, w/2]
    const t = side === 1 ? (localX + width * 0.5) / width : (width * 0.5 - localX) / width;
    const x = side * t * width;
    const y = baseY + pageArchY(t, archHeight);
    pos.setX(i, x);
    pos.setY(i, y);

    const u = side === 1 ? t : 1 - t;
    uv.setX(i, u);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth outer luminous outline along the top-sheet perimeter (top, fore-edge, bottom).
 */
function buildTopSheetRimGeometry(
  side: -1 | 1,
  width: number,
  height: number,
  baseY: number,
  archHeight: number
): THREE.BufferGeometry {
  const hw = height * 0.5;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= BLOCK_SEG_X; i++) {
    const t = i / BLOCK_SEG_X;
    pts.push(new THREE.Vector3(side * t * width, baseY + pageArchY(t, archHeight) + 0.004, -hw));
  }
  pts.push(new THREE.Vector3(side * width, baseY + pageArchY(1, archHeight) + 0.004, hw));
  for (let i = BLOCK_SEG_X - 1; i >= 0; i--) {
    const t = i / BLOCK_SEG_X;
    pts.push(new THREE.Vector3(side * t * width, baseY + pageArchY(t, archHeight) + 0.004, hw));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/** Smooth cubic ease-in-out. */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function createVelaBookAssembly(textures: VelaBookTextures): VelaBookAssembly {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // --- Shared PBR Material Library ---
  const coverMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.coverOuterMap,
      color: 0xd0cadf,
      roughness: 0.48,
      metalness: 0.32,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32,
      emissive: 0x0e0921,
      emissiveIntensity: 0.1,
    })
  );

  const innerCoverMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.coverInnerMap,
      color: 0xd0cadf,
      roughness: 0.88,
      metalness: 0.06,
    })
  );

  const spineMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b3b96,
      metalness: 0.85,
      roughness: 0.26,
      emissive: 0x241363,
      emissiveIntensity: 0.16,
    })
  );

  const edgeGlowTrimMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0x7159c7,
      transparent: true,
      opacity: 0.32,
      toneMapped: true,
      blending: THREE.AdditiveBlending,
    })
  );

  const brightRimMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0x9b89dc,
      transparent: true,
      opacity: 0.36,
      toneMapped: true,
      blending: THREE.AdditiveBlending,
    })
  );

  const pageEdgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.pageEdgeMap,
      color: 0x8b7db8,
      roughness: 0.68,
      metalness: 0.06,
      emissive: 0x3b2280,
      emissiveMap: textures.pageEdgeMap,
      emissiveIntensity: 0.16,
    })
  );

  const pageBlockBodyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x150e2b,
      roughness: 0.78,
      metalness: 0.06,
      emissive: 0x1d0f4a,
      emissiveIntensity: 0.08,
    })
  );

  const leftTopSheetMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.leftHudMap,
      color: 0xc2b6de,
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
      emissive: 0x3e228c,
      emissiveMap: textures.leftHudMap,
      emissiveIntensity: 0.22,
      side: THREE.DoubleSide,
    })
  );

  const rightTopSheetMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.rightPageMap,
      color: 0xbcb2d4,
      roughness: 0.64,
      metalness: 0.03,
      emissive: 0x5c47a8,
      emissiveMap: textures.rightPageMap,
      emissiveIntensity: 0.11,
      side: THREE.DoubleSide,
    })
  );

  // --- 1. Curved Hardcover Spine Cradle ---
  const spineGroup = new THREE.Group();
  const spineGeo = trackGeo(
    new THREE.CylinderGeometry(
      SPINE_HALF_WIDTH + 0.055,
      SPINE_HALF_WIDTH + 0.055,
      BOOK_HEIGHT + 0.2,
      20,
      1,
      true,
      0,
      Math.PI
    )
  );
  // Orient open trough directly underneath y = 0 running along Z
  spineGeo.rotateX(Math.PI * 0.5);
  spineGeo.rotateZ(-Math.PI * 0.5);
  spineGeo.scale(1.16, 0.52, 1);
  const spineMesh = new THREE.Mesh(spineGeo, coverMat);
  spineMesh.material.side = THREE.DoubleSide;
  spineMesh.position.set(0, -0.02, 0);
  spineMesh.castShadow = true;
  spineMesh.receiveShadow = true;
  spineGroup.add(spineMesh);

  // Metallic binding hinge rails flanking the spine (accent hardware)
  const railGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, BOOK_HEIGHT + 0.18, 12));
  railGeo.rotateX(Math.PI * 0.5);
  for (const s of [-1, 1] as const) {
    const rail = new THREE.Mesh(railGeo, spineMetalMat);
    rail.position.set(s * SPINE_HALF_WIDTH, -0.02, 0);
    spineGroup.add(rail);
  }

  // Soft glowing headband & tailband accents along spine ends
  const bandGeo = trackGeo(new THREE.TorusGeometry(SPINE_HALF_WIDTH * 0.9, 0.015, 8, 20, Math.PI));
  bandGeo.rotateZ(Math.PI);
  for (const sz of [-1, 1] as const) {
    const band = new THREE.Mesh(bandGeo, spineMetalMat);
    band.position.set(0, -0.02, sz * (BOOK_HEIGHT * 0.5 + 0.015));
    band.scale.set(1.05, 0.6, 1);
    spineGroup.add(band);
  }
  root.add(spineGroup);

  // --- 2. Right (Back) Cover Board + Inner Endpaper + Curved Page Block ---
  const rightWing = new THREE.Group();
  rightWing.position.set(SPINE_HALF_WIDTH * 0.58, -0.03, 0);
  root.add(rightWing);

  const coverW = BOOK_WIDTH + 0.14;
  const coverH = BOOK_HEIGHT + 0.18;

  const rightCoverGeo = trackGeo(buildCoverBoardGeometry(1, coverW, coverH, COVER_THICKNESS));
  const rightCoverMesh = new THREE.Mesh(rightCoverGeo, coverMat);
  rightCoverMesh.position.y = -COVER_THICKNESS * 0.5 - 0.01;
  rightCoverMesh.castShadow = true;
  rightCoverMesh.receiveShadow = true;
  rightWing.add(rightCoverMesh);

  const rightLiningGeo = trackGeo(new THREE.PlaneGeometry(coverW - 0.08, coverH - 0.1));
  rightLiningGeo.rotateX(-Math.PI * 0.5);
  const rightLining = new THREE.Mesh(rightLiningGeo, innerCoverMat);
  rightLining.position.set(coverW * 0.5, 0.008, 0);
  rightWing.add(rightLining);

  const rightTrim = new THREE.Line(
    trackGeo(buildCoverTrimGeometry(1, coverW, coverH, -COVER_THICKNESS * 0.18)),
    edgeGlowTrimMat
  );
  rightWing.add(rightTrim);

  // Right curved stacked paper block
  const RIGHT_THICK = 0.24;
  const RIGHT_ARCH = 0.34;
  const rightBlockGeo = trackGeo(
    buildCurvedPageBlockGeometry(1, BOOK_WIDTH, BOOK_HEIGHT, RIGHT_THICK, RIGHT_ARCH)
  );
  const rightBlockMesh = new THREE.Mesh(rightBlockGeo, [pageBlockBodyMat, pageEdgeMat]);
  rightBlockMesh.position.set(-0.02, 0.015, 0);
  rightBlockMesh.castShadow = true;
  rightBlockMesh.receiveShadow = true;
  rightWing.add(rightBlockMesh);

  // Right luminous frosted top page
  const rightTopGeo = trackGeo(
    buildTopSheetGeometry(1, BOOK_WIDTH, BOOK_HEIGHT, RIGHT_THICK + 0.024, RIGHT_ARCH)
  );
  const rightTopMesh = new THREE.Mesh(rightTopGeo, rightTopSheetMat);
  rightTopMesh.position.set(-0.02, 0, 0);
  rightTopMesh.receiveShadow = true;
  rightWing.add(rightTopMesh);

  const rightTopRim = new THREE.Line(
    trackGeo(buildTopSheetRimGeometry(1, BOOK_WIDTH, BOOK_HEIGHT, RIGHT_THICK + 0.024, RIGHT_ARCH)),
    brightRimMat
  );
  rightTopRim.position.set(-0.02, 0, 0);
  rightWing.add(rightTopRim);

  // --- 3. Left (Front) Cover Board + Inner Endpaper + Curved Page Block ---
  const leftWing = new THREE.Group();
  leftWing.position.set(-SPINE_HALF_WIDTH * 0.58, -0.03, 0);
  root.add(leftWing);

  const leftCoverGeo = trackGeo(buildCoverBoardGeometry(-1, coverW, coverH, COVER_THICKNESS));
  const leftCoverMesh = new THREE.Mesh(leftCoverGeo, coverMat);
  leftCoverMesh.position.y = -COVER_THICKNESS * 0.5 - 0.01;
  leftCoverMesh.castShadow = true;
  leftCoverMesh.receiveShadow = true;
  leftWing.add(leftCoverMesh);

  const leftLiningGeo = trackGeo(new THREE.PlaneGeometry(coverW - 0.08, coverH - 0.1));
  leftLiningGeo.rotateX(-Math.PI * 0.5);
  const leftLining = new THREE.Mesh(leftLiningGeo, innerCoverMat);
  leftLining.position.set(-coverW * 0.5, 0.008, 0);
  leftWing.add(leftLining);

  const leftTrim = new THREE.Line(
    trackGeo(buildCoverTrimGeometry(-1, coverW, coverH, -COVER_THICKNESS * 0.18)),
    edgeGlowTrimMat
  );
  leftWing.add(leftTrim);

  // Left curved stacked paper block
  const LEFT_THICK = 0.2;
  const LEFT_ARCH = 0.36;
  const leftBlockGeo = trackGeo(
    buildCurvedPageBlockGeometry(-1, BOOK_WIDTH, BOOK_HEIGHT, LEFT_THICK, LEFT_ARCH)
  );
  const leftBlockMesh = new THREE.Mesh(leftBlockGeo, [pageBlockBodyMat, pageEdgeMat]);
  leftBlockMesh.position.set(0.02, 0.015, 0);
  leftBlockMesh.castShadow = true;
  leftBlockMesh.receiveShadow = true;
  leftWing.add(leftBlockMesh);

  // Left luminous translucent violet glass-HUD top page
  const leftTopGeo = trackGeo(
    buildTopSheetGeometry(-1, BOOK_WIDTH, BOOK_HEIGHT, LEFT_THICK + 0.024, LEFT_ARCH)
  );
  const leftTopMesh = new THREE.Mesh(leftTopGeo, leftTopSheetMat);
  leftTopMesh.position.set(0.02, 0, 0);
  leftTopMesh.receiveShadow = true;
  leftWing.add(leftTopMesh);

  const leftTopRim = new THREE.Line(
    trackGeo(buildTopSheetRimGeometry(-1, BOOK_WIDTH, BOOK_HEIGHT, LEFT_THICK + 0.024, LEFT_ARCH)),
    brightRimMat
  );
  leftTopRim.position.set(0.02, 0, 0);
  leftWing.add(leftTopRim);

  // --- 4. Individually Animated Turning Pages with Realistic Bending Physics ---
  const turningPages: TurningPageRig[] = [];
  const turningGroup = new THREE.Group();
  turningGroup.position.set(0, 0.24, 0);
  root.add(turningGroup);

  // Build reusable edge index sequence walking top (-Z), fore-edge (+X), bottom (+Z)
  const buildPerimeterVertexIndices = (): number[] => {
    const stride = PAGE_SEG_X + 1;
    const list: number[] = [];
    // Top row (zIdx = 0): x from 0 -> PAGE_SEG_X
    for (let ix = 0; ix <= PAGE_SEG_X; ix++) list.push(ix);
    // Fore-edge (ix = PAGE_SEG_X): z from 1 -> PAGE_SEG_Z
    for (let iz = 1; iz <= PAGE_SEG_Z; iz++) list.push(iz * stride + PAGE_SEG_X);
    // Bottom row (zIdx = PAGE_SEG_Z): x from PAGE_SEG_X-1 -> 0
    for (let ix = PAGE_SEG_X - 1; ix >= 0; ix--) list.push(PAGE_SEG_Z * stride + ix);
    return list;
  };
  const perimeterIndices = buildPerimeterVertexIndices();

  for (let i = 0; i < TURNING_PAGE_COUNT; i++) {
    const pivot = new THREE.Group();
    const geom = trackGeo(new THREE.PlaneGeometry(BOOK_WIDTH, BOOK_HEIGHT, PAGE_SEG_X, PAGE_SEG_Z));
    geom.rotateX(-Math.PI * 0.5);
    geom.translate(BOOK_WIDTH * 0.5, 0, 0); // pivot cleanly at spine x = 0

    const posAttr = geom.attributes.position as THREE.BufferAttribute;
    const baseX = new Float32Array(posAttr.count);
    const baseZ = new Float32Array(posAttr.count);
    for (let v = 0; v < posAttr.count; v++) {
      const clampedX = THREE.MathUtils.clamp(posAttr.getX(v), 0, BOOK_WIDTH);
      posAttr.setX(v, clampedX);
      baseX[v] = clampedX;
      baseZ[v] = posAttr.getZ(v);
    }
    posAttr.needsUpdate = true;

    const useHudTint = i % 2 === 0;
    const mat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: useHudTint ? textures.leftHudMap : textures.rightPageMap,
        color: useHudTint ? 0xb4a4db : 0xcbc2e2,
        transparent: true,
        opacity: useHudTint ? 0.5 : 0.66,
        roughness: useHudTint ? 0.38 : 0.6,
        metalness: 0.08,
        emissive: useHudTint ? 0x3f218c : 0x52429c,
        emissiveIntensity: useHudTint ? 0.18 : 0.1,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    const mesh = new THREE.Mesh(geom, mat);
    mesh.renderOrder = 2 + i;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    pivot.add(mesh);

    const edgePositions = new Float32Array(perimeterIndices.length * 3);
    const edgeGeo = trackGeo(new THREE.BufferGeometry());
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
    const edgeMat = trackMat(
      new THREE.LineBasicMaterial({
        color: useHudTint ? 0x8a6fd6 : 0xb3a5e0,
        transparent: true,
        opacity: 0.36,
        toneMapped: true,
        blending: THREE.AdditiveBlending,
      })
    );
    const edgeLine = new THREE.Line(edgeGeo, edgeMat);
    edgeLine.renderOrder = 10 + i;
    edgeLine.frustumCulled = false;
    pivot.add(edgeLine);

    turningGroup.add(pivot);
    turningPages.push({
      pivot,
      mesh,
      geometry: geom,
      baseX,
      baseZ,
      edgeLine,
      edgePositions,
      edgeIndices: perimeterIndices,
      material: mat,
      edgeMat,
      offsetIndex: i,
    });
  }

  // --- 5. Subtle Volumetric Backlight Halo Behind the Open Book ---
  const haloGeo = trackGeo(new THREE.PlaneGeometry(8.2, 6.2));
  const haloMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.glowMap,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      toneMapped: true,
      blending: THREE.AdditiveBlending,
    })
  );
  const haloPlane = new THREE.Mesh(haloGeo, haloMat);
  haloPlane.position.set(0, 0.2, -1.75);
  haloPlane.renderOrder = -2;
  root.add(haloPlane);

  const update = ({
    openProgress,
    pagePhase,
    loopTimeSec,
  }: {
    openProgress: number;
    pagePhase: number;
    loopTimeSec: number;
  }) => {
    const p = THREE.MathUtils.clamp(openProgress, 0, 1);

    // Book opening wings: positive rotZ lifts +X (right wing) upward; negative rotZ lifts -X (left wing) upward
    const rightAngle = THREE.MathUtils.lerp(0.32, 0.07, p);
    const leftAngle = THREE.MathUtils.lerp(-0.68, -0.14, p);
    rightWing.rotation.z = rightAngle;
    leftWing.rotation.z = leftAngle;

    // Slight gentle breathing of the top sheets with cover angle
    const lift = Math.sin(loopTimeSec * 1.1) * 0.012;
    rightTopMesh.position.y = lift;
    rightTopRim.position.y = lift;
    leftTopMesh.position.y = lift * 0.8;
    leftTopRim.position.y = lift * 0.8;

    // Sequential page-turning physics across the 8 turning sheets
    const startAngle = rightAngle + 0.04;
    const endAngle = Math.PI + leftAngle - 0.04;
    for (let i = 0; i < turningPages.length; i++) {
      const rig = turningPages[i];
      // Stagger each page evenly around the continuous loop [0, 1)
      const localCycle = (pagePhase + i / TURNING_PAGE_COUNT) % 1;

      // Active turn sweeps smoothly during [0.05, 0.54]; rests calmly on left/right stacks otherwise
      let turnU = 0;
      let flutter = 0;
      let opacityScale = 1;
      if (localCycle < 0.05) {
        // Poised gently lifted on right stack
        turnU = 0.02 * (localCycle / 0.05);
        opacityScale = 0.55 + (localCycle / 0.05) * 0.45;
      } else if (localCycle < 0.54) {
        const t = (localCycle - 0.05) / 0.49;
        turnU = easeInOutCubic(t);
        flutter = Math.sin(t * Math.PI);
        opacityScale = 1.0;
      } else if (localCycle < 0.88) {
        // Rest gracefully on left stack with gentle breathing settle
        const settle = (localCycle - 0.54) / 0.34;
        turnU = 1.0 - Math.sin(settle * Math.PI) * 0.016;
        opacityScale = Math.max(0.28, 1.0 - settle * 0.72);
      } else {
        // Smoothly fade before looping back cleanly to right stack
        const tuck = (localCycle - 0.88) / 0.12;
        turnU = 1.0;
        opacityScale = 0.28 * (1 - tuck);
      }

      // Layer pages subtly in height & angle to avoid z-fighting at any point
      const stackOffsetY = (1 - Math.abs(turnU - 0.5) * 2) * 0.05 + (i % 4) * 0.008;
      rig.pivot.position.y = stackOffsetY;
      rig.pivot.rotation.z = THREE.MathUtils.lerp(startAngle, endAngle, turnU);
      rig.mesh.visible = opacityScale > 0.03;
      rig.edgeLine.visible = rig.mesh.visible;

      if (!rig.mesh.visible) continue;

      rig.material.opacity = (i % 2 === 0 ? 0.5 : 0.66) * opacityScale;
      rig.edgeMat.opacity = 0.36 * opacityScale;

      // Update curved S-wave / gravity arch / trailing outer corner bend in-place (zero GC)
      const posAttr = rig.geometry.attributes.position as THREE.BufferAttribute;
      const count = posAttr.count;
      // Flip arch sign smoothly across 90° vertical midpoint so paper always bows upward off both stacks
      const archOrientation = Math.cos(turnU * Math.PI);
      const baseArch = 0.34 * archOrientation * (1 - flutter * 0.28);
      const dynamicCurl = Math.sin(turnU * Math.PI) * 0.42;
      const cornerLag = Math.sin(turnU * Math.PI) * 0.14;

      for (let v = 0; v < count; v++) {
        const bx = rig.baseX[v];
        const bz = rig.baseZ[v];
        const t = THREE.MathUtils.clamp(bx / BOOK_WIDTH, 0, 1); // 0 at spine, 1 at outer fore-edge
        const nz = bz / (BOOK_HEIGHT * 0.5); // [-1, 1] top to bottom

        // Realistic paper curve: arch off stack + smooth drag lag while mid-turn + soft outer corner ripple
        const arch = pageArchY(t, baseArch);
        const turnLag = -Math.pow(t, 1.8) * dynamicCurl * archOrientation * 0.65;
        const ripple = Math.sin(t * Math.PI + nz * 0.55) * cornerLag * (nz * 0.45 + 0.55);
        posAttr.setY(v, arch + turnLag + ripple);
      }
      posAttr.needsUpdate = true;
      rig.geometry.computeVertexNormals();

      // Sync luminous outer-edge perimeter line straight from bent vertices
      const edgeAttr = rig.edgeLine.geometry.attributes.position as THREE.BufferAttribute;
      const ePos = rig.edgePositions;
      const eIdx = rig.edgeIndices;
      for (let k = 0; k < eIdx.length; k++) {
        const vi = eIdx[k];
        ePos[k * 3] = posAttr.getX(vi);
        ePos[k * 3 + 1] = posAttr.getY(vi) + 0.005;
        ePos[k * 3 + 2] = posAttr.getZ(vi);
      }
      edgeAttr.needsUpdate = true;
    }

    // Subtle organic breathing on ambient halo
    haloMat.opacity = 0.22 + Math.sin(loopTimeSec * 0.85) * 0.04;
  };

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
  };

  return { root, update, dispose };
}
