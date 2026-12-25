import * as THREE from 'three';
import type { GardenTextures } from './textures';
import { applyStorybookRim, createPortalVeilMaterial } from './shaders';
import { getPaletteById, type AvatarConfig } from './rewards';

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildStoneLantern(tex: GardenTextures, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = applyStorybookRim(
    new THREE.MeshStandardMaterial({
      map: tex.stone,
      normalMap: tex.stoneNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: tex.stoneRoughness,
      color: 0xc2bdb6,
      roughness: 1.0,
      metalness: 0.03,
    }),
    0xffe6cc,
    0.12,
  );
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x5c5042,
    metalness: 0.72,
    roughness: 0.36,
  });

  // Sculpted Lathe stone pedestal & post silhouette
  const baseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.49, 0.0),
    new THREE.Vector2(0.45, 0.14),
    new THREE.Vector2(0.32, 0.28),
    new THREE.Vector2(0.21, 0.36),
    new THREE.Vector2(0.16, 0.74),
    new THREE.Vector2(0.18, 1.05),
    new THREE.Vector2(0.26, 1.2),
    new THREE.Vector2(0.44, 1.28),
    new THREE.Vector2(0.42, 1.38),
    new THREE.Vector2(0.24, 1.38),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 6), stoneMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Glowing shoji fire-box chamber framed by slender bronze lattice posts
  const lampMat = new THREE.MeshStandardMaterial({
    map: tex.shoji,
    color: 0xfff2d2,
    emissive: 0xffba66,
    emissiveIntensity: 1.38,
    roughness: 0.38,
  });
  const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.42, 6), lampMat);
  chamber.position.y = 1.56;
  g.add(chamber);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 4), bronzeMat);
    mullion.position.set(Math.cos(a) * 0.245, 1.56, Math.sin(a) * 0.245);
    g.add(mullion);
  }

  // Gently flared pagoda stone roof + lotus finial (hoju)
  const roofProfile = [
    new THREE.Vector2(0.64, 0.0),
    new THREE.Vector2(0.56, 0.09),
    new THREE.Vector2(0.32, 0.24),
    new THREE.Vector2(0.12, 0.36),
    new THREE.Vector2(0.1, 0.42),
    new THREE.Vector2(0.11, 0.49),
    new THREE.Vector2(0.0, 0.59),
  ];
  const roof = new THREE.Mesh(new THREE.LatheGeometry(roofProfile, 6), stoneMat);
  roof.position.y = 1.76;
  roof.castShadow = true;
  g.add(roof);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowSprite,
      color: 0xffd299,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  halo.scale.set(2.4, 2.4, 1);
  halo.position.y = 1.56;
  g.add(halo);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Whitewashed plaster moon-gate wall with dark scalloped slate coping roof
 * inspired directly by Images 2 (circle) and 3 (flower/quatrefoil).
 */
export function buildMoonGateWall(
  tex: GardenTextures,
  shapeKind: 'circle' | 'quatrefoil' = 'circle',
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  const plasterMat = new THREE.MeshStandardMaterial({
    map: tex.plaster,
    normalMap: tex.plasterNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
    color: 0xe6dfd6,
    roughness: 0.92,
  });
  const stoneBaseMat = new THREE.MeshStandardMaterial({
    map: tex.stone,
    normalMap: tex.stoneNormal,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughnessMap: tex.stoneRoughness,
    color: 0x8e8d87,
    roughness: 1.0,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: tex.roofTile,
    normalMap: tex.roofTileNormal,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: tex.roofTileRoughness,
    color: 0x424852,
    roughness: 1.0,
    metalness: 0.14,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    map: tex.darkWood,
    normalMap: tex.woodNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    color: 0x3b2c27,
    roughness: 0.68,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a95d,
    metalness: 0.85,
    roughness: 0.28,
  });

  // Outer wall with sculpted opening hole
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-6.2, 0);
  wallShape.lineTo(6.2, 0);
  wallShape.lineTo(6.2, 6.2);
  wallShape.lineTo(-6.2, 6.2);
  wallShape.closePath();

  const hole = new THREE.Path();
  if (shapeKind === 'circle') {
    hole.absarc(0, 2.75, 2.55, 0, Math.PI * 2, true);
  } else {
    const cx = 0;
    const cy = 2.85;
    const pts = 64;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const lobe = 2.15 + 0.56 * Math.abs(Math.cos(a * 2));
      const px = cx + Math.cos(a) * lobe;
      const py = cy + Math.sin(a) * lobe * 0.94;
      if (i === 0) hole.moveTo(px, py);
      else hole.lineTo(px, py);
    }
  }
  wallShape.holes.push(hole);

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: 0.75,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 32,
  });
  wallGeo.translate(0, 0, -0.375);
  const wall = new THREE.Mesh(wallGeo, plasterMat);
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  // Stone footing along waterline
  for (const sx of [-4.1, 4.1]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.7, 1.05), stoneBaseMat);
    base.position.set(sx, 0.35, 0);
    base.receiveShadow = true;
    g.add(base);
  }

  // Dark scalloped slate coping roof along the top with upturned end finials
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(13.1, 0.38, 1.85), roofMat);
  roofL.position.set(0, 6.45, 0);
  roofL.castShadow = true;
  g.add(roofL);

  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 13.4, 8), roofMat);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.set(0, 6.82, 0);
  g.add(ridge);

  for (const sx of [-6.75, 6.75]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), brassMat);
    cap.position.set(sx, 6.88, 0);
    g.add(cap);
  }

  // Curved inner frame trim ring for crisp contrast
  if (shapeKind === 'circle') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.14, 10, 40), stoneBaseMat);
    ring.position.set(0, 2.75, 0.36);
    g.add(ring);
    const ringBack = ring.clone();
    ringBack.position.z = -0.36;
    g.add(ringBack);
  }

  // Side carved lattice window frame with warm glowing shoji pane
  for (const sx of [-4.6, 4.6]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.92), darkTrimMat);
    frame.position.set(sx, 3.2, 0);
    g.add(frame);
    const pane = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 1.18, 0.96),
      new THREE.MeshStandardMaterial({
        map: tex.shoji,
        emissive: 0xffc47e,
        emissiveIntensity: 0.65,
        roughness: 0.42,
      }),
    );
    pane.position.set(sx, 3.2, 0);
    g.add(pane);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Low mossy carved stone arch bridge inspired by Image 3.
 */
