import * as THREE from 'three';

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface ProceduralTextureBundle {
  floorColor: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  feltColor: THREE.CanvasTexture;
  feltBump: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  monitorLeft: THREE.CanvasTexture;
  monitorRight: THREE.CanvasTexture;
  keyboardColor: THREE.CanvasTexture;
  chairMeshColor: THREE.CanvasTexture;
  chairMeshBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeFloorTextures(maxAnisotropy: number, repeatX: number, repeatY: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const rand = seededRand(4207);

  // 2x2 porcelain tiles per tileable texture sheet for subtle tile-to-tile tone variation
  const tilesPerAxis = 2;
  const tilePx = size / tilesPerAxis;
  const groutPx = 4;

  // Fill grout background
  cCtx.fillStyle = '#928e85';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#303030';
  bCtx.fillRect(0, 0, size, size);

  const baseTones = [
    [203, 198, 189],
    [199, 194, 185],
    [206, 201, 192],
    [201, 196, 187],
  ];

  for (let ty = 0; ty < tilesPerAxis; ty++) {
    for (let tx = 0; tx < tilesPerAxis; tx++) {
      const x0 = tx * tilePx + groutPx * 0.5;
      const y0 = ty * tilePx + groutPx * 0.5;
      const w = tilePx - groutPx;
      const h = tilePx - groutPx;
      const [br, bg, bb] = baseTones[ty * tilesPerAxis + tx];

      // Subtle diagonal porcelain sheen gradient
      const grad = cCtx.createLinearGradient(x0, y0, x0 + w, y0 + h);
      grad.addColorStop(0, `rgb(${br + 3}, ${bg + 3}, ${bb + 2})`);
      grad.addColorStop(0.5, `rgb(${br}, ${bg}, ${bb})`);
      grad.addColorStop(1, `rgb(${br - 4}, ${bg - 4}, ${bb - 4})`);
      cCtx.fillStyle = grad;
      cCtx.fillRect(x0, y0, w, h);

      // Soft cloudy mineral veins
      for (let i = 0; i < 24; i++) {
        const cx = x0 + rand() * w;
        const cy = y0 + rand() * h;
        const rad = 18 + rand() * 44;
        const delta = rand() > 0.5 ? 7 : -7;
        const rg = cCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        rg.addColorStop(0, `rgba(${br + delta}, ${bg + delta}, ${bb + delta}, 0.14)`);
        rg.addColorStop(1, `rgba(${br + delta}, ${bg + delta}, ${bb + delta}, 0)`);
        cCtx.fillStyle = rg;
        cCtx.fillRect(x0, y0, w, h);
      }

      // Fine mineral speckle
      for (let i = 0; i < 260; i++) {
        const sx = x0 + rand() * w;
        const sy = y0 + rand() * h;
        const shade = rand() > 0.5 ? 235 : 185;
        cCtx.fillStyle = `rgba(${shade}, ${shade - 3}, ${shade - 6}, 0.12)`;
        cCtx.fillRect(sx, sy, 1.5, 1.5);
      }

      // Raised flat ceramic face in bump map
      bCtx.fillStyle = '#dcdcdc';
      bCtx.fillRect(x0 + 1, y0 + 1, w - 2, h - 2);
      bCtx.strokeStyle = '#9a9a9a';
      bCtx.lineWidth = 2;
      bCtx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
    }
  }

  const floorColor = new THREE.CanvasTexture(colorCanvas);
  floorColor.colorSpace = THREE.SRGBColorSpace;
  floorColor.wrapS = THREE.RepeatWrapping;
  floorColor.wrapT = THREE.RepeatWrapping;
  floorColor.repeat.set(repeatX / tilesPerAxis, repeatY / tilesPerAxis);
  floorColor.anisotropy = maxAnisotropy;

  const floorBump = new THREE.CanvasTexture(bumpCanvas);
  floorBump.colorSpace = THREE.NoColorSpace;
  floorBump.wrapS = THREE.RepeatWrapping;
  floorBump.wrapT = THREE.RepeatWrapping;
  floorBump.repeat.set(repeatX / tilesPerAxis, repeatY / tilesPerAxis);
  floorBump.anisotropy = maxAnisotropy;

  return { floorColor, floorBump };
}

function makeAcousticFeltTextures(maxAnisotropy: number) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const rand = seededRand(8813);

  cCtx.fillStyle = '#bfb9ae';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Subtle acoustic woven felt fiber texture
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const n = (rand() - 0.5) * 18;
      const weave = ((x + y) % 4 === 0 ? 5 : -4) + n;
      const v = Math.max(0, Math.min(255, Math.round(191 + weave)));
      cCtx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 10})`;
      cCtx.fillRect(x, y, 2, 2);

      const bv = Math.max(0, Math.min(255, Math.round(128 + weave * 2.2)));
      bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  // Fine organic felt heather streaks
  cCtx.lineWidth = 1;
  for (let i = 0; i < 320; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 4 + rand() * 10;
    const ang = rand() * Math.PI * 2;
    const tone = rand() > 0.5 ? 'rgba(235,232,226,0.22)' : 'rgba(175,171,163,0.22)';
    cCtx.strokeStyle = tone;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    cCtx.stroke();
  }

  const feltColor = new THREE.CanvasTexture(colorCanvas);
  feltColor.colorSpace = THREE.SRGBColorSpace;
  feltColor.wrapS = THREE.RepeatWrapping;
  feltColor.wrapT = THREE.RepeatWrapping;
  feltColor.repeat.set(2, 2);
  feltColor.anisotropy = maxAnisotropy;

  const feltBump = new THREE.CanvasTexture(bumpCanvas);
  feltBump.colorSpace = THREE.NoColorSpace;
  feltBump.wrapS = THREE.RepeatWrapping;
  feltBump.wrapT = THREE.RepeatWrapping;
  feltBump.repeat.set(2, 2);
  feltBump.anisotropy = maxAnisotropy;

  return { feltColor, feltBump };
}

function makeWallBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(1291);

  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.round(124 + rand() * 12);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawDonut(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  lw: number,
  segments: Array<{ pct: number; color: string }>,
  centerText: string,
) {
  ctx.lineWidth = lw;
  ctx.strokeStyle = '#1e2c3e';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  let start = -Math.PI / 2;
  for (const seg of segments) {
    const sweep = seg.pct * Math.PI * 2;
    ctx.strokeStyle = seg.color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, start + sweep - 0.04);
    ctx.stroke();
    start += sweep;
  }

  ctx.fillStyle = '#dce8f5';
  ctx.font = '600 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(centerText, cx, cy);
}

function makeMonitorDashboardTexture(
  variant: 'left' | 'right',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 576;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Dark slate-navy background matching reference monitor dashboards
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#131d29');
  bgGrad.addColorStop(1, '#192535');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Left sidebar
  ctx.fillStyle = '#0f1722';
  ctx.fillRect(0, 0, 136, h);
  ctx.fillStyle = '#243447';
  ctx.fillRect(136, 0, 1, h);

  // Sidebar brand accent & nav rows
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(28, 30, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(46, 25, 64, 10);

  for (let i = 0; i < 8; i++) {
    const ny = 76 + i * 38;
    if (i === (variant === 'left' ? 1 : 2)) {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.16)';
      drawRoundedRect(ctx, 12, ny - 8, 112, 28, 5);
      ctx.fill();
      ctx.fillStyle = '#2dd4bf';
    } else {
      ctx.fillStyle = '#475569';
    }
    ctx.fillRect(22, ny + 2, 12, 8);
    ctx.fillStyle = i === (variant === 'left' ? 1 : 2) ? '#e2e8f0' : '#64748b';
    ctx.fillRect(42, ny + 2, 54 + ((i * 13) % 24), 8);
  }

  // Top header bar
  ctx.fillStyle = '#14202e';
  ctx.fillRect(137, 0, w - 137, 52);
  ctx.fillStyle = '#243447';
  ctx.fillRect(137, 52, w - 137, 1);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    variant === 'left' ? 'OPERATIONS TELEMETRY OVERVIEW' : 'NETWORK & SYSTEM ANALYTICS',
    162,
    31,
  );

  // Header status pills/bars
  ctx.fillStyle = '#1e2f42';
  drawRoundedRect(ctx, w - 210, 14, 86, 24, 5);
  ctx.fill();
  drawRoundedRect(ctx, w - 110, 14, 86, 24, 5);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(w - 196, 23, 56, 6);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(w - 96, 23, 56, 6);

  const pad = 20;
  const mainX = 137 + pad;
  const mainW = w - mainX - pad;

  if (variant === 'left') {
    // Top wide line/area chart card (matching left monitor in reference)
    const card1Y = 72;
    const card1H = 264;
    ctx.fillStyle = '#192738';
    drawRoundedRect(ctx, mainX, card1Y, mainW, card1H, 10);
    ctx.fill();
    ctx.strokeStyle = '#273a50';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 5; g++) {
      const gy = card1Y + 46 + g * 46;
      ctx.beginPath();
      ctx.moveTo(mainX + 24, gy);
      ctx.lineTo(mainX + mainW - 24, gy);
      ctx.stroke();
    }

    // Area curve 1 (cyan-teal)
    const pts1 = [0.72, 0.56, 0.62, 0.36, 0.44, 0.28, 0.38, 0.22, 0.34, 0.26, 0.18, 0.29];
    const pts2 = [0.84, 0.74, 0.68, 0.6, 0.54, 0.58, 0.48, 0.44, 0.52, 0.42, 0.38, 0.45];
    const stepX = (mainW - 56) / (pts1.length - 1);

    const drawWave = (pts: number[], stroke: string, fillTop: string) => {
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const px = mainX + 28 + idx * stepX;
        const py = card1Y + 34 + p * (card1H - 64);
        if (idx === 0) ctx.moveTo(px, py);
        else {
          const prevX = mainX + 28 + (idx - 1) * stepX;
          const prevY = card1Y + 34 + pts[idx - 1] * (card1H - 64);
          const midX = (prevX + px) / 2;
          ctx.bezierCurveTo(midX, prevY, midX, py, px, py);
        }
      });
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.lineTo(mainX + mainW - 28, card1Y + card1H - 22);
      ctx.lineTo(mainX + 28, card1Y + card1H - 22);
      ctx.closePath();
      const gFill = ctx.createLinearGradient(0, card1Y + 40, 0, card1Y + card1H - 20);
      gFill.addColorStop(0, fillTop);
      gFill.addColorStop(1, 'rgba(20, 32, 46, 0)');
      ctx.fillStyle = gFill;
      ctx.fill();
    };

    drawWave(pts2, '#38bdf8', 'rgba(56, 189, 248, 0.18)');
    drawWave(pts1, '#2dd4bf', 'rgba(45, 212, 191, 0.24)');

    // Bottom row: Left card (2 donut charts) + Right card (bar chart)
    const row2Y = card1Y + card1H + 18;
    const row2H = h - row2Y - pad;
    const leftW = Math.floor(mainW * 0.52);
    const rightX = mainX + leftW + 18;
    const rightW = mainW - leftW - 18;

    ctx.fillStyle = '#192738';
    drawRoundedRect(ctx, mainX, row2Y, leftW, row2H, 10);
    ctx.fill();
    ctx.strokeStyle = '#273a50';
    ctx.stroke();

    drawDonut(
      ctx,
      mainX + leftW * 0.28,
      row2Y + row2H * 0.54,
      54,
      14,
      [
        { pct: 0.45, color: '#2dd4bf' },
        { pct: 0.3, color: '#f59e0b' },
        { pct: 0.25, color: '#38bdf8' },
      ],
      '84%',
    );
    drawDonut(
      ctx,
      mainX + leftW * 0.72,
      row2Y + row2H * 0.54,
      54,
      14,
      [
        { pct: 0.62, color: '#38bdf8' },
        { pct: 0.23, color: '#34d399' },
        { pct: 0.15, color: '#818cf8' },
      ],
      '96%',
    );

    // Bottom right bar chart
    ctx.fillStyle = '#192738';
    drawRoundedRect(ctx, rightX, row2Y, rightW, row2H, 10);
    ctx.fill();
    ctx.strokeStyle = '#273a50';
    ctx.stroke();

    const bars = [0.42, 0.68, 0.54, 0.85, 0.62, 0.92, 0.74, 0.58, 0.81, 0.66];
    const barGap = 10;
    const barW = (rightW - 48 - barGap * (bars.length - 1)) / bars.length;
    bars.forEach((v, idx) => {
      const bx = rightX + 24 + idx * (barW + barGap);
      const bh = v * (row2H - 58);
      const by = row2Y + row2H - 24 - bh;
      const bGrad = ctx.createLinearGradient(0, by, 0, by + bh);
      bGrad.addColorStop(0, idx % 2 === 0 ? '#2dd4bf' : '#38bdf8');
      bGrad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = bGrad;
      drawRoundedRect(ctx, bx, by, barW, bh, 4);
      ctx.fill();
    });
  } else {
    // Right monitor variant (matching middle/right monitor in reference):
    // Left top wave chart + Right top large colorful donut + Bottom bar/telemetry panels
    const topY = 72;
    const topH = 264;
    const leftW = Math.floor(mainW * 0.64);
    const rightX = mainX + leftW + 18;
    const rightW = mainW - leftW - 18;

    // Top-left area chart
    ctx.fillStyle = '#192738';
    drawRoundedRect(ctx, mainX, topY, leftW, topH, 10);
    ctx.fill();
    ctx.strokeStyle = '#273a50';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let g = 0; g < 5; g++) {
      const gy = topY + 46 + g * 46;
      ctx.beginPath();
      ctx.moveTo(mainX + 22, gy);
      ctx.lineTo(mainX + leftW - 22, gy);
      ctx.stroke();
    }

    const pts = [0.76, 0.62, 0.44, 0.52, 0.34, 0.4, 0.24, 0.32, 0.18, 0.26];
    const stepX = (leftW - 52) / (pts.length - 1);
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const px = mainX + 26 + idx * stepX;
      const py = topY + 34 + p * (topH - 64);
      if (idx === 0) ctx.moveTo(px, py);
      else {
        const prevX = mainX + 26 + (idx - 1) * stepX;
        const prevY = topY + 34 + pts[idx - 1] * (topH - 64);
        const midX = (prevX + px) / 2;
        ctx.bezierCurveTo(midX, prevY, midX, py, px, py);
      }
    });
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.lineTo(mainX + leftW - 26, topY + topH - 22);
    ctx.lineTo(mainX + 26, topY + topH - 22);
    ctx.closePath();
    const gFill = ctx.createLinearGradient(0, topY + 36, 0, topY + topH - 22);
    gFill.addColorStop(0, 'rgba(45, 212, 191, 0.28)');
    gFill.addColorStop(1, 'rgba(25, 39, 56, 0)');
    ctx.fillStyle = gFill;
    ctx.fill();

    // Top-right donut ring card
    ctx.fillStyle = '#192738';
    drawRoundedRect(ctx, rightX, topY, rightW, topH, 10);
    ctx.fill();
    ctx.strokeStyle = '#273a50';
    ctx.stroke();

    drawDonut(
      ctx,
      rightX + rightW / 2,
      topY + topH / 2 + 4,
      68,
      18,
      [
        { pct: 0.38, color: '#2dd4bf' },
        { pct: 0.27, color: '#38bdf8' },
        { pct: 0.2, color: '#f59e0b' },
        { pct: 0.15, color: '#fb7185' },
      ],
      '91%',
    );

    // Bottom row
    const botY = topY + topH + 18;
    const botH = h - botY - pad;
    ctx.fillStyle = '#192738';
    drawRoundedRect(ctx, mainX, botY, leftW, botH, 10);
    ctx.fill();
    ctx.strokeStyle = '#273a50';
    ctx.stroke();

    // Horizontal metric progress bars
    const labels = ['CPU LOAD', 'MEM UTIL', 'NET I/O', 'DISK OPS'];
    const vals = [0.64, 0.78, 0.45, 0.86];
    const colors = ['#2dd4bf', '#38bdf8', '#34d399', '#f59e0b'];
    labels.forEach((lbl, idx) => {
      const ly = botY + 36 + idx * 38;
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 13px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(lbl, mainX + 24, ly);

      const trackX = mainX + 115;
      const trackW = leftW - 145;
      ctx.fillStyle = '#0f1824';
      drawRoundedRect(ctx, trackX, ly - 10, trackW, 12, 6);
      ctx.fill();
      ctx.fillStyle = colors[idx];
      drawRoundedRect(ctx, trackX, ly - 10, trackW * vals[idx], 12, 6);
      ctx.fill();
    });

    // Bottom-right vertical bar chart
    ctx.fillStyle = '#192738';
    drawRoundedRect(ctx, rightX, botY, rightW, botH, 10);
    ctx.fill();
    ctx.strokeStyle = '#273a50';
    ctx.stroke();

    const bars = [0.55, 0.82, 0.48, 0.9, 0.72, 0.64, 0.88];
    const gap = 8;
    const bw = (rightW - 40 - gap * (bars.length - 1)) / bars.length;
    bars.forEach((v, idx) => {
      const bx = rightX + 20 + idx * (bw + gap);
      const bh = v * (botH - 50);
      const by = botY + botH - 22 - bh;
      ctx.fillStyle = idx % 2 === 0 ? '#38bdf8' : '#2dd4bf';
      drawRoundedRect(ctx, bx, by, bw, bh, 3);
      ctx.fill();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeKeyboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1d2026';
  ctx.fillRect(0, 0, w, h);

  // Subtle recessed key tray
  ctx.fillStyle = '#14161b';
  ctx.fillRect(10, 12, w - 20, h - 24);

  const drawKey = (x: number, y: number, kw: number, kh: number) => {
    ctx.fillStyle = '#2c303a';
    drawRoundedRect(ctx, x, y, kw, kh, 3);
    ctx.fill();
    ctx.fillStyle = '#363b47';
    drawRoundedRect(ctx, x + 2, y + 1.5, kw - 4, kh - 4, 2);
    ctx.fill();
  };

  // Function row
  for (let i = 0; i < 13; i++) {
    drawKey(16 + i * 25, 18, 21, 18);
  }
  // Main alpha block (4 rows)
  for (let r = 0; r < 4; r++) {
    const y = 44 + r * 28;
    for (let c = 0; c < 13; c++) {
      drawKey(16 + c * 25, y, 22, 23);
    }
  }
  // Bottom row with spacebar
  drawKey(16, 156, 36, 22);
  drawKey(56, 156, 34, 22);
  drawKey(94, 156, 148, 22); // spacebar
  drawKey(246, 156, 36, 22);
  drawKey(286, 156, 52, 22);

  // Nav & arrow cluster
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      drawKey(350 + c * 20, 44 + r * 24, 17, 19);
    }
  }
  drawKey(370, 130, 17, 20);
  drawKey(350, 156, 17, 22);
  drawKey(370, 156, 17, 22);
  drawKey(390, 156, 17, 22);

  // Numpad
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 4; c++) {
      drawKey(418 + c * 20, 44 + r * 27, 17, 22);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeChairMeshTextures(maxAnisotropy: number) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Dark graphite woven Pellicle mesh pattern
  cCtx.fillStyle = '#3c4048';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 6) {
    // Horizontal tensioned ribs
    cCtx.fillStyle = '#4e535d';
    cCtx.fillRect(0, y, size, 3);
    cCtx.fillStyle = '#2c3037';
    cCtx.fillRect(0, y + 3, size, 3);

    bCtx.fillStyle = '#d4d4d4';
    bCtx.fillRect(0, y, size, 3);
    bCtx.fillStyle = '#404040';
    bCtx.fillRect(0, y + 3, size, 3);
  }
  for (let x = 0; x < size; x += 6) {
    cCtx.fillStyle = 'rgba(26, 29, 34, 0.35)';
    cCtx.fillRect(x, 0, 2, size);
    bCtx.fillStyle = 'rgba(70, 70, 70, 0.4)';
    bCtx.fillRect(x, 0, 2, size);
  }

  const chairMeshColor = new THREE.CanvasTexture(colorCanvas);
  chairMeshColor.colorSpace = THREE.SRGBColorSpace;
  chairMeshColor.wrapS = THREE.RepeatWrapping;
  chairMeshColor.wrapT = THREE.RepeatWrapping;
  chairMeshColor.repeat.set(4, 5);
  chairMeshColor.anisotropy = maxAnisotropy;

  const chairMeshBump = new THREE.CanvasTexture(bumpCanvas);
  chairMeshBump.colorSpace = THREE.NoColorSpace;
  chairMeshBump.wrapS = THREE.RepeatWrapping;
  chairMeshBump.wrapT = THREE.RepeatWrapping;
  chairMeshBump.repeat.set(4, 5);
  chairMeshBump.anisotropy = maxAnisotropy;

  return { chairMeshColor, chairMeshBump };
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(30, 41, 59, 0.28)');
  grad.addColorStop(0.55, 'rgba(30, 41, 59, 0.12)');
  grad.addColorStop(1, 'rgba(30, 41, 59, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralTextures(
  maxAnisotropy: number,
  tileRepeatX: number,
  tileRepeatY: number,
): ProceduralTextureBundle {
  const { floorColor, floorBump } = makeFloorTextures(maxAnisotropy, tileRepeatX, tileRepeatY);
  const { feltColor, feltBump } = makeAcousticFeltTextures(maxAnisotropy);
  const wallBump = makeWallBumpTexture(maxAnisotropy);
  const monitorLeft = makeMonitorDashboardTexture('left', maxAnisotropy);
  const monitorRight = makeMonitorDashboardTexture('right', maxAnisotropy);
  const keyboardColor = makeKeyboardTexture(maxAnisotropy);
  const { chairMeshColor, chairMeshBump } = makeChairMeshTextures(maxAnisotropy);
  const contactShadow = makeContactShadowTexture();

  const all = [
    floorColor,
    floorBump,
    feltColor,
    feltBump,
    wallBump,
    monitorLeft,
    monitorRight,
    keyboardColor,
    chairMeshColor,
    chairMeshBump,
    contactShadow,
  ];

  return {
    floorColor,
    floorBump,
    feltColor,
    feltBump,
    wallBump,
    monitorLeft,
    monitorRight,
    keyboardColor,
    chairMeshColor,
    chairMeshBump,
    contactShadow,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
