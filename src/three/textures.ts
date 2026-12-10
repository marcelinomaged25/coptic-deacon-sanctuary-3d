import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function drawCopticCross(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  outlineColor?: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  if (outlineColor) {
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = Math.max(1.5, size * 0.05);
  }

  const armW = size * 0.22;
  const half = size * 0.5;
  const flare = size * 0.14;

  // Draw 4 flared arms
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(-armW * 0.5, 0);
    ctx.lineTo(-armW * 0.5 - flare * 0.45, -half + flare);
    ctx.lineTo(-armW * 0.5 - flare, -half);
    ctx.lineTo(0, -half - flare * 0.35);
    ctx.lineTo(armW * 0.5 + flare, -half);
    ctx.lineTo(armW * 0.5 + flare * 0.45, -half + flare);
    ctx.lineTo(armW * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    if (outlineColor) ctx.stroke();

    // Small trefoil/dot tips
    const dotR = size * 0.048;
    ctx.beginPath();
    ctx.arc(-armW * 0.5 - flare * 0.8, -half - dotR * 0.4, dotR, 0, Math.PI * 2);
    ctx.arc(0, -half - flare * 0.45 - dotR * 0.5, dotR * 1.1, 0, Math.PI * 2);
    ctx.arc(armW * 0.5 + flare * 0.8, -half - dotR * 0.4, dotR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Center jewel
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = outlineColor || '#fff5d6';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.065, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  ctx.restore();
}

/**
 * Warm cream & gold Coptic marble floor tile texture
 */
export function createMarbleFloorTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  // Warm ivory marble base
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#f4ebd8');
  grad.addColorStop(0.5, '#ede0c6');
  grad.addColorStop(1, '#f6efe0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle marble veins
  ctx.save();
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    const startX = (i * 73) % 512;
    const startY = (i * 41) % 512;
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(
      startX + 60,
      startY + 35,
      startX + 120,
      startY - 25,
      startX + 190,
      startY + 45
    );
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(184, 154, 106, 0.14)' : 'rgba(255, 250, 240, 0.28)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.stroke();
  }
  ctx.restore();

  // 2x2 tile grid grout lines
  ctx.strokeStyle = 'rgba(155, 130, 92, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 253, 253);
  ctx.strokeRect(257.5, 1.5, 253, 253);
  ctx.strokeRect(1.5, 257.5, 253, 253);
  ctx.strokeRect(257.5, 257.5, 253, 253);

  // Gold diamond inlays at tile intersections
  const corners = [
    [0, 0],
    [256, 0],
    [512, 0],
    [0, 256],
    [256, 256],
    [512, 256],
    [0, 512],
    [256, 512],
    [512, 512],
  ];
  ctx.fillStyle = '#c89e4c';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Ornate red-and-gold woven Coptic sanctuary carpet texture
 */
export function createSanctuaryCarpetTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  // Deep crimson base
  ctx.fillStyle = '#7e1420';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven fabric grain
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,220,160,0.035)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 6) {
    ctx.fillStyle = 'rgba(0,0,0,0.03)';
    ctx.fillRect(x, 0, 2, 512);
  }

  // Outer gold border
  ctx.strokeStyle = '#d9ab4c';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, 476, 476);

  // Inner dark burgundy band
  ctx.strokeStyle = '#4e0a12';
  ctx.lineWidth = 24;
  ctx.strokeRect(42, 42, 428, 428);

  // Inner fine gold frame
  ctx.strokeStyle = '#e7c16a';
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 58, 396, 396);
  ctx.strokeRect(30, 30, 452, 452);

  // Small Coptic crosses along the dark border band
  for (let i = 0; i < 6; i++) {
    const pos = 80 + i * 70;
    drawCopticCross(ctx, pos, 42, 16, '#e7c16a');
    drawCopticCross(ctx, pos, 470, 16, '#e7c16a');
    drawCopticCross(ctx, 42, pos, 16, '#e7c16a');
    drawCopticCross(ctx, 470, pos, 16, '#e7c16a');
  }

  // Subtle geometric medallion pattern in center
  ctx.save();
  ctx.translate(256, 256);
  ctx.strokeStyle = 'rgba(231, 193, 106, 0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 140, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 115, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * White-and-gold embroidered altar veil texture with large ornate golden Coptic cross
 */