export function buildStoneArchBridge(tex: GardenTextures, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.stone,
    normalMap: tex.stoneNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: tex.stoneRoughness,
    color: 0xa29f98,
    roughness: 1.0,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x625f58,
    roughness: 0.62,
    metalness: 0.18,
  });

  const steps = 13;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps - 0.5;
    const x = u * 9.5;
    const y = 0.25 + Math.cos(u * Math.PI) * 1.45;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.34, 3.0), stoneMat);
    slab.position.set(x, y, 0);
    slab.rotation.z = -Math.sin(u * Math.PI) * 0.42;
    slab.castShadow = true;
    slab.receiveShadow = true;
    g.add(slab);
  }

  for (const sz of [-1.42, 1.42]) {
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.8, 0.95, sz),
      new THREE.Vector3(-2.4, 2.05, sz),
      new THREE.Vector3(0, 2.38, sz),
      new THREE.Vector3(2.4, 2.05, sz),
      new THREE.Vector3(4.8, 0.95, sz),
    ]);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 20, 0.12, 8, false), stoneMat);
    rail.castShadow = true;
    g.add(rail);

    for (const px of [-4.6, -2.3, 0, 2.3, 4.6]) {
      const u = px / 9.5;
      const by = 0.25 + Math.cos(u * Math.PI) * 1.45;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.24), stoneMat);
      post.position.set(px, by + 0.46, sz);
      post.castShadow = true;
      g.add(post);

      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), capMat);
      orb.position.set(px, by + 0.98, sz);
      g.add(orb);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Classical dark-timber lakeside pavilion with upturned slate roof tiles,
 * brass eave bells, lattice railing, and warm glowing hanging hexagonal lantern.
 */
export function buildLakesidePavilion(tex: GardenTextures, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.stone,
    normalMap: tex.stoneNormal,
    roughnessMap: tex.stoneRoughness,
    color: 0x99968f,
    roughness: 1.0,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: tex.darkWood,
    normalMap: tex.woodNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    color: 0x3b2c27,
    roughness: 0.64,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: tex.roofTile,
    normalMap: tex.roofTileNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: tex.roofTileRoughness,
    color: 0x3d434d,
    roughness: 1.0,
    metalness: 0.16,
  });
  const plasterMat = new THREE.MeshStandardMaterial({
    map: tex.plaster,
    normalMap: tex.plasterNormal,
    color: 0xe6dfd6,
    roughness: 0.9,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdca955,
    metalness: 0.88,
    roughness: 0.26,
  });

  // Stone piers rising from pond
  for (const sx of [-2.4, 2.4]) {
    for (const sz of [-2.4, 2.4]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.5, 0.74), stoneMat);
      pier.position.set(sx, 0.45, sz);
      g.add(pier);
      // Stone column plinth
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 8), stoneMat);
      plinth.position.set(sx, 1.72, sz);
      g.add(plinth);
    }
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.55, 6.2), stoneMat);
  deck.position.y = 1.35;
  deck.receiveShadow = true;
  deck.castShadow = true;
  g.add(deck);

  // Dark timber columns
  for (const sx of [-2.4, 2.4]) {
    for (const sz of [-2.4, 2.4]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 3.8, 10), darkWoodMat);
      col.position.set(sx, 3.5, sz);
      col.castShadow = true;
      g.add(col);
    }
  }

  // Carved low wall + railing
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 0.24), plasterMat);
  backWall.position.set(0, 2.15, -2.35);
  backWall.receiveShadow = true;
  g.add(backWall);

  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 4.9), darkWoodMat);
    rail.position.set(side * 2.4, 2.55, 0);
    g.add(rail);
    const lowRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 4.9), darkWoodMat);
    lowRail.position.set(side * 2.4, 1.95, 0);
    g.add(lowRail);
  }
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.16, 0.18), darkWoodMat);
  frontRail.position.set(0, 2.55, 2.4);
  g.add(frontRail);

  // Dark scalloped slate upturned roof
  const lowerEaves = new THREE.Mesh(new THREE.ConeGeometry(5.8, 1.9, 4), roofMat);
  lowerEaves.rotation.y = Math.PI / 4;
  lowerEaves.position.y = 6.0;
  lowerEaves.castShadow = true;
  g.add(lowerEaves);

  const upperCrown = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.5, 4), roofMat);
  upperCrown.rotation.y = Math.PI / 4;
  upperCrown.position.y = 7.2;
  upperCrown.castShadow = true;
  g.add(upperCrown);

  // Brushed brass roof finial spire
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), brassMat);
  finial.position.y = 8.05;
  g.add(finial);
  const finialTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 8), brassMat);
  finialTip.position.y = 8.45;
  g.add(finialTip);

  // Upturned dark corner eave tips + delicate hanging brass wind-bells
  for (const sx of [-3.9, 3.9]) {
    for (const sz of [-3.9, 3.9]) {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.25, 5), roofMat);
      tip.position.set(sx, 5.65, sz);
      tip.rotation.z = -Math.sign(sx) * 0.65;
      tip.rotation.x = Math.sign(sz) * 0.65;
      g.add(tip);

      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 8), brassMat);
      bell.position.set(sx * 0.98, 5.15, sz * 0.98);
      g.add(bell);
    }
  }

  // Hanging glowing hexagonal iron lantern
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), brassMat);
  chain.position.set(0, 4.85, 1.95);
  g.add(chain);

  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.24, 0.56, 6),
    new THREE.MeshStandardMaterial({
      map: tex.shoji,
      emissive: 0xffc472,
      emissiveIntensity: 1.48,
      roughness: 0.36,
    }),
  );
  lantern.position.set(0, 4.18, 1.95);
  g.add(lantern);

  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.24, 6), darkWoodMat);
  lanternCap.position.set(0, 4.56, 1.95);
  g.add(lanternCap);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowSprite,
      color: 0xffd292,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(2.8, 2.8, 1);
  glow.position.set(0, 4.18, 1.95);
  g.add(glow);

  g.scale.setScalar(scale);
  return g;
}

