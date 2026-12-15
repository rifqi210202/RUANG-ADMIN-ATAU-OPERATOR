/**
 * Real-world metric specification (1 unit = 1.00 meter) for the Operator/Admin Room.
 * Coordinate system:
 *   X: 0.00m (front-left wall inner face) -> 4.60m (back-right wall inner face)
 *   Z: 0.00m (back-left wall inner face)  -> 2.80m (front-right wall inner face)
 *   Y: 0.00m (finished floor top surface) -> 2.80m (wall top height)
 */

export interface RoomDimensions {
  readonly interiorLength: number; // X axis (m)
  readonly interiorWidth: number; // Z axis (m)
  readonly wallHeight: number; // Y axis (m)
  readonly wallThickness: number; // m
  readonly floorThickness: number; // m
  readonly cutawayLowHeight: number; // m
  readonly tileSize: number; // m (60cm porcelain tile)
  readonly baseboardHeight: number; // m
}

export const ROOM_DIMS: RoomDimensions = {
  interiorLength: 4.6,
  interiorWidth: 2.8,
  wallHeight: 2.8,
  wallThickness: 0.18,
  floorThickness: 0.16,
  cutawayLowHeight: 0.68,
  tileSize: 0.6,
  baseboardHeight: 0.085,
};

export interface Footprint2D {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface WorkstationPlacement {
  id: string;
  centerX: number;
  deskWidth: number;
  deskDepth: number;
  deskHeight: number;
  chairOffsetX: number;
  chairZ: number;
  chairYaw: number;
  monitorVariant: 'left' | 'right';
}

export const WORKSTATIONS: readonly WorkstationPlacement[] = [
  {
    id: 'workstation-1',
    centerX: 0.78,
    deskWidth: 1.4,
    deskDepth: 0.7,
    deskHeight: 0.74,
    chairOffsetX: 0.12,
    chairZ: 1.18,
    chairYaw: -0.32,
    monitorVariant: 'left',
  },
  {
    id: 'workstation-2',
    centerX: 2.26,
    deskWidth: 1.4,
    deskDepth: 0.7,
    deskHeight: 0.74,
    chairOffsetX: 0.12,
    chairZ: 1.18,
    chairYaw: -0.36,
    monitorVariant: 'right',
  },
];

export const FRONT_DOORWAY = {
  minX: 0.62,
  maxX: 1.52,
  width: 0.9,
} as const;

export const BACK_DOOR = {
  centerZ: 0.62,
  width: 0.86,
  height: 2.08,
  frameWidth: 0.065,
} as const;

export const NETWORK_TABLE = {
  widthZ: 1.12,
  depthX: 0.62,
  height: 0.74,
  centerX: ROOM_DIMS.interiorLength - 0.62 / 2 - 0.02, // 4.27m
  centerZ: 1.98,
} as const;

export const WHITEBOARD_SPEC = {
  centerX: 3.74,
  centerY: 1.48,
  width: 0.88,
  height: 0.58,
} as const;

export const AC_UNIT_SPEC = {
  centerZ: 1.98,
  centerY: 2.26,
  width: 0.9,
  height: 0.28,
  depth: 0.2,
} as const;

export const ACOUSTIC_GRID = {
  cols: 3,
  rows: 2,
  tileWidth: 0.42,
  tileHeight: 0.48,
  tileDepth: 0.03,
  gap: 0.012,
  bottomY: 0.9,
} as const;

export type CameraPresetId = 'reference' | 'workstations' | 'network' | 'top';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: readonly [number, number, number];
  target: readonly [number, number, number];
  fov: number;
}

export const CAMERA_PRESETS: readonly CameraPreset[] = [
  {
    id: 'reference',
    label: 'Isometrik',
    position: [-4.45, 5.75, 8.35],
    target: [2.25, 0.76, 1.32],
    fov: 29.5,
  },
  {
    id: 'workstations',
    label: 'Meja Kerja',
    position: [0.35, 1.98, 3.75],
    target: [1.55, 0.86, 0.55],
    fov: 38,
  },
  {
    id: 'network',
    label: 'Jaringan & AC',
    position: [1.5, 1.9, 3.55],
    target: [4.25, 1.1, 1.72],
    fov: 38,
  },
  {
    id: 'top',
    label: 'Denah Atas',
    position: [2.3, 8.8, 1.42],
    target: [2.3, 0.0, 1.4],
    fov: 34,
  },
];