export function createAltarVeilTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  // Crisp liturgical white with warm sheen
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#fcfaf4');
  grad.addColorStop(0.75, '#f6f0e2');
  grad.addColorStop(1, '#ebe2ce');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical silk folds
  for (let x = 0; x < 512; x += 32) {
    const fold = ctx.createLinearGradient(x, 0, x + 32, 0);
    fold.addColorStop(0, 'rgba(180,160,120,0.0)');
    fold.addColorStop(0.5, 'rgba(180,160,120,0.08)');
    fold.addColorStop(1, 'rgba(180,160,120,0.0)');
    ctx.fillStyle = fold;
    ctx.fillRect(x, 0, 32, 512);
  }

  // Top & bottom ornate crimson-and-gold embroidery bands
  ctx.fillStyle = '#9b1c26';
  ctx.fillRect(0, 26, 512, 16);
  ctx.fillRect(0, 444, 512, 22);

  ctx.fillStyle = '#d4a33b';
  ctx.fillRect(0, 20, 512, 6);
  ctx.fillRect(0, 42, 512, 6);
  ctx.fillRect(0, 438, 512, 6);
  ctx.fillRect(0, 466, 512, 6);

  // Gold fringe at very bottom
  for (let x = 0; x < 512; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? '#d4a33b' : '#b88928';
    ctx.fillRect(x, 474, 5, 38);
  }

  // Ornamental gold square frame around center cross
  ctx.strokeStyle = '#cfa03c';
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 76, 400, 336);
  ctx.strokeStyle = 'rgba(155, 28, 38, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 86, 380, 316);

  // Large central golden Coptic cross
  drawCopticCross(ctx, 256, 244, 210, '#d8a638', '#8f5d10');

  // Four small corner crosses
  drawCopticCross(ctx, 102, 122, 30, '#c8962e');
  drawCopticCross(ctx, 410, 122, 30, '#c8962e');
  drawCopticCross(ctx, 102, 366, 30, '#c8962e');
  drawCopticCross(ctx, 410, 366, 30, '#c8962e');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Eastern Apse (حضن الأب) golden Pantocrator / radiant Christogram dome icon texture
 */