export function buildSakuraTree(tex: GardenTextures, seed: number, scale = 1, leanDir = 0): THREE.Group {
  const rng = seeded(seed);
  const g = new THREE.Group();

  const barkMat = new THREE.MeshStandardMaterial({
    map: tex.bark,
    normalMap: tex.barkNormal,
    normalScale: new THREE.Vector2(1.05, 1.05),
    color: 0x4f3e3a,
    roughness: 0.94,
  });

  // Dramatic leaning trunk framing the water / sky clearly (Images 1, 2, 3)
  const lean = leanDir !== 0 ? leanDir * (2.6 + rng() * 1.1) : (rng() - 0.5) * 2.2;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(lean * 0.28, 1.9, (rng() - 0.5) * 0.5),
    new THREE.Vector3(lean * 0.72, 3.8, (rng() - 0.5) * 0.7),
    new THREE.Vector3(lean * 1.25, 5.2, (rng() - 0.5) * 0.6),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.32, 8, false), barkMat);
  trunk.castShadow = true;
  g.add(trunk);

  // Secondary arching side branch reaching toward path
  const mid = curve.getPoint(0.6);
  const bCurve = new THREE.CatmullRomCurve3([
    mid,
    new THREE.Vector3(mid.x + lean * 0.45, mid.y + 1.2, mid.z + 0.6),
    new THREE.Vector3(mid.x + lean * 0.85, mid.y + 1.65, mid.z + 1.1),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 10, 0.14, 6, false), barkMat));

  // Crisp pink blossom canopy clusters (lower glow so petals read clearly!)
  const tints = [0xf7b2cc, 0xffe0ec, 0xf29bc0, 0xffd0e2, 0xe8a4c8];
  const crownCenter = curve.getPoint(0.95);
  const count = 8;
  for (let i = 0; i < count; i++) {
    const mat = applyStorybookRim(
      new THREE.MeshStandardMaterial({
        map: tex.sakuraCluster,
        color: tints[i % tints.length],
        emissive: 0xd47ca0,
        emissiveIntensity: 0.08,
        roughness: 0.84,
      }),
      0xffdce9,
      0.16,
    );
    const r = 1.25 + rng() * 0.9;
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
    const ang = (i / count) * Math.PI * 2 + rng() * 0.4;
    const dist = i === 0 ? 0 : 1.3 + rng() * 1.45;
    puff.position.set(
      crownCenter.x + Math.cos(ang) * dist,
      crownCenter.y + (rng() - 0.32) * 1.15,
      crownCenter.z + Math.sin(ang) * dist,
    );
    puff.scale.set(1.2, 0.72 + rng() * 0.2, 1.05);
    puff.rotation.set(rng() * 0.4, rng() * Math.PI, rng() * 0.4);
    g.add(puff);
  }

  // Painted petal carpet under trunk
  const carpet = new THREE.Mesh(
    new THREE.CircleGeometry(3.4 + rng() * 1.2, 20),
    new THREE.MeshBasicMaterial({
      map: tex.petalCarpet,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    }),
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.y = 0.04;
  g.add(carpet);

  g.scale.setScalar(scale);
  return g;
}

