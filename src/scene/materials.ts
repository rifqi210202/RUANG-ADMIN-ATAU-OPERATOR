import * as THREE from 'three';
import type { ProceduralTextureBundle } from './textures';

export interface RoomMaterials {
  wallInterior: THREE.MeshStandardMaterial;
  wallExterior: THREE.MeshStandardMaterial;
  wallCutTop: THREE.MeshStandardMaterial;
  exteriorPlinth: THREE.MeshStandardMaterial;
  interiorBaseboard: THREE.MeshStandardMaterial;
  floorTile: THREE.MeshStandardMaterial;
  doorLeaf: THREE.MeshStandardMaterial;
  doorFrame: THREE.MeshStandardMaterial;
  brushedSteel: THREE.MeshStandardMaterial;
  polishedAluminum: THREE.MeshStandardMaterial;
  acousticFelt: THREE.MeshStandardMaterial;
  ledHousing: THREE.MeshStandardMaterial;
  ledDiffuser: THREE.MeshStandardMaterial;
  whiteboardSurface: THREE.MeshStandardMaterial;
  whiteboardFrame: THREE.MeshStandardMaterial;
  deskTop: THREE.MeshStandardMaterial;
  deskMetalLeg: THREE.MeshStandardMaterial;
  deskGrommet: THREE.MeshStandardMaterial;
  pcChassisBlack: THREE.MeshStandardMaterial;
  pcFrontVent: THREE.MeshStandardMaterial;
  monitorBezel: THREE.MeshStandardMaterial;
  monitorStand: THREE.MeshStandardMaterial;
  monitorScreenLeft: THREE.MeshStandardMaterial;
  monitorScreenRight: THREE.MeshStandardMaterial;
  keyboardTop: THREE.MeshStandardMaterial;
  peripheralDark: THREE.MeshStandardMaterial;
  chairFrameGraphite: THREE.MeshStandardMaterial;
  chairMesh: THREE.MeshStandardMaterial;
  chairArmPad: THREE.MeshStandardMaterial;
  chairCasterBlack: THREE.MeshStandardMaterial;
  acWhiteGloss: THREE.MeshStandardMaterial;
  acDarkVent: THREE.MeshStandardMaterial;
  switchWhite: THREE.MeshStandardMaterial;
  tableFrameGray: THREE.MeshStandardMaterial;
  tableTopGray: THREE.MeshStandardMaterial;
  networkBlack: THREE.MeshStandardMaterial;
  ledGreen: THREE.MeshStandardMaterial;
  ledAmber: THREE.MeshStandardMaterial;
  ledBlue: THREE.MeshStandardMaterial;
  ethernetYellow: THREE.MeshStandardMaterial;
  markerRed: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createRoomMaterials(textures: ProceduralTextureBundle): RoomMaterials {
  const wallInterior = new THREE.MeshStandardMaterial({
    name: 'WallInteriorPaint',
    color: 0xd9dde2,
    roughness: 0.9,
    metalness: 0.0,
    bumpMap: textures.wallBump,
    bumpScale: 0.002,
  });

  const wallExterior = new THREE.MeshStandardMaterial({
    name: 'WallExteriorPaint',
    color: 0xcbd0d8,
    roughness: 0.88,
    metalness: 0.0,
    bumpMap: textures.wallBump,
    bumpScale: 0.002,
  });

  const wallCutTop = new THREE.MeshStandardMaterial({
    name: 'WallSectionCut',
    color: 0xaab1bc,
    roughness: 0.8,
    metalness: 0.02,
  });

  const exteriorPlinth = new THREE.MeshStandardMaterial({
    name: 'ExteriorPlinth',
    color: 0x7c838e,
    roughness: 0.82,
    metalness: 0.04,
  });

  const interiorBaseboard = new THREE.MeshStandardMaterial({
    name: 'InteriorBaseboard',
    color: 0xaab0b8,
    roughness: 0.64,
    metalness: 0.04,
  });

  const floorTile = new THREE.MeshStandardMaterial({
    name: 'CeramicFloorTile',
    color: 0xffffff,
    map: textures.floorColor,
    bumpMap: textures.floorBump,
    bumpScale: 0.005,
    roughness: 0.58,
    metalness: 0.02,
  });

  const doorLeaf = new THREE.MeshStandardMaterial({
    name: 'DoorLeafSatin',
    color: 0xc2c6cd,
    roughness: 0.6,
    metalness: 0.02,
  });

  const doorFrame = new THREE.MeshStandardMaterial({
    name: 'DoorFrameTrim',
    color: 0xb0b5bd,
    roughness: 0.56,
    metalness: 0.04,
  });

  const brushedSteel = new THREE.MeshStandardMaterial({
    name: 'BrushedSteel',
    color: 0xd0d5dc,
    roughness: 0.28,
    metalness: 0.85,
  });

  const polishedAluminum = new THREE.MeshStandardMaterial({
    name: 'PolishedAluminum',
    color: 0xd7dce3,
    roughness: 0.22,
    metalness: 0.88,
  });

  const acousticFelt = new THREE.MeshStandardMaterial({
    name: 'AcousticPETFelt',
    color: 0xffffff,
    map: textures.feltColor,
    bumpMap: textures.feltBump,
    bumpScale: 0.0045,
    roughness: 0.94,
    metalness: 0.0,
  });

  const ledHousing = new THREE.MeshStandardMaterial({
    name: 'LEDFixtureHousing',
    color: 0xdce0e5,
    roughness: 0.42,
    metalness: 0.2,
  });

  const ledDiffuser = new THREE.MeshStandardMaterial({
    name: 'LEDDiffuser',
    color: 0xffffff,
    emissive: new THREE.Color(0xfffaf0),
    emissiveIntensity: 1.35,
    roughness: 0.2,
    metalness: 0.0,
  });

  const whiteboardSurface = new THREE.MeshStandardMaterial({
    name: 'WhiteboardEnamel',
    color: 0xf4f6f8,
    roughness: 0.16,
    metalness: 0.02,
  });

  const whiteboardFrame = new THREE.MeshStandardMaterial({
    name: 'WhiteboardAluminumFrame',
    color: 0xb8bec6,
    roughness: 0.34,
    metalness: 0.68,
  });

  const deskTop = new THREE.MeshStandardMaterial({
    name: 'DeskMatteLaminate',
    color: 0xe3e5e8,
    roughness: 0.46,
    metalness: 0.02,
  });

  const deskMetalLeg = new THREE.MeshStandardMaterial({
    name: 'DeskSteelFrame',
    color: 0xb3b8c0,
    roughness: 0.38,
    metalness: 0.55,
  });

  const deskGrommet = new THREE.MeshStandardMaterial({
    name: 'DeskCableGrommet',
    color: 0x8d939c,
    roughness: 0.45,
    metalness: 0.35,
  });

  const pcChassisBlack = new THREE.MeshStandardMaterial({
    name: 'PCChassisMatteBlack',
    color: 0x22252b,
    roughness: 0.58,
    metalness: 0.22,
  });

  const pcFrontVent = new THREE.MeshStandardMaterial({
    name: 'PCFrontMeshVent',
    color: 0x17191d,
    roughness: 0.78,
    metalness: 0.14,
  });

  const monitorBezel = new THREE.MeshStandardMaterial({
    name: 'MonitorBezelCharcoal',
    color: 0x1c1f24,
    roughness: 0.42,
    metalness: 0.12,
  });

  const monitorStand = new THREE.MeshStandardMaterial({
    name: 'MonitorStandAnodized',
    color: 0x353942,
    roughness: 0.32,
    metalness: 0.65,
  });

  const monitorScreenLeft = new THREE.MeshStandardMaterial({
    name: 'MonitorDisplayLeft',
    color: 0xffffff,
    map: textures.monitorLeft,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: textures.monitorLeft,
    emissiveIntensity: 0.55,
    roughness: 0.18,
    metalness: 0.05,
  });

  const monitorScreenRight = new THREE.MeshStandardMaterial({
    name: 'MonitorDisplayRight',
    color: 0xffffff,
    map: textures.monitorRight,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: textures.monitorRight,
    emissiveIntensity: 0.55,
    roughness: 0.18,
    metalness: 0.05,
  });

  const keyboardTop = new THREE.MeshStandardMaterial({
    name: 'KeyboardKeycaps',
    color: 0xffffff,
    map: textures.keyboardColor,
    roughness: 0.64,
    metalness: 0.04,
  });

  const peripheralDark = new THREE.MeshStandardMaterial({
    name: 'PeripheralMatteCharcoal',
    color: 0x242830,
    roughness: 0.46,
    metalness: 0.08,
  });

  const chairFrameGraphite = new THREE.MeshStandardMaterial({
    name: 'ChairGraphiteFrame',
    color: 0x3a3e46,
    roughness: 0.44,
    metalness: 0.32,
  });

  const chairMesh = new THREE.MeshStandardMaterial({
    name: 'ChairPellicleMesh',
    color: 0xffffff,
    map: textures.chairMeshColor,
    bumpMap: textures.chairMeshBump,
    bumpScale: 0.005,
    roughness: 0.78,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const chairArmPad = new THREE.MeshStandardMaterial({
    name: 'ChairSoftArmPad',
    color: 0x2b2e35,
    roughness: 0.76,
    metalness: 0.02,
  });

  const chairCasterBlack = new THREE.MeshStandardMaterial({
    name: 'ChairCasterNylon',
    color: 0x1d2025,
    roughness: 0.52,
    metalness: 0.06,
  });

  const acWhiteGloss = new THREE.MeshStandardMaterial({
    name: 'ACUnitWhiteABS',
    color: 0xeff2f6,
    roughness: 0.28,
    metalness: 0.04,
  });

  const acDarkVent = new THREE.MeshStandardMaterial({
    name: 'ACIntakeLouvers',
    color: 0x3b4048,
    roughness: 0.65,
    metalness: 0.1,
  });

  const switchWhite = new THREE.MeshStandardMaterial({
    name: 'WallSwitchPolycarbonate',
    color: 0xf1f3f5,
    roughness: 0.3,
    metalness: 0.02,
  });

  const tableFrameGray = new THREE.MeshStandardMaterial({
    name: 'UtilityTableSteelFrame',
    color: 0xa2a8b1,
    roughness: 0.4,
    metalness: 0.52,
  });

  const tableTopGray = new THREE.MeshStandardMaterial({
    name: 'UtilityTableLaminate',
    color: 0xd6dae0,
    roughness: 0.5,
    metalness: 0.04,
  });

  const networkBlack = new THREE.MeshStandardMaterial({
    name: 'NetworkHardwareBlack',
    color: 0x1e2127,
    roughness: 0.44,
    metalness: 0.16,
  });

  const ledGreen = new THREE.MeshStandardMaterial({
    name: 'StatusLEDGreen',
    color: 0x22c55e,
    emissive: new THREE.Color(0x22c55e),
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.0,
  });

  const ledAmber = new THREE.MeshStandardMaterial({
    name: 'StatusLEDAmber',
    color: 0xf59e0b,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 1.5,
    roughness: 0.2,
    metalness: 0.0,
  });

  const ledBlue = new THREE.MeshStandardMaterial({
    name: 'StatusLEDBlue',
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.6,
    roughness: 0.2,
    metalness: 0.0,
  });

  const ethernetYellow = new THREE.MeshStandardMaterial({
    name: 'Cat6EthernetYellow',
    color: 0xeab308,
    roughness: 0.48,
    metalness: 0.04,
  });

  const markerRed = new THREE.MeshStandardMaterial({
    name: 'WhiteboardMarkerRed',
    color: 0xdc2626,
    roughness: 0.32,
    metalness: 0.05,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    name: 'ContactShadow',
    map: textures.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.65,
  });

  const all: THREE.Material[] = [
    wallInterior,
    wallExterior,
    wallCutTop,
    exteriorPlinth,
    interiorBaseboard,
    floorTile,
    doorLeaf,
    doorFrame,
    brushedSteel,
    polishedAluminum,
    acousticFelt,
    ledHousing,
    ledDiffuser,
    whiteboardSurface,
    whiteboardFrame,
    deskTop,
    deskMetalLeg,
    deskGrommet,
    pcChassisBlack,
    pcFrontVent,
    monitorBezel,
    monitorStand,
    monitorScreenLeft,
    monitorScreenRight,
    keyboardTop,
    peripheralDark,
    chairFrameGraphite,
    chairMesh,
    chairArmPad,
    chairCasterBlack,
    acWhiteGloss,
    acDarkVent,
    switchWhite,
    tableFrameGray,
    tableTopGray,
    networkBlack,
    ledGreen,
    ledAmber,
    ledBlue,
    ethernetYellow,
    markerRed,
    contactShadow,
  ];

  return {
    wallInterior,
    wallExterior,
    wallCutTop,
    exteriorPlinth,
    interiorBaseboard,
    floorTile,
    doorLeaf,
    doorFrame,
    brushedSteel,
    polishedAluminum,
    acousticFelt,
    ledHousing,
    ledDiffuser,
    whiteboardSurface,
    whiteboardFrame,
    deskTop,
    deskMetalLeg,
    deskGrommet,
    pcChassisBlack,
    pcFrontVent,
    monitorBezel,
    monitorStand,
    monitorScreenLeft,
    monitorScreenRight,
    keyboardTop,
    peripheralDark,
    chairFrameGraphite,
    chairMesh,
    chairArmPad,
    chairCasterBlack,
    acWhiteGloss,
    acDarkVent,
    switchWhite,
    tableFrameGray,
    tableTopGray,
    networkBlack,
    ledGreen,
    ledAmber,
    ledBlue,
    ethernetYellow,
    markerRed,
    contactShadow,
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}