export function createApseIconTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 512);

  // Deep starry sapphire sky background
  const bg = ctx.createRadialGradient(512, 230, 30, 512, 256, 520);
  bg.addColorStop(0, '#304982');
  bg.addColorStop(0.45, '#192a54');
  bg.addColorStop(1, '#0e1730');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Golden stars scattered across the heavenly dome
  ctx.fillStyle = '#fde69a';
  for (let i = 0; i < 85; i++) {
    const sx = ((i * 137.5) % 980) + 22;
    const sy = ((i * 89.3) % 420) + 24;
    const r = (i % 3) + 1.1;
    ctx.globalAlpha = 0.45 + (i % 5) * 0.1;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Radiant golden mandorla / aura in center (حضن الأب)
  const aura = ctx.createRadialGradient(512, 240, 20, 512, 240, 230);
  aura.addColorStop(0, 'rgba(255, 232, 150, 0.96)');
  aura.addColorStop(0.45, 'rgba(232, 178, 60, 0.72)');
  aura.addColorStop(0.75, 'rgba(196, 134, 30, 0.25)');
  aura.addColorStop(1, 'rgba(196, 134, 30, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(512, 240, 230, 0, Math.PI * 2);
  ctx.fill();

  // Golden sunbeams radiating from center
  ctx.save();
  ctx.translate(512, 240);
  for (let i = 0; i < 24; i++) {
    ctx.rotate((Math.PI * 2) / 24);
    ctx.fillStyle = 'rgba(255, 224, 128, 0.16)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -210);
    ctx.lineTo(10, -210);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Ornate concentric golden halo rings
  ctx.strokeStyle = '#f5cb5c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(512, 240, 148, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#9c1c26';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(512, 240, 136, 0, Math.PI * 2);
  ctx.stroke();

  // Stylized Pantocrator silhouette / radiant Coptic cross emblem
  drawCopticCross(ctx, 512, 240, 205, '#ffe07d', '#8c5308');

  // Flanking golden cherubim/seraphim stylized wings
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(512 + dir * 240, 245);
    ctx.scale(dir, 1);
    ctx.strokeStyle = 'rgba(245, 203, 92, 0.65)';
    ctx.lineWidth = 4;
    for (let w = 0; w < 3; w++) {
      ctx.beginPath();
      ctx.ellipse(0, -15 + w * 18, 52 - w * 8, 16, -0.35 + w * 0.25, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#f5cb5c';
    ctx.beginPath();
    ctx.arc(-28, -5, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Christogram IC XC NIKA
  ctx.fillStyle = '#fff0b8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('IC', 330, 135);
  ctx.fillText('XC', 694, 135);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('NI  KA', 512, 430);

  // Ornate top & bottom gold borders
  ctx.fillStyle = '#d4a33b';
  ctx.fillRect(0, 0, 1024, 14);
  ctx.fillRect(0, 496, 1024, 16);
  ctx.fillStyle = '#8b1923';
  ctx.fillRect(0, 14, 1024, 10);
  ctx.fillRect(0, 486, 1024, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Iconostasis icon panel textures (rich gold-leaf Coptic icon motifs)
 */
export function createIconPanelTexture(
  variant: 'christ' | 'virgin' | 'archangel' | 'saint'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 384);

  // Gold leaf background
  const goldBg = ctx.createLinearGradient(0, 0, 256, 384);
  goldBg.addColorStop(0, '#e5b94c');
  goldBg.addColorStop(0.5, '#c89328');
  goldBg.addColorStop(1, '#a97318');
  ctx.fillStyle = goldBg;
  ctx.fillRect(0, 0, 256, 384);

  // Dark carved frame border
  ctx.strokeStyle = '#3d1f0d';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 238, 366);
  ctx.strokeStyle = '#f5d27a';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 216, 344);

  // Arched inner niche
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(32, 352);
  ctx.lineTo(32, 130);
  ctx.arc(128, 130, 96, Math.PI, 0, false);
  ctx.lineTo(224, 352);
  ctx.closePath();
  const nicheBg = ctx.createLinearGradient(0, 40, 0, 352);
  if (variant === 'christ') {
    nicheBg.addColorStop(0, '#2a3d72');
    nicheBg.addColorStop(1, '#182244');
  } else if (variant === 'virgin') {
    nicheBg.addColorStop(0, '#1e4268');
    nicheBg.addColorStop(1, '#122842');
  } else if (variant === 'archangel') {
    nicheBg.addColorStop(0, '#6e1b26');
    nicheBg.addColorStop(1, '#3b0c13');
  } else {
    nicheBg.addColorStop(0, '#234a3a');
    nicheBg.addColorStop(1, '#122b21');
  }
  ctx.fillStyle = nicheBg;
  ctx.fill();
  ctx.strokeStyle = '#f3cc6d';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Golden Halo
  ctx.fillStyle = '#f5cb5c';
  ctx.beginPath();
  ctx.arc(128, 136, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9c1c26';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Stylized robe & silhouette (iconographic, respectful, clear from distance)
  const robeColor =
    variant === 'christ'
      ? '#9b1c26'
      : variant === 'virgin'
      ? '#1d3c78'
      : variant === 'archangel'
      ? '#d4a33b'
      : '#7e252e';

  // Wings for Archangel
  if (variant === 'archangel') {
    ctx.fillStyle = 'rgba(245, 210, 120, 0.85)';
    ctx.beginPath();
    ctx.ellipse(66, 220, 26, 72, 0.25, 0, Math.PI * 2);
    ctx.ellipse(190, 220, 26, 72, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shoulders & Mantle
  ctx.fillStyle = robeColor;
  ctx.beginPath();
  ctx.moveTo(56, 350);
  ctx.quadraticCurveTo(64, 195, 128, 185);
  ctx.quadraticCurveTo(192, 195, 200, 350);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f0c65c';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Face oval
  ctx.fillStyle = '#e5b88a';
  ctx.beginPath();
  ctx.ellipse(128, 140, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden cross in halo for Christ, or emblem on chest
  if (variant === 'christ') {
    drawCopticCross(ctx, 128, 255, 68, '#f5d27a', '#5a1018');
  } else if (variant === 'virgin') {
    // Gold stars on veil
    ctx.fillStyle = '#ffe58f';
    ctx.beginPath();
    ctx.arc(128, 108, 5, 0, Math.PI * 2);
    ctx.arc(88, 210, 5, 0, Math.PI * 2);
    ctx.arc(168, 210, 5, 0, Math.PI * 2);
    ctx.fill();
    drawCopticCross(ctx, 128, 265, 48, '#f5d27a');
  } else {
    drawCopticCross(ctx, 128, 262, 54, '#fff1b8', '#7d5208');
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Rich carved dark mahogany/walnut wood texture for Iconostasis & Lectern
 */
export function createWoodTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);

  ctx.fillStyle = '#4a2614';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 64; i++) {
    const y = i * 4;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 12, 4, 0.22)' : 'rgba(115, 65, 32, 0.14)';
    ctx.fillRect(0, y, 256, 3);
  }

  // Carved Coptic geometric diamond inlays
  ctx.strokeStyle = 'rgba(214, 168, 76, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 232, 232);
  ctx.strokeRect(24, 24, 208, 208);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Soft radial puff texture for rising incense smoke
 */
export function createSmokeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(255, 250, 238, 0.72)');
  grad.addColorStop(0.45, 'rgba(235, 228, 215, 0.35)');
  grad.addColorStop(1, 'rgba(220, 215, 205, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp Arabic + optional subtitle floating Sprite label for Compass & Landmarks
 */
export function createLabelSprite(
  arabicText: string,
  subtitleText?: string,
  accentColor = '#f5cb5c',
  scale = 1.65
): THREE.Sprite {
  const width = 512;
  const height = subtitleText ? 148 : 108;
  const [canvas, ctx] = makeCanvas(width, height);

  ctx.clearRect(0, 0, width, height);

  // Rounded pill background
  const pad = 10;
  const r = 28;
  const w = width - pad * 2;
  const h = height - pad * 2;

  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(pad + w - r, pad);
  ctx.quadraticCurveTo(pad + w, pad, pad + w, pad + r);
  ctx.lineTo(pad + w, pad + h - r);
  ctx.quadraticCurveTo(pad + w, pad + h, pad + w - r, pad + h);
  ctx.lineTo(pad + r, pad + h);
  ctx.quadraticCurveTo(pad, pad + h, pad, pad + h - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();

  ctx.fillStyle = 'rgba(18, 15, 28, 0.86)';
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Arabic primary label
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff9eb';
  ctx.font = 'bold 38px "Cairo", "Tajawal", "Segoe UI", Tahoma, sans-serif';
  ctx.fillText(arabicText, width / 2, subtitleText ? height * 0.38 : height * 0.52);

  if (subtitleText) {
    ctx.direction = 'ltr';
    ctx.fillStyle = accentColor;
    ctx.font = '600 22px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(subtitleText, width / 2, height * 0.75);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(mat);
  const aspect = width / height;
  sprite.scale.set(scale * aspect * 0.42, scale * 0.42, 1);
  sprite.renderOrder = 20;
  return sprite;
}