export function buildWisteriaTree(tex: GardenTextures, seed: number, scale = 1): THREE.Group {
  const rng = seeded(seed);
  const g = new THREE.Group();

  const barkMat = new THREE.MeshStandardMaterial({
    map: tex.bark,
    normalMap: tex.barkNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    color: 0x4b3a44,
    roughness: 0.92,
  });
  const lean = (rng() - 0.5) * 1.4;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(lean * 0.4, 2.2, 0.2),
    new THREE.Vector3(lean, 4.4, -0.2),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.28, 7, false), barkMat));

  const top = curve.getPoint(1);
  const canopyColors = [0xc2a2ed, 0xd8b8fa, 0xa88be0, 0xe8ceff];
  for (let i = 0; i < 6; i++) {
    const mat = applyStorybookRim(
      new THREE.MeshStandardMaterial({
        map: tex.sakuraCluster,
        color: canopyColors[i % canopyColors.length],
        emissive: 0x8f74c9,
        emissiveIntensity: 0.08,
        roughness: 0.84,
      }),
      0xe5d4ff,
      0.16,
    );
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45 + rng() * 0.6, 1), mat);
    const ang = (i / 6) * Math.PI * 2;
    const rad = i === 0 ? 0 : 1.45;
    puff.position.set(top.x + Math.cos(ang) * rad, top.y + 0.3 + rng() * 0.6, top.z + Math.sin(ang) * rad);
    puff.scale.set(1.2, 0.68, 1.15);
    g.add(puff);
  }

  const curtainMat = new THREE.MeshBasicMaterial({
    map: tex.wisteria,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2 + rng() * 0.3;
    const rad = 1.05 + rng() * 1.45;
    const len = 2.8 + rng() * 1.6;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, len), curtainMat);
    plane.position.set(top.x + Math.cos(ang) * rad, top.y - len * 0.42, top.z + Math.sin(ang) * rad);
    plane.rotation.y = ang + Math.PI * 0.5;
    g.add(plane);
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildWillowTree(tex: GardenTextures, seed: number, scale = 1): THREE.Group {
  const rng = seeded(seed);
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({
    map: tex.bark,
    normalMap: tex.barkNormal,
    normalScale: new THREE.Vector2(0.9, 0.9),
    color: 0x4b4238,
    roughness: 0.94,
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x5c8058, roughness: 0.86, side: THREE.DoubleSide });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 4.6, 8), barkMat);
  trunk.position.y = 2.3;
  trunk.castShadow = true;
  g.add(trunk);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 1), leafMat);
    puff.position.set(Math.cos(ang) * 1.3, 4.8 + rng() * 0.6, Math.sin(ang) * 1.3);
    puff.scale.set(1.2, 0.65, 1.1);
    g.add(puff);
  }

  // Graceful drooping willow tendrils framing the sides (Image 3)
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const r = 1.6 + rng() * 0.9;
    const h = 3.2 + rng() * 1.4;
    const strand = new THREE.Mesh(new THREE.PlaneGeometry(0.28, h), leafMat);
    strand.position.set(Math.cos(ang) * r, 4.2 - h * 0.5, Math.sin(ang) * r);
    strand.rotation.y = ang + Math.PI / 2;
    g.add(strand);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Mossy shoreline boulders with dense garden shrubs & climbing blossoms (Images 1 & 3).
 */
export function buildMossyBank(tex: GardenTextures, seed: number, flowerTint = 0xf29bc0): THREE.Group {
  const rng = seeded(seed);
  const g = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({
    map: tex.stone,
    normalMap: tex.stoneNormal,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughnessMap: tex.stoneRoughness,
    color: 0x6c6e62,
    roughness: 1.0,
  });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x3b6342, roughness: 0.9 });
  const bloomMat = new THREE.MeshStandardMaterial({
    map: tex.sakuraCluster,
    color: flowerTint,
    roughness: 0.8,
  });

  for (let i = 0; i < 4; i++) {
    const r = 0.75 + rng() * 0.85;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), rockMat);
    rock.position.set((i - 1.5) * 1.15, r * 0.4, (rng() - 0.5) * 1.1);
    rock.scale.set(1.25, 0.65 + rng() * 0.25, 1.0);
    rock.rotation.set(rng(), rng(), rng());
    g.add(rock);
  }

  for (let i = 0; i < 3; i++) {
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85 + rng() * 0.45, 1), bushMat);
    bush.position.set((i - 1) * 1.35, 0.7 + rng() * 0.35, (rng() - 0.5) * 0.8);
    bush.scale.set(1.15, 0.82, 1.0);
    g.add(bush);
  }

  // Crisp foreground flower clusters peeking over mossy rocks
  for (let i = 0; i < 5; i++) {
    const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 + rng() * 0.16, 1), bloomMat);
    fl.position.set((rng() - 0.5) * 2.8, 0.85 + rng() * 0.75, (rng() - 0.5) * 1.2 + 0.5);
    g.add(fl);
  }

  return g;
}

export function buildBambooCluster(seed: number): THREE.Group {
  const rng = seeded(seed);
  const g = new THREE.Group();
  const stalkMat = new THREE.MeshStandardMaterial({ color: 0x5c9472, roughness: 0.72 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x6ea67e, roughness: 0.82, side: THREE.DoubleSide });

  for (let i = 0; i < 5; i++) {
    const h = 4.6 + rng() * 4.2;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, h, 7), stalkMat);
    stalk.position.set((rng() - 0.5) * 1.6, h * 0.5, (rng() - 0.5) * 1.6);
    stalk.rotation.z = (rng() - 0.5) * 0.12;
    g.add(stalk);

    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.5, 6), leafMat);
    tuft.position.set(stalk.position.x, h - 0.2, stalk.position.z);
    g.add(tuft);
  }
  return g;
}

/**
 * Iconic vermilion Torii gate with dark curved slate cap & stone feet (Image 1).
 */
