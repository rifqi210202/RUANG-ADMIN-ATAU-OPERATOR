import * as THREE from 'three';
import { ROOM_DIMS, WORKSTATIONS, FRONT_DOORWAY } from './roomSpec';

function createDimensionBadgeSprite(text: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 72;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.beginPath();
  ctx.roundRect(12, 10, 232, 52, 10);
  ctx.fill();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 37);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.68, 0.19, 1);
  sprite.renderOrder = 20;
  return sprite;
}

function addMeasureLine(
  group: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  label: string,
  lineMat: THREE.LineBasicMaterial,
  tickDir: THREE.Vector3,
) {
  const pts = [start, end];
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(geo, lineMat);
  line.renderOrder = 15;
  group.add(line);

  // End ticks
  const tickLen = 0.08;
  for (const pt of [start, end]) {
    const tPts = [
      pt.clone().addScaledVector(tickDir, -tickLen),
      pt.clone().addScaledVector(tickDir, tickLen),
    ];
    const tGeo = new THREE.BufferGeometry().setFromPoints(tPts);
    const tick = new THREE.Line(tGeo, lineMat);
    tick.renderOrder = 15;
    group.add(tick);
  }

  const mid = start.clone().lerp(end, 0.5);
  mid.y += 0.11;
  const sprite = createDimensionBadgeSprite(label);
  sprite.position.copy(mid);
  group.add(sprite);
}

export function buildDimensionGuides(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'RealWorldDimensionGuides';

  const { interiorLength: L, interiorWidth: W, wallHeight: H, wallThickness: T } = ROOM_DIMS;
  const lineMat = new THREE.LineBasicMaterial({ color: 0x0f172a });

  // Interior Length (4.60 m) along front-right exterior offset
  addMeasureLine(
    group,
    new THREE.Vector3(0, 0.04, W + T + 0.34),
    new THREE.Vector3(L, 0.04, W + T + 0.34),
    `${L.toFixed(2)} m`,
    lineMat,
    new THREE.Vector3(0, 0, 1),
  );

  // Interior Width (2.80 m) along front-left exterior offset
  addMeasureLine(
    group,
    new THREE.Vector3(-T - 0.34, 0.04, 0),
    new THREE.Vector3(-T - 0.34, 0.04, W),
    `${W.toFixed(2)} m`,
    lineMat,
    new THREE.Vector3(1, 0, 0),
  );

  // Wall Height (2.80 m) at back-left corner
  addMeasureLine(
    group,
    new THREE.Vector3(-T - 0.25, 0, -T),
    new THREE.Vector3(-T - 0.25, H, -T),
    `${H.toFixed(2)} m`,
    lineMat,
    new THREE.Vector3(1, 0, 0),
  );

  // Desk 1 width & height reference
  const ws = WORKSTATIONS[0];
  addMeasureLine(
    group,
    new THREE.Vector3(ws.centerX - ws.deskWidth / 2, ws.deskHeight + 0.03, 0.78),
    new THREE.Vector3(ws.centerX + ws.deskWidth / 2, ws.deskHeight + 0.03, 0.78),
    `${ws.deskWidth.toFixed(2)} m`,
    lineMat,
    new THREE.Vector3(0, 0, 1),
  );

  // Front doorway clear opening width (0.90 m)
  addMeasureLine(
    group,
    new THREE.Vector3(FRONT_DOORWAY.minX, 0.04, W + T + 0.12),
    new THREE.Vector3(FRONT_DOORWAY.maxX, 0.04, W + T + 0.12),
    `${FRONT_DOORWAY.width.toFixed(2)} m`,
    lineMat,
    new THREE.Vector3(0, 0, 1),
  );

  return group;
}