export type LightingPresetId = 'daylight' | 'evening';

export interface LightingPreset {
  id: LightingPresetId;
  label: string;
  backgroundHex: string;
  keyIntensity: number;
  keyColor: string;
  fillIntensity: number;
  hemiIntensity: number;
  envIntensity: number;
  battenIntensity: number;
  screenEmissive: number;
  exposure: number;
}

export const LIGHTING_PRESETS: readonly LightingPreset[] = [
  {
    id: 'daylight',
    label: 'Siang Studio',
    backgroundHex: '#eef1f6',
    keyIntensity: 1.42,
    keyColor: '#fffbf4',
    fillIntensity: 0.28,
    hemiIntensity: 0.62,
    envIntensity: 0.42,
    battenIntensity: 0.42,
    screenEmissive: 0.65,
    exposure: 0.96,
  },
  {
    id: 'evening',
    label: 'Malam Shift',
    backgroundHex: '#18202c',
    keyIntensity: 0.26,
    keyColor: '#b9c9e8',
    fillIntensity: 0.14,
    hemiIntensity: 0.28,
    envIntensity: 0.2,
    battenIntensity: 2.2,
    screenEmissive: 1.15,
    exposure: 0.96,
  },
];

export function getCameraPreset(id: CameraPresetId): CameraPreset {
  return CAMERA_PRESETS.find((p) => p.id === id) ?? CAMERA_PRESETS[0];
}

export function getLightingPreset(id: LightingPresetId): LightingPreset {
  return LIGHTING_PRESETS.find((p) => p.id === id) ?? LIGHTING_PRESETS[0];
}

export function getExteriorFootprint(): {
  length: number;
  width: number;
  totalHeight: number;
} {
  return {
    length: Number((ROOM_DIMS.interiorLength + ROOM_DIMS.wallThickness * 2).toFixed(2)),
    width: Number((ROOM_DIMS.interiorWidth + ROOM_DIMS.wallThickness * 2).toFixed(2)),
    totalHeight: Number((ROOM_DIMS.wallHeight + ROOM_DIMS.floorThickness).toFixed(2)),
  };
}

export function getFurnitureFootprints(): Footprint2D[] {
  const list: Footprint2D[] = [];

  for (const ws of WORKSTATIONS) {
    list.push({
      id: `${ws.id}-desk`,
      minX: ws.centerX - ws.deskWidth / 2,
      maxX: ws.centerX + ws.deskWidth / 2,
      minZ: 0.02,
      maxZ: 0.02 + ws.deskDepth,
    });
    const chairCenterX = ws.centerX + ws.chairOffsetX;
    const chairRadius = 0.33;
    list.push({
      id: `${ws.id}-chair`,
      minX: chairCenterX - chairRadius,
      maxX: chairCenterX + chairRadius,
      minZ: ws.chairZ - chairRadius,
      maxZ: ws.chairZ + chairRadius,
    });
  }

  list.push({
    id: 'network-table',
    minX: NETWORK_TABLE.centerX - NETWORK_TABLE.depthX / 2,
    maxX: NETWORK_TABLE.centerX + NETWORK_TABLE.depthX / 2,
    minZ: NETWORK_TABLE.centerZ - NETWORK_TABLE.widthZ / 2,
    maxZ: NETWORK_TABLE.centerZ + NETWORK_TABLE.widthZ / 2,
  });

  return list;
}

export function footprintsOverlap(a: Footprint2D, b: Footprint2D, epsilon = 0.001): boolean {
  const overlapX = a.minX < b.maxX - epsilon && a.maxX > b.minX + epsilon;
  const overlapZ = a.minZ < b.maxZ - epsilon && a.maxZ > b.minZ + epsilon;
  return overlapX && overlapZ;
}

export function isWithinRoomInterior(fp: Footprint2D, dims: RoomDimensions = ROOM_DIMS): boolean {
  return (
    fp.minX >= 0 &&
    fp.maxX <= dims.interiorLength &&
    fp.minZ >= 0 &&
    fp.maxZ <= dims.interiorWidth
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