export function buildPortalArch(
  tex: GardenTextures,
  glowHex: string,
): { group: THREE.Group; veil: THREE.ShaderMaterial } {
  const g = new THREE.Group();
  const vermilionMat = applyStorybookRim(
    new THREE.MeshStandardMaterial({
      map: tex.vermilionWood,
      normalMap: tex.woodNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      color: 0xe64a32,
      emissive: 0x802014,
      emissiveIntensity: 0.14,
      roughness: 0.42,
      metalness: 0.08,
    }),
    0xffc2a8,
    0.18,
  );
  const darkCapMat = new THREE.MeshStandardMaterial({
    map: tex.roofTile,
    normalMap: tex.roofTileNormal,
    roughnessMap: tex.roofTileRoughness,
    color: 0x2a2f36,
    roughness: 1.0,
    metalness: 0.2,
  });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x2b2d30, roughness: 0.82, metalness: 0.1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe0b25c, metalness: 0.9, roughness: 0.24 });

  for (const sx of [-4.4, 4.4]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.25, 12), baseMat);
    foot.position.set(sx, 0.62, 0);
    foot.receiveShadow = true;
    g.add(foot);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 7.6, 12), vermilionMat);
    pillar.position.set(sx, 4.4, 0);
    pillar.castShadow = true;
    g.add(pillar);
    // Brass collar band near foot
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.05, 8, 16), goldMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(sx, 1.26, 0);
    g.add(collar);
  }

  // Curved vermilion upper lintel + dark slate kasagi cap
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.4, 8.1, 0),
    new THREE.Vector3(-3.2, 7.75, 0),
    new THREE.Vector3(0, 7.95, 0),
    new THREE.Vector3(3.2, 7.75, 0),
    new THREE.Vector3(6.4, 8.1, 0),
  ]);
  const lintel = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 22, 0.34, 10, false), vermilionMat);
  lintel.castShadow = true;
  g.add(lintel);

  const capCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6.7, 8.5, 0),
    new THREE.Vector3(-3.3, 8.12, 0),
    new THREE.Vector3(0, 8.32, 0),
    new THREE.Vector3(3.3, 8.12, 0),
    new THREE.Vector3(6.7, 8.5, 0),
  ]);
  const cap = new THREE.Mesh(new THREE.TubeGeometry(capCurve, 22, 0.28, 8, false), darkCapMat);
  cap.castShadow = true;
  g.add(cap);

  for (const sx of [-6.75, 6.75]) {
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), goldMat);
    tip.position.set(sx, 8.52, 0);
    g.add(tip);
  }

  const subBeam = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.48, 0.44), vermilionMat);
  subBeam.position.set(0, 6.2, 0);
  subBeam.castShadow = true;
  g.add(subBeam);

  // Dark gilded center plaque
  const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.58, 0.24), goldMat);
  plaqueFrame.position.set(0, 7.1, 0.11);
  g.add(plaqueFrame);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.36, 0.28), baseMat);
  plaque.position.set(0, 7.1, 0.14);
  g.add(plaque);

  // Two warm glowing paper lanterns with soft additive halos
  const lanternMat = new THREE.MeshStandardMaterial({
    map: tex.shoji,
    emissive: 0xffba6b,
    emissiveIntensity: 1.45,
    roughness: 0.36,
  });
  for (const sx of [-3.2, 3.2]) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10), lanternMat);
    orb.scale.set(0.92, 1.15, 0.92);
    orb.position.set(sx, 5.45, 0);
    g.add(orb);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glowSprite,
        color: 0xffc88a,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(2.4, 2.4, 1);
    halo.position.set(sx, 5.45, 0);
    g.add(halo);
  }

  const veilMat = createPortalVeilMaterial(glowHex);
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 6.2), veilMat);
  veil.position.set(0, 3.1, 0);
  g.add(veil);

  return { group: g, veil: veilMat };
}

export function buildSwan(): THREE.Group {
  const g = new THREE.Group();
  const featherMat = applyStorybookRim(
    new THREE.MeshStandardMaterial({
      color: 0xfcf9f5,
      emissive: 0xdcccd8,
      emissiveIntensity: 0.12,
      roughness: 0.45,
    }),
    0xffe6f0,
    0.26,
  );
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xeb8454, roughness: 0.45 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), featherMat);
  body.scale.set(0.9, 0.65, 1.42);
  body.position.y = 0.24;
  g.add(body);

  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), featherMat);
    wing.scale.set(0.32, 0.74, 1.2);
    wing.position.set(s * 0.44, 0.5, -0.04);
    wing.rotation.z = s * -0.25;
    wing.rotation.x = -0.18;
    g.add(wing);
  }

  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.36, 0.68),
    new THREE.Vector3(0, 0.9, 0.95),
    new THREE.Vector3(0, 1.38, 0.7),
    new THREE.Vector3(0, 1.62, 0.94),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 14, 0.13, 8, false), featherMat));

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), featherMat);
  head.position.set(0, 1.64, 1.0);
  g.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 8), beakMat);
  beak.rotation.x = Math.PI * 0.54;
  beak.position.set(0, 1.58, 1.26);
  g.add(beak);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.58, 8), featherMat);
  tail.rotation.x = -Math.PI * 0.32;
  tail.position.set(0, 0.44, -0.98);
  g.add(tail);

  return g;
}

export function buildKoi(tex: GardenTextures, idx: number): { group: THREE.Group; tail: THREE.Mesh } {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    map: tex.koi[idx % tex.koi.length],
    roughness: 0.32,
    emissive: 0x3b2218,
    emissiveIntensity: 0.16,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), mat);
  body.scale.set(0.68, 0.52, 1.9);
  g.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 5), mat);
  tail.rotation.x = -Math.PI / 2;
  tail.scale.set(0.25, 1, 1);
  tail.position.z = -0.72;
  g.add(tail);

  return { group: g, tail };
}

export function buildLotus(tex: GardenTextures, scale = 1, tint = 0xf8a8c9): THREE.Group {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.CircleGeometry(1.18, 22),
    new THREE.MeshStandardMaterial({
      map: tex.lilyPad,
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.04;
  g.add(pad);

  const petalMat = applyStorybookRim(
    new THREE.MeshStandardMaterial({
      map: tex.lotusPetal,
      color: tint,
      emissive: tint,
      emissiveIntensity: 0.16,
      roughness: 0.45,
      side: THREE.DoubleSide,
    }),
    0xffffff,
    0.22,
  );
  const layers = [
    { count: 8, tilt: 1.02, s: 0.62, y: 0.22 },
    { count: 6, tilt: 0.58, s: 0.48, y: 0.34 },
  ];
  for (const layer of layers) {
    for (let i = 0; i < layer.count; i++) {
      const ang = (i / layer.count) * Math.PI * 2 + (layer.count === 6 ? 0.26 : 0);
      const petal = new THREE.Mesh(new THREE.SphereGeometry(layer.s, 8, 8), petalMat);
      petal.scale.set(0.46, 0.92, 0.14);
      petal.position.set(Math.cos(ang) * layer.s * 0.62, layer.y, Math.sin(ang) * layer.s * 0.62);
      petal.rotation.order = 'YXZ';
      petal.rotation.y = -ang + Math.PI / 2;
      petal.rotation.x = layer.tilt;
      g.add(petal);
    }
  }
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xffebb0,
      emissive: 0xf5b858,
      emissiveIntensity: 0.72,
    }),
  );
  core.position.y = 0.32;
  g.add(core);

  g.scale.setScalar(scale);
  return g;
}

