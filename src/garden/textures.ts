import * as THREE from 'three';

export interface GardenTextures {
  grass: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  plaster: THREE.CanvasTexture;
  darkWood: THREE.CanvasTexture;
  vermilionWood: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  roofTile: THREE.CanvasTexture;
  shoji: THREE.CanvasTexture;
  sakuraCluster: THREE.CanvasTexture;
  wisteria: THREE.CanvasTexture;
  lilyPad: THREE.CanvasTexture;
  lotusPetal: THREE.CanvasTexture;
  petalCarpet: THREE.CanvasTexture;
  koi: THREE.CanvasTexture[];
  glowSprite: THREE.CanvasTexture;
  starSprite: THREE.CanvasTexture;
  petalSprite: THREE.CanvasTexture;
  moon: THREE.CanvasTexture;
  toonRamp: THREE.DataTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function finishTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  srgb = true,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function drawBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rot: number,
  inner: string,
  mid: string,
  edge: string,
  ink: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2);
    const g = ctx.createRadialGradient(0, -radius * 0.18, radius * 0.04, 0, -radius * 0.56, radius * 0.92);
    g.addColorStop(0, inner);
    g.addColorStop(0.58, mid);
    g.addColorStop(1, edge);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-radius * 0.54, -radius * 0.28, -radius * 0.6, -radius * 0.94, -radius * 0.14, -radius);
    ctx.lineTo(0, -radius * 0.8);
    ctx.lineTo(radius * 0.14, -radius);
    ctx.bezierCurveTo(radius * 0.6, -radius * 0.94, radius * 0.54, -radius * 0.28, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.0, radius * 0.075);
    ctx.stroke();
    ctx.restore();
  }
  const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.28);
  cg.addColorStop(0, '#ffe899');
  cg.addColorStop(0.65, '#d96c84');
  cg.addColorStop(1, 'rgba(217,108,132,0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createGardenTextures(maxAnisotropy: number): GardenTextures {
  const all: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    all.push(t);
    return t;
  };

  // 1. Deeper mossy woodland grass (like Image 1 banks)
  const grass = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    const rng = mulberry32(101);
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#36543d');
    g.addColorStop(0.5, '#3e6246');
    g.addColorStop(1, '#2f4b37');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 200; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const r = 18 + rng() * 44;
      const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
      const colors = ['#4e784f', '#263f2d', '#5c8254', '#395745', '#4b6b45'];
      const col = colors[Math.floor(rng() * colors.length)];
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(54,84,61,0)');
      ctx.globalAlpha = 0.34 + rng() * 0.22;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Botanical ink blades
    ctx.lineCap = 'round';
    for (let i = 0; i < 650; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const h = 7 + rng() * 14;
      const lean = (rng() - 0.5) * 9;
      ctx.strokeStyle = rng() > 0.35 ? 'rgba(26,48,32,0.48)' : 'rgba(148,188,128,0.42)';
      ctx.lineWidth = 1.3 + rng() * 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + lean * 0.4, y - h * 0.5, x + lean, y - h);
      ctx.stroke();
    }

    // Scattered fallen sakura petals
    const flowerColors = ['#f5b8cd', '#ffd4e3', '#e8a2be', '#fff0e6'];
    for (let i = 0; i < 110; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * Math.PI);
      ctx.fillStyle = flowerColors[Math.floor(rng() * flowerColors.length)];
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.8 + rng() * 2.2, 1.8 + rng() * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    return track(finishTex(c, maxAnisotropy, true, 16, 16));
  })();

  // 2. Carved mossy garden stone (stepping stones, lanterns, stone bridges)
  const stone = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    const rng = mulberry32(202);
    ctx.fillStyle = '#9e9c96';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 240; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const r = 10 + rng() * 38;
      const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
      const col = rng() > 0.5 ? '#c2bdb4' : rng() > 0.45 ? '#75746e' : '#536b4c';
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(158,156,150,0)');
      ctx.globalAlpha = 0.28 + rng() * 0.24;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Crisp stone joints & fissures
    ctx.strokeStyle = 'rgba(46,44,40,0.42)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 20; i++) {
      let x = rng() * 512;
      let y = rng() * 512;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        x += (rng() - 0.5) * 54;
        y += (rng() - 0.5) * 54;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    return track(finishTex(c, maxAnisotropy, true, 1, 1));
  })();

  // 3. Weathered whitewashed plaster wall (Moon Gates in Images 2 & 3)
  const plaster = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    const rng = mulberry32(252);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#dbd4ca');
    g.addColorStop(0.7, '#eae4db');
    g.addColorStop(1, '#c4bdb0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // Subtle plaster mottling & aging streaks
    for (let i = 0; i < 160; i++) {
      const x = rng() * 512;
      const y = rng() * 512;
      const r = 12 + rng() * 44;
      const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
      const col = rng() > 0.65 ? '#aba496' : rng() > 0.35 ? '#f5efe7' : '#858a76';
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(234,228,219,0)');
      ctx.globalAlpha = 0.16 + rng() * 0.14;
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lower damp moss weathering
    const baseG = ctx.createLinearGradient(0, 380, 0, 512);
    baseG.addColorStop(0, 'rgba(84,92,70,0)');
    baseG.addColorStop(1, 'rgba(72,82,60,0.45)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = baseG;
    ctx.fillRect(0, 380, 512, 132);
    return track(finishTex(c, maxAnisotropy, true, 1, 1));
  })();

  // 4. Dark stained timber for classical lakeside pavilions (Images 2 & 3)
  const darkWood = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rng = mulberry32(288);
    ctx.fillStyle = '#332520';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 80; i++) {
      const y = rng() * 256;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(18,12,10,0.5)' : 'rgba(92,68,58,0.34)';
      ctx.lineWidth = 1.5 + rng() * 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + (rng() - 0.5) * 6, 170, y + (rng() - 0.5) * 6, 256, y);
      ctx.stroke();
    }
    return track(finishTex(c, maxAnisotropy, true, 1, 2));
  })();

  // 5. Vivid vermilion lacquered wood for Torii Gates & Koi Bridge (Image 1)
  const vermilionWood = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rng = mulberry32(299);
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, '#cf3c28');
    g.addColorStop(0.5, '#e04832');
    g.addColorStop(1, '#b83222');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 65; i++) {
      const y = rng() * 256;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(110,22,14,0.22)' : 'rgba(255,148,118,0.2)';
      ctx.lineWidth = 1.2 + rng() * 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + (rng() - 0.5) * 6);
      ctx.stroke();
    }
    return track(finishTex(c, maxAnisotropy, true, 1, 2));
  })();

  // 6. Dark gnarled sakura bark (clear silhouette like Images 1, 2, 3)
  const bark = (() => {
    const [c, ctx] = makeCanvas(256, 512);
    const rng = mulberry32(303);
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#3a2c2b');
    g.addColorStop(0.5, '#523f3c');
    g.addColorStop(1, '#332524');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 110; i++) {
      const x = rng() * 256;
      ctx.fillStyle = rng() > 0.45 ? 'rgba(24,18,16,0.45)' : 'rgba(128,112,102,0.24)';
      ctx.fillRect(x, rng() * 512, 2 + rng() * 5, 36 + rng() * 130);
    }
    ctx.strokeStyle = 'rgba(186,162,152,0.28)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 46; i++) {
      const y = rng() * 512;
      const x = rng() * 200;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 14 + rng() * 28, y + (rng() - 0.5) * 3);
      ctx.stroke();
    }
    return track(finishTex(c, maxAnisotropy, true, 1, 2));
  })();

  // 7. Warm cedar wood
  const wood = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rng = mulberry32(404);
    ctx.fillStyle = '#8d5b48';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 70; i++) {
      const y = rng() * 256;
      ctx.strokeStyle = rng() > 0.45 ? 'rgba(54,28,22,0.36)' : 'rgba(184,132,106,0.25)';
      ctx.lineWidth = 1.2 + rng() * 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + (rng() - 0.5) * 8, 170, y + (rng() - 0.5) * 8, 256, y);
      ctx.stroke();
    }
    return track(finishTex(c, maxAnisotropy, true, 2, 1));
  })();

  // 8. Dark scalloped slate roof tiles (Images 2 & 3 signature eaves!)
  const roofTile = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#363b42');
    g.addColorStop(1, '#202429');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    const rows = 12;
    const cols = 12;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r <= rows; r++) {
      const y = r * rh;
      for (let col = -1; col <= cols; col++) {
        const x = col * cw;
        ctx.fillStyle = col % 2 === 0 ? 'rgba(92,102,114,0.28)' : 'rgba(18,22,26,0.35)';
        ctx.beginPath();
        ctx.arc(x + cw * 0.5, y, cw * 0.48, 0, Math.PI, false);
        ctx.fill();
        ctx.strokeStyle = 'rgba(188,196,204,0.32)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(x + cw * 0.5, y, cw * 0.46, 0.14, Math.PI - 0.14, false);
        ctx.stroke();
      }
    }
    // Classic vertical ridge stripes
    for (let col = 0; col <= cols; col++) {
      ctx.strokeStyle = 'rgba(155,165,175,0.24)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(col * cw, 0);
      ctx.lineTo(col * cw, 512);
      ctx.stroke();
    }
    return track(finishTex(c, maxAnisotropy, true, 2, 1));
  })();

  // 9. Warm glowing lantern shoji screen with iron frame
  const shoji = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 175);
    g.addColorStop(0, '#fff7dc');
    g.addColorStop(0.58, '#ffd48a');
    g.addColorStop(1, '#d99852');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(92,58,42,0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, 230);
    ctx.quadraticCurveTo(105, 145, 200, 68);
    ctx.stroke();
    drawBlossom(ctx, 130, 122, 17, 0.2, '#fff5f8', '#f5aac2', '#d46e90', 'rgba(92,42,58,0.4)');

    ctx.strokeStyle = 'rgba(42,30,26,0.85)';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 246);
    ctx.lineWidth = 5;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo((256 / 4) * i, 0);
      ctx.lineTo((256 / 4) * i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, (256 / 4) * i);
      ctx.lineTo(256, (256 / 4) * i);
      ctx.stroke();
    }
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 10. Crisp hand-drawn cherry blossom cluster (high clarity, pink petals + dark twig ink)
  const sakuraCluster = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    const rng = mulberry32(505);
    ctx.fillStyle = '#d486a5';
    ctx.fillRect(0, 0, 512, 512);
    // Darker inner branch strokes for crisp photographic depth
    ctx.strokeStyle = 'rgba(66,38,44,0.34)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.moveTo(rng() * 512, rng() * 512);
      ctx.lineTo(rng() * 512, rng() * 512);
      ctx.stroke();
    }
    for (let i = 0; i < 44; i++) {
      drawBlossom(
        ctx,
        rng() * 512,
        rng() * 512,
        22 + rng() * 26,
        rng() * Math.PI * 2,
        '#fff5f8',
        rng() > 0.35 ? '#f9adc9' : '#ffc9de',
        '#d96b96',
        'rgba(104,42,68,0.42)',
      );
    }
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 11. Crisp cascading wisteria curtains
  const wisteria = (() => {
    const [c, ctx] = makeCanvas(256, 512);
    const rng = mulberry32(606);
    ctx.clearRect(0, 0, 256, 512);
    const strands = 9;
    for (let s = 0; s < strands; s++) {
      const cx = (s + 0.5) * (256 / strands);
      const len = 320 + rng() * 175;
      ctx.strokeStyle = 'rgba(72,58,108,0.65)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.quadraticCurveTo(cx + (rng() - 0.5) * 16, len * 0.5, cx + (rng() - 0.5) * 12, len);
      ctx.stroke();
      const drops = Math.floor(len / 15);
      for (let d = 0; d < drops; d++) {
        const y = d * 15 + rng() * 7;
        const t = d / drops;
        const rx = (11 - t * 6) * (0.88 + rng() * 0.3);
        const ry = rx * 1.18;
        ctx.fillStyle = t < 0.32 ? '#7f67bd' : t < 0.68 ? '#b395ed' : '#e0c6fc';
        ctx.beginPath();
        ctx.ellipse(cx + (rng() - 0.5) * 14, y, rx, ry, (rng() - 0.5) * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(58,40,92,0.34)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 12. Crisp veined lily pad
  const lilyPad = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    ctx.clearRect(0, 0, 256, 256);
    ctx.save();
    ctx.translate(128, 128);
    const rg = ctx.createRadialGradient(-16, -16, 12, 0, 0, 118);
    rg.addColorStop(0, '#629c76');
    rg.addColorStop(0.7, '#3c7354');
    rg.addColorStop(1, '#2a523c');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 114, 0.24, Math.PI * 2 - 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,44,30,0.68)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(176,228,190,0.46)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const ang = 0.5 + (i / 11) * (Math.PI * 2 - 1.0);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * 98, Math.sin(ang) * 98);
      ctx.stroke();
    }
    ctx.restore();
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 13. Crisp painted lotus petal
  const lotusPetal = (() => {
    const [c, ctx] = makeCanvas(128, 256);
    const g = ctx.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0, '#fff2f7');
    g.addColorStop(0.55, '#f8a8c9');
    g.addColorStop(1, '#d6608f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);
    ctx.strokeStyle = 'rgba(128,44,78,0.34)';
    ctx.lineWidth = 2.4;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(64, 256);
      ctx.quadraticCurveTo(64 + i * 20, 128, 64 + i * 10, 8);
      ctx.stroke();
    }
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 14. Petal carpet
  const petalCarpet = (() => {
    const [c, ctx] = makeCanvas(512, 512);
    const rng = mulberry32(707);
    ctx.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 240; i++) {
      const a = rng() * Math.PI * 2;
      const dist = Math.pow(rng(), 0.7) * 235;
      const x = 256 + Math.cos(a) * dist;
      const y = 256 + Math.sin(a) * dist;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * Math.PI * 2);
      ctx.fillStyle = ['#f9bed5', '#f295ba', '#ffe0ec', '#e8a6c8'][Math.floor(rng() * 4)];
      ctx.globalAlpha = 0.78 * (1 - dist / 260);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5 + rng() * 6, 3 + rng() * 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 15. High-contrast calico koi patterns (matching Image 1!)
  const koiSpecs: { base: string; spots: [number, number, number, string][] }[] = [
    {
      base: '#f7f5f0',
      spots: [
        [205, 64, 28, '#e34224'],
        [135, 48, 30, '#e34224'],
        [82, 74, 24, '#e34224'],
        [110, 62, 14, '#242222'],
      ],
    },
    {
      base: '#f5b848',
      spots: [
        [182, 64, 34, '#e86824'],
        [112, 58, 28, '#fff6e0'],
        [70, 68, 22, '#282424'],
      ],
    },
    {
      base: '#fff8f2',
      spots: [
        [195, 58, 26, '#e85232'],
        [142, 76, 26, '#262426'],
        [98, 52, 24, '#e85232'],
        [62, 68, 18, '#f09446'],
      ],
    },
  ];
  const koi = koiSpecs.map((spec) => {
    const [c, ctx] = makeCanvas(256, 128);
    ctx.fillStyle = spec.base;
    ctx.fillRect(0, 0, 256, 128);
    for (const [x, y, r, col] of spec.spots) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.15, r * 0.85, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#1b181b';
    ctx.beginPath();
    ctx.arc(218, 42, 6, 0, Math.PI * 2);
    ctx.arc(218, 86, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(220, 40, 2, 0, Math.PI * 2);
    ctx.arc(220, 84, 2, 0, Math.PI * 2);
    ctx.fill();
    return track(finishTex(c, maxAnisotropy, true));
  });

  // 16. Soft glow sprite
  const glowSprite = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    const rg = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    rg.addColorStop(0, 'rgba(255,250,236,1)');
    rg.addColorStop(0.28, 'rgba(255,222,174,0.68)');
    rg.addColorStop(0.6, 'rgba(255,186,158,0.18)');
    rg.addColorStop(1, 'rgba(255,186,158,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 128, 128);
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 17. Star sparkle sprite
  const starSprite = (() => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.clearRect(0, 0, 128, 128);
    const rg = ctx.createRadialGradient(64, 64, 2, 64, 64, 44);
    rg.addColorStop(0, 'rgba(255,255,255,1)');
    rg.addColorStop(0.4, 'rgba(255,232,196,0.48)');
    rg.addColorStop(1, 'rgba(255,232,196,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.moveTo(64, 16);
    ctx.quadraticCurveTo(68, 60, 112, 64);
    ctx.quadraticCurveTo(68, 68, 64, 112);
    ctx.quadraticCurveTo(60, 68, 16, 64);
    ctx.quadraticCurveTo(60, 60, 64, 16);
    ctx.closePath();
    ctx.fill();
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 18. Crisp sakura petal sprite
  const petalSprite = (() => {
    const [c, ctx] = makeCanvas(64, 64);
    ctx.clearRect(0, 0, 64, 64);
    const g = ctx.createRadialGradient(32, 30, 3, 32, 32, 26);
    g.addColorStop(0, '#fff5f8');
    g.addColorStop(0.6, '#f8a8c6');
    g.addColorStop(1, '#d96e99');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(32, 54);
    ctx.bezierCurveTo(10, 42, 8, 16, 26, 10);
    ctx.lineTo(32, 18);
    ctx.lineTo(38, 10);
    ctx.bezierCurveTo(56, 16, 54, 42, 32, 54);
    ctx.closePath();
    ctx.fill();
    return track(finishTex(c, maxAnisotropy, true));
  })();

  // 19. Storybook moon
  const moon = (() => {
    const [c, ctx] = makeCanvas(256, 256);
    const rg = ctx.createRadialGradient(110, 100, 16, 128, 128, 128);
    rg.addColorStop(0, '#fffaf0');
    rg.addColorStop(0.7, '#f7e4c8');
    rg.addColorStop(1, '#dfb8ca');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 256, 256);
    const rng = mulberry32(909);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = 'rgba(178,148,162,0.22)';
      ctx.beginPath();
      ctx.ellipse(45 + rng() * 166, 45 + rng() * 166, 10 + rng() * 28, 8 + rng() * 18, rng(), 0, Math.PI * 2);
      ctx.fill();
    }
    return track(finishTex(c, maxAnisotropy, true));
  })();

  const rampBytes = new Uint8Array([140, 188, 224, 255]);
  const toonRamp = new THREE.DataTexture(rampBytes, 4, 1, THREE.RedFormat);
  toonRamp.minFilter = THREE.LinearFilter;
  toonRamp.magFilter = THREE.LinearFilter;
  toonRamp.needsUpdate = true;
  track(toonRamp);

  return {
    grass,
    stone,
    plaster,
    darkWood,
    vermilionWood,
    bark,
    wood,
    roofTile,
    shoji,
    sakuraCluster,
    wisteria,
    lilyPad,
    lotusPetal,
    petalCarpet,
    koi,
    glowSprite,
    starSprite,
    petalSprite,
    moon,
    toonRamp,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