export function buildMoonPavilion(tex: GardenTextures): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    map: tex.stone,
    normalMap: tex.stoneNormal,
    roughnessMap: tex.stoneRoughness,
    color: 0xa6a29a,
    roughness: 1.0,
  });
  const pillarMat = new THREE.MeshStandardMaterial({
    map: tex.darkWood,
    normalMap: tex.woodNormal,
    color: 0x3f2e29,
    roughness: 0.62,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: tex.roofTile,
    normalMap: tex.roofTileNormal,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: tex.roofTileRoughness,
    color: 0x3c434d,
    roughness: 1.0,
    metalness: 0.18,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe3b662,
    metalness: 0.9,
    roughness: 0.22,
  });
  const shojiMat = new THREE.MeshStandardMaterial({
    map: tex.shoji,
    emissive: 0xffc67d,
    emissiveIntensity: 1.15,
    roughness: 0.4,
  });

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 0.85, 12), baseMat);
  deck.position.y = 0.42;
  deck.receiveShadow = true;
  deck.castShadow = true;
  g.add(deck);

  const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 4.1, 8), shojiMat);
  innerCore.position.y = 2.85;
  g.add(innerCore);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 4.8, 8), pillarMat);
    p.position.set(Math.cos(a) * 4.5, 3.2, Math.sin(a) * 4.5);
    p.castShadow = true;
    g.add(p);

    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 8), brassMat);
    bell.position.set(Math.cos(a) * 6.5, 5.2, Math.sin(a) * 6.5);
    g.add(bell);
  }

  const roofLower = new THREE.Mesh(new THREE.ConeGeometry(7.3, 2.5, 12), roofMat);
  roofLower.position.y = 6.7;
  roofLower.castShadow = true;
  g.add(roofLower);

  const roofUpper = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.2, 12), roofMat);
  roofUpper.position.y = 8.9;
  roofUpper.castShadow = true;
  g.add(roofUpper);

  const spire = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), brassMat);
  spire.position.y = 10.25;
  g.add(spire);
  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.15, 8), brassMat);
  needle.position.y = 11.0;
  g.add(needle);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowSprite,
      color: 0xffd79e,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(9.5, 9.5, 1);
  glow.position.y = 3.0;
  g.add(glow);

  return g;
}

/**
 * Iconic curved vermilion arched koi bridge with dark finial caps & stone arch underside (Image 1).
 */
export function buildKoiBridge(tex: GardenTextures, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const vermilionMat = applyStorybookRim(
    new THREE.MeshStandardMaterial({
      map: tex.vermilionWood,
      normalMap: tex.woodNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      color: 0xe64830,
      roughness: 0.42,
      metalness: 0.08,
    }),
    0xffc0a8,
    0.16,
  );
  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.stone,
    normalMap: tex.stoneNormal,
    roughnessMap: tex.stoneRoughness,
    color: 0x99968f,
    roughness: 1.0,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xdca955,
    metalness: 0.88,
    roughness: 0.25,
  });

  const steps = 15;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps - 0.5;
    const z = u * 16;
    const y = 0.5 + Math.cos(u * Math.PI) * 2.25;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 1.24), stoneMat);
    plank.position.set(0, y, z);
    plank.rotation.x = Math.sin(u * Math.PI) * 0.38;
    plank.castShadow = true;
    plank.receiveShadow = true;
    g.add(plank);
  }

  // Sculpted dark arch rib beneath bridge deck
  for (const sx of [-2.35, 2.35]) {
    const archRib = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 0.1, -8),
      new THREE.Vector3(sx, 1.8, -4),
      new THREE.Vector3(sx, 2.5, 0),
      new THREE.Vector3(sx, 1.8, 4),
      new THREE.Vector3(sx, 0.1, 8),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(archRib, 22, 0.24, 8, false), vermilionMat));
  }

  const giboshiProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.15, 0.1),
    new THREE.Vector2(0.2, 0.22),
    new THREE.Vector2(0.12, 0.34),
    new THREE.Vector2(0.0, 0.44),
  ];
  const giboshiGeo = new THREE.LatheGeometry(giboshiProfile, 10);

  for (const sx of [-2.6, 2.6]) {
    const railTop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 1.9, -8),
      new THREE.Vector3(sx, 3.55, -4),
      new THREE.Vector3(sx, 4.15, 0),
      new THREE.Vector3(sx, 3.55, 4),
      new THREE.Vector3(sx, 1.9, 8),
    ]);
    const rTop = new THREE.Mesh(new THREE.TubeGeometry(railTop, 24, 0.14, 8, false), vermilionMat);
    rTop.castShadow = true;
    g.add(rTop);

    const railMid = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 1.35, -8),
      new THREE.Vector3(sx, 3.0, -4),
      new THREE.Vector3(sx, 3.6, 0),
      new THREE.Vector3(sx, 3.0, 4),
      new THREE.Vector3(sx, 1.35, 8),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(railMid, 24, 0.1, 8, false), vermilionMat));

    for (const pz of [-8, -4, 0, 4, 8]) {
      const u = pz / 16;
      const baseY = 0.5 + Math.cos(u * Math.PI) * 2.25;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.65, 0.26), vermilionMat);
      post.position.set(sx, baseY + 0.82, pz);
      post.castShadow = true;
      g.add(post);

      const cap = new THREE.Mesh(giboshiGeo, bronzeMat);
      cap.position.set(sx, baseY + 1.64, pz);
      g.add(cap);
    }
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildCrystal(colorHex: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.72,
    roughness: 0.14,
    metalness: 0.26,
    transparent: true,
    opacity: 0.88,
  });
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.55,
  });
  const main = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), mat);
  main.scale.set(0.68, 1.9, 0.68);
  g.add(main);

  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coreMat);
  innerCore.scale.set(0.55, 1.6, 0.55);
  g.add(innerCore);

  // Secondary angled shard crystals for richer silhouette
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mat);
    shard.scale.set(0.52, 1.5, 0.52);
    shard.position.set(Math.cos(a) * 0.42, -0.35, Math.sin(a) * 0.42);
    shard.rotation.z = -Math.cos(a) * 0.45;
    shard.rotation.x = Math.sin(a) * 0.45;
    g.add(shard);
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildCollectible(isCrystal: boolean, tex: GardenTextures): THREE.Group {
  const g = new THREE.Group();
  if (isCrystal) {
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.56, 0),
      new THREE.MeshStandardMaterial({
        color: 0xaaf4ff,
        emissive: 0x62dcff,
        emissiveIntensity: 0.85,
        roughness: 0.12,
        metalness: 0.2,
      }),
    );
    core.scale.set(0.75, 1.4, 0.75);
    g.add(core);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.starSprite,
        color: 0xa6f4ff,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(2.3, 2.3, 1);
    g.add(halo);
  } else {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 14, 12),
      new THREE.MeshStandardMaterial({
        color: 0xfff0c2,
        emissive: 0xffba66,
        emissiveIntensity: 1.0,
        roughness: 0.22,
      }),
    );
    g.add(orb);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glowSprite,
        color: 0xffdaa0,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(1.75, 1.75, 1);
    g.add(halo);
  }
  return g;
}

export function buildThornHazard(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x452852,
    emissive: 0x7e2d5c,
    emissiveIntensity: 0.36,
    roughness: 0.55,
  });
  const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), mat);
  base.position.y = 0.65;
  g.add(base);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.15, 6), mat);
    spike.position.set(Math.cos(a) * 0.35, 0.95, Math.sin(a) * 0.35);
    spike.rotation.z = -Math.cos(a) * 0.45;
    spike.rotation.x = Math.sin(a) * 0.45;
    g.add(spike);
  }
  const warningRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.95, 18),
    new THREE.MeshBasicMaterial({
      color: 0xff7aa8,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    }),
  );
  warningRing.rotation.x = -Math.PI / 2;
  warningRing.position.y = 0.08;
  g.add(warningRing);
  return g;
}

export interface AvatarRig {
  root: THREE.Group;
  wingL: THREE.Object3D;
  wingR: THREE.Object3D;
  halo: THREE.Sprite;
  trailColor: number;
  trailMode: AvatarConfig['trail'];
}

export function buildAvatarMesh(config: AvatarConfig, tex: GardenTextures): AvatarRig {
  const pal = getPaletteById(config.palette);
  const root = new THREE.Group();

  const bodyMat = applyStorybookRim(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.body),
      emissive: new THREE.Color(pal.glow),
      emissiveIntensity: 0.18,
      roughness: 0.42,
    }),
    0xffffff,
    0.28,
  );
  const accentMat = applyStorybookRim(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.accent),
      emissive: new THREE.Color(pal.accent),
      emissiveIntensity: 0.2,
      roughness: 0.38,
    }),
    0xffffff,
    0.24,
  );
  const inkMat = new THREE.MeshBasicMaterial({ color: 0x261f38 });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff94b8, transparent: true, opacity: 0.72 });

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 14), bodyMat);
  torso.scale.set(0.95, 1.05, 1.12);
  torso.position.y = 0.55;
  root.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), bodyMat);
  head.position.set(0, 1.02, -0.16);
  root.add(head);

  for (const sx of [-0.14, 0.14]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), inkMat);
    eye.position.set(sx, 0.06, -0.31);
    head.add(eye);
    const sparkle = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    sparkle.position.set(sx + 0.014, 0.075, -0.348);
    head.add(sparkle);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), cheekMat);
    cheek.scale.set(1.25, 0.62, 0.35);
    cheek.position.set(sx * 1.48, -0.02, -0.27);
    head.add(cheek);
  }

  if (config.form === 'swanling' || config.form === 'crane') {
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), new THREE.MeshStandardMaterial({ color: 0xf29868 }));
    beak.rotation.x = -Math.PI / 2;
    beak.position.set(0, 0.0, -0.4);
    head.add(beak);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 8), accentMat);
    tail.rotation.x = Math.PI * 0.34;
    tail.position.set(0, 0.62, 0.58);
    root.add(tail);
    if (config.form === 'crane') {
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), accentMat);
      crest.position.set(0, 0.36, -0.05);
      head.add(crest);
    }
  } else if (config.form === 'bunny') {
    for (const sx of [-0.16, 0.16]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 6, 8), accentMat);
      ear.position.set(sx, 0.48, 0.05);
      ear.rotation.z = sx * -0.7;
      ear.rotation.x = 0.22;
      head.add(ear);
    }
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), bodyMat);
    puff.position.set(0, 0.45, 0.52);
    root.add(puff);
  } else if (config.form === 'fox') {
    for (const sx of [-0.2, 0.2]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 5), accentMat);
      ear.position.set(sx, 0.34, 0.02);
      ear.rotation.z = sx * -0.9;
      head.add(ear);
    }
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), accentMat);
    tail.scale.set(0.7, 0.8, 1.5);
    tail.position.set(0, 0.56, 0.66);
    root.add(tail);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), bodyMat);
    tip.position.set(0, 0.66, 0.98);
    root.add(tip);
  } else if (config.form === 'moth') {
    for (const sx of [-0.12, 0.12]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.42, 6), accentMat);
      ant.position.set(sx, 0.4, -0.04);
      ant.rotation.z = sx * -1.4;
      head.add(ant);
    }
    const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 8, 14), bodyMat);
    ruff.rotation.x = Math.PI / 2;
    ruff.position.set(0, 0.82, -0.08);
    root.add(ruff);
  } else if (config.form === 'koi') {
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 4), accentMat);
    dorsal.position.set(0, 0.98, 0.36);
    dorsal.rotation.x = 0.55;
    root.add(dorsal);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.68, 4), accentMat);
    tail.scale.set(0.28, 1, 1);
    tail.rotation.x = Math.PI * 0.52;
    tail.position.set(0, 0.54, 0.72);
    root.add(tail);
  }

  const makeWing = (side: number): THREE.Group => {
    const wg = new THREE.Group();
    wg.position.set(side * 0.42, 0.68, 0.05);
    const wingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.wings === 'swan' ? pal.body : pal.accent),
      emissive: new THREE.Color(pal.glow),
      emissiveIntensity: config.wings === 'butterfly' || config.wings === 'dragonfly' ? 0.35 : 0.16,
      transparent: config.wings === 'dragonfly' || config.wings === 'butterfly',
      opacity: config.wings === 'dragonfly' ? 0.78 : config.wings === 'butterfly' ? 0.88 : 1,
      roughness: 0.38,
      side: THREE.DoubleSide,
    });
    if (config.wings === 'petal') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), wingMat);
      m.scale.set(1.15, 0.2, 0.65);
      m.position.x = side * 0.42;
      wg.add(m);
    } else if (config.wings === 'swan') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), wingMat);
      m.scale.set(1.35, 0.16, 0.55);
      m.position.set(side * 0.52, 0.08, 0.1);
      m.rotation.y = side * -0.22;
      wg.add(m);
    } else if (config.wings === 'butterfly') {
      const upper = new THREE.Mesh(new THREE.CircleGeometry(0.48, 12), wingMat);
      upper.rotation.x = -Math.PI / 2;
      upper.scale.set(1.2, 0.85, 1);
      upper.position.set(side * 0.46, 0.05, -0.08);
      wg.add(upper);
      const lower = new THREE.Mesh(new THREE.CircleGeometry(0.32, 10), wingMat);
      lower.rotation.x = -Math.PI / 2;
      lower.position.set(side * 0.32, 0.02, 0.34);
      wg.add(lower);
    } else if (config.wings === 'dragonfly') {
      for (const dz of [-0.14, 0.16]) {
        const blade = new THREE.Mesh(new THREE.CircleGeometry(0.42, 10), wingMat);
        blade.rotation.x = -Math.PI / 2;
        blade.scale.set(1.85, 0.34, 1);
        blade.position.set(side * 0.6, 0.02, dz);
        wg.add(blade);
      }
    } else {
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 6, 16, Math.PI * 1.1), wingMat);
      r1.rotation.x = Math.PI / 2;
      r1.position.set(side * 0.42, 0.05, 0.15);
      wg.add(r1);
    }
    return wg;
  };
  const wingL = makeWing(-1);
  const wingR = makeWing(1);
  root.add(wingL, wingR);

  if (config.crown === 'lotus') {
    const lotus = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.24, 6),
      new THREE.MeshStandardMaterial({ color: 0xffa0c4, emissive: 0xe67da6, emissiveIntensity: 0.32 }),
    );
    lotus.position.set(0, 0.38, -0.04);
    head.add(lotus);
  } else if (config.crown === 'sakura') {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.05, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xffb8d4, emissive: 0xe695b5, emissiveIntensity: 0.28 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.24, 0);
    head.add(ring);
  } else if (config.crown === 'crescent') {
    const moon = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.04, 8, 14, Math.PI * 1.25),
      new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xf2bf66, emissiveIntensity: 0.65 }),
    );
    moon.rotation.z = -Math.PI * 0.12;
    moon.position.set(0, 0.46, 0);
    head.add(moon);
  } else if (config.crown === 'halo') {
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.04, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xffecaa, emissive: 0xf2ba5e, emissiveIntensity: 0.9 }),
    );
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.set(0, 0.48, 0);
    head.add(haloRing);
  }

  const trailColorHex =
    config.trail === 'petals'
      ? 0xffaac8
      : config.trail === 'fireflies'
        ? 0x8ef2d2
        : config.trail === 'rainbow'
          ? 0xd2beff
          : 0xffd996;

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glowSprite,
      color: new THREE.Color(pal.glow),
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  halo.scale.set(2.3, 2.3, 1);
  halo.position.y = 0.75;
  root.add(halo);

  return {
    root,
    wingL,
    wingR,
    halo,
    trailColor: trailColorHex,
    trailMode: config.trail,
  };
}

/**
 * Single sculpted paper sky-lantern geometry suitable for InstancedMesh rendering.
 */
export function createSkyLanternGeometry(): THREE.LatheGeometry {
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.02),
    new THREE.Vector2(0.24, 0.14),
    new THREE.Vector2(0.32, 0.42),
    new THREE.Vector2(0.34, 0.62),
    new THREE.Vector2(0.26, 0.78),
    new THREE.Vector2(0.14, 0.84),
    new THREE.Vector2(0.0, 0.84),
  ];
  return new THREE.LatheGeometry(profile, 8);
}

/**
 * Delicate cupped blossom petal geometry for instanced petals resting on water.
 */
export function createFloatingPetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CircleGeometry(0.18, 7);
  geo.rotateX(-Math.PI / 2);
  geo.scale(1.3, 1, 0.82);
  return geo;
}

