import * as THREE from 'three';
import {
  ROOM_DIMS,
  FRONT_DOORWAY,
  BACK_DOOR,
  ACOUSTIC_GRID,
  WHITEBOARD_SPEC,
  AC_UNIT_SPEC,
  WORKSTATIONS,
  NETWORK_TABLE,
} from './roomSpec';
import type { RoomMaterials } from './materials';

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function buildAcousticPanelArray(
  materials: RoomMaterials,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const { cols, rows, tileWidth, tileHeight, tileDepth, gap } = ACOUSTIC_GRID;
  const shape = createRoundedRectShape(tileWidth - 0.012, tileHeight - 0.012, 0.012);
  const tileGeo = new THREE.ExtrudeGeometry(shape, {
    depth: tileDepth - 0.008,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });

  // Normalize UVs cleanly onto [0..1] for woven felt scale
  const pos = tileGeo.attributes.position;
  const uv = tileGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + tileWidth / 2) / tileWidth, (pos.getY(i) + tileHeight / 2) / tileHeight);
  }
  uv.needsUpdate = true;

  const totalW = cols * tileWidth + (cols - 1) * gap;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = new THREE.Mesh(tileGeo, materials.acousticFelt);
      tile.name = `${name}_Tile_${r}_${c}`;
      const x = -totalW / 2 + tileWidth / 2 + c * (tileWidth + gap);
      const y = tileHeight / 2 + r * (tileHeight + gap);
      tile.position.set(x, y, 0);
      tile.castShadow = true;
      tile.receiveShadow = true;
      group.add(tile);
    }
  }

  return group;
}

function buildLinearLEDFixture(materials: RoomMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const length = 1.06;
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.026, 0.056),
    materials.ledHousing,
  );
  housing.position.set(0, 0.013, 0.045);
  housing.castShadow = true;
  group.add(housing);

  const diffuser = new THREE.Mesh(
    new THREE.BoxGeometry(length - 0.02, 0.02, 0.048),
    materials.ledDiffuser,
  );
  diffuser.position.set(0, -0.008, 0.045);
  group.add(diffuser);

  // End caps
  const capGeo = new THREE.BoxGeometry(0.014, 0.046, 0.058);
  for (const dir of [-1, 1]) {
    const cap = new THREE.Mesh(capGeo, materials.ledHousing);
    cap.position.set(dir * (length / 2 + 0.002), 0.003, 0.045);
    group.add(cap);
  }

  // Two slim wall standoff brackets
  const bracketGeo = new THREE.BoxGeometry(0.024, 0.022, 0.045);
  for (const bx of [-0.36, 0.36]) {
    const bracket = new THREE.Mesh(bracketGeo, materials.deskMetalLeg);
    bracket.position.set(bx, 0.012, 0.012);
    group.add(bracket);
  }

  return group;
}

function buildWhiteboard(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WallWhiteboard';

  const { width, height } = WHITEBOARD_SPEC;
  const frameW = 0.022;
  const depth = 0.022;

  // Enamel writing surface
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(width - frameW * 2, height - frameW * 2, 0.014),
    materials.whiteboardSurface,
  );
  board.position.set(0, 0, 0.008);
  board.castShadow = true;
  board.receiveShadow = true;
  group.add(board);

  // Top & bottom aluminum rails
  const horizRailGeo = new THREE.BoxGeometry(width - 0.02, frameW, depth);
  for (const sy of [-1, 1]) {
    const rail = new THREE.Mesh(horizRailGeo, materials.whiteboardFrame);
    rail.position.set(0, sy * (height / 2 - frameW / 2), depth / 2);
    rail.castShadow = true;
    group.add(rail);
  }

  // Left & right aluminum rails
  const vertRailGeo = new THREE.BoxGeometry(frameW, height - 0.02, depth);
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(vertRailGeo, materials.whiteboardFrame);
    rail.position.set(sx * (width / 2 - frameW / 2), 0, depth / 2);
    rail.castShadow = true;
    group.add(rail);
  }

  // Four dark-gray rounded corner caps
  const cornerGeo = new THREE.BoxGeometry(frameW + 0.004, frameW + 0.004, depth + 0.003);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const cap = new THREE.Mesh(cornerGeo, materials.chairFrameGraphite);
      cap.position.set(sx * (width / 2 - frameW / 2), sy * (height / 2 - frameW / 2), depth / 2);
      group.add(cap);
    }
  }

  // Marker tray along bottom
  const trayW = width * 0.62;
  const tray = new THREE.Mesh(
    new THREE.BoxGeometry(trayW, 0.012, 0.055),
    materials.whiteboardFrame,
  );
  tray.position.set(0, -height / 2 - 0.002, 0.036);
  tray.castShadow = true;
  group.add(tray);

  const trayLip = new THREE.Mesh(
    new THREE.BoxGeometry(trayW, 0.016, 0.006),
    materials.whiteboardFrame,
  );
  trayLip.position.set(0, -height / 2 + 0.004, 0.062);
  group.add(trayLip);

  // Magnetic felt whiteboard eraser on tray
  const eraserTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.018, 0.036),
    materials.peripheralDark,
  );
  eraserTop.position.set(-0.1, -height / 2 + 0.015, 0.038);
  eraserTop.castShadow = true;
  group.add(eraserTop);

  const eraserFelt = new THREE.Mesh(
    new THREE.BoxGeometry(0.108, 0.008, 0.034),
    materials.chairFrameGraphite,
  );
  eraserFelt.position.set(-0.1, -height / 2 + 0.006, 0.038);
  group.add(eraserFelt);

  // Dry-erase markers (black & red)
  const bodyGeo = new THREE.CylinderGeometry(0.0075, 0.0075, 0.1, 12);
  bodyGeo.rotateZ(Math.PI / 2);
  const capGeo = new THREE.CylinderGeometry(0.0082, 0.0082, 0.03, 12);
  capGeo.rotateZ(Math.PI / 2);

  const blackBody = new THREE.Mesh(bodyGeo, materials.acWhiteGloss);
  blackBody.position.set(0.06, -height / 2 + 0.012, 0.038);
  group.add(blackBody);
  const blackCap = new THREE.Mesh(capGeo, materials.peripheralDark);
  blackCap.position.set(0.115, -height / 2 + 0.012, 0.038);
  group.add(blackCap);

  const redBody = new THREE.Mesh(bodyGeo, materials.acWhiteGloss);
  redBody.position.set(0.19, -height / 2 + 0.012, 0.044);
  group.add(redBody);
  const redCap = new THREE.Mesh(capGeo, materials.markerRed);
  redCap.position.set(0.245, -height / 2 + 0.012, 0.044);
  group.add(redCap);

  return group;
}

function buildInteriorDoor(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'InteriorDoor';

  const { width, height, frameWidth } = BACK_DOOR;
  const frameDepth = 0.034;

  // Left & right vertical architraves
  const jambGeo = new THREE.BoxGeometry(frameDepth, height + frameWidth, frameWidth);
  for (const sz of [-1, 1]) {
    const jamb = new THREE.Mesh(jambGeo, materials.doorFrame);
    jamb.position.set(-frameDepth / 2, (height + frameWidth) / 2, sz * (width / 2 + frameWidth / 2));
    jamb.castShadow = true;
    jamb.receiveShadow = true;
    group.add(jamb);
  }

  // Top lintel frame
  const header = new THREE.Mesh(
    new THREE.BoxGeometry(frameDepth, frameWidth, width + frameWidth * 2),
    materials.doorFrame,
  );
  header.position.set(-frameDepth / 2, height + frameWidth / 2, 0);
  header.castShadow = true;
  header.receiveShadow = true;
  group.add(header);

  // Recessed door leaf
  const leaf = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, height - 0.008, width - 0.008),
    materials.doorLeaf,
  );
  leaf.position.set(-0.011, height / 2, 0);
  leaf.receiveShadow = true;
  group.add(leaf);

  // Thin shadow reveal border inside frame
  const reveal = new THREE.Mesh(
    new THREE.BoxGeometry(0.005, height, width),
    materials.acDarkVent,
  );
  reveal.position.set(-0.003, height / 2, 0);
  group.add(reveal);

  // Brushed stainless-steel lever handle + rose + keyhole escutcheon (right side of door)
  const handleZ = width / 2 - 0.095;
  const handleY = 1.0;

  const roseGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.01, 20);
  roseGeo.rotateZ(Math.PI / 2);
  const rose = new THREE.Mesh(roseGeo, materials.brushedSteel);
  rose.position.set(-0.024, handleY, handleZ);
  group.add(rose);

  const spindleGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.045, 14);
  spindleGeo.rotateZ(Math.PI / 2);
  const spindle = new THREE.Mesh(spindleGeo, materials.brushedSteel);
  spindle.position.set(-0.046, handleY, handleZ);
  group.add(spindle);

  const lever = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.018, 0.115),
    materials.brushedSteel,
  );
  lever.position.set(-0.068, handleY, handleZ - 0.048);
  lever.castShadow = true;
  group.add(lever);

  // Keyhole escutcheon below rose
  const keyRoseGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.008, 16);
  keyRoseGeo.rotateZ(Math.PI / 2);
  const keyRose = new THREE.Mesh(keyRoseGeo, materials.brushedSteel);
  keyRose.position.set(-0.023, handleY - 0.068, handleZ);
  group.add(keyRose);

  return group;
}

function buildWallSwitch(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WallLightSwitch';

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.01, 0.086, 0.086),
    materials.switchWhite,
  );
  plate.position.set(-0.005, 0, 0);
  plate.castShadow = true;
  group.add(plate);

  const rocker = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.048, 0.036),
    materials.acWhiteGloss,
  );
  rocker.position.set(-0.011, 0, 0);
  rocker.rotation.z = 0.08;
  group.add(rocker);

  return group;
}

function buildSplitACUnit(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'SplitAirConditioner';

  const { width, height, depth } = AC_UNIT_SPEC;

  // Sculpted side profile (X = depth outward toward -X, Y = height)
  const profile = new THREE.Shape();
  profile.moveTo(0, -height / 2);
  profile.lineTo(-depth + 0.025, -height / 2 + 0.012);
  profile.quadraticCurveTo(-depth, -height / 2 + 0.045, -depth, 0.02);
  profile.quadraticCurveTo(-depth, height / 2 - 0.02, -depth + 0.055, height / 2);
  profile.lineTo(0, height / 2);
  profile.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -width / 2);

  const body = new THREE.Mesh(bodyGeo, materials.acWhiteGloss);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Top air-intake louver recess
  const intakeRecess = new THREE.Mesh(
    new THREE.BoxGeometry(depth * 0.56, 0.014, width - 0.08),
    materials.acDarkVent,
  );
  intakeRecess.position.set(-depth * 0.42, height / 2 + 0.003, 0);
  group.add(intakeRecess);

  // Slatted intake louver ribs
  const slatGeo = new THREE.BoxGeometry(depth * 0.54, 0.006, 0.012);
  const slatCount = 16;
  for (let i = 0; i < slatCount; i++) {
    const z = -width / 2 + 0.065 + (i * (width - 0.13)) / (slatCount - 1);
    const slat = new THREE.Mesh(slatGeo, materials.acWhiteGloss);
    slat.position.set(-depth * 0.42, height / 2 + 0.009, z);
    group.add(slat);
  }

  // Bottom discharge vent slot & motorized swing deflector flap
  const dischargeSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.028, width - 0.1),
    materials.acDarkVent,
  );
  dischargeSlot.position.set(-depth + 0.048, -height / 2 + 0.016, 0);
  group.add(dischargeSlot);

  const flap = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.007, width - 0.11),
    materials.acWhiteGloss,
  );
  flap.position.set(-depth + 0.038, -height / 2 + 0.015, 0);
  flap.rotation.z = -0.35;
  group.add(flap);

  // Subtle horizontal front seam line & silver badge
  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.004, width - 0.04),
    materials.doorFrame,
  );
  seam.position.set(-depth - 0.006, -0.045, 0);
  group.add(seam);

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.012, 0.058),
    materials.brushedSteel,
  );
  badge.position.set(-depth - 0.006, 0.012, 0);
  group.add(badge);

  // Subtle power indicator strip on right side
  const indicator = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.01, 0.028),
    materials.ledGreen,
  );
  indicator.position.set(-depth - 0.006, -0.02, width / 2 - 0.12);
  group.add(indicator);

  return group;
}

export function buildArchitecture(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'RoomArchitecture';

  const {
    interiorLength: L,
    interiorWidth: W,
    wallHeight: H,
    wallThickness: T,
    floorThickness: F,
    cutawayLowHeight: LOW,
    baseboardHeight: BB,
  } = ROOM_DIMS;

  // 1. Exterior structural plinth slab (Y = -F to Y = 0)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(L + T * 2, F, W + T * 2),
    materials.exteriorPlinth,
  );
  plinth.name = 'StructuralPlinth';
  plinth.position.set(L / 2, -F / 2, W / 2);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  // 2. Interior ceramic porcelain floor tiles (Y = 0.002 to avoid any coplanar fight with plinth)
  const floorGeo = new THREE.PlaneGeometry(L, W);
  floorGeo.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(floorGeo, materials.floorTile);
  floor.name = 'CeramicTileFloor';
  floor.position.set(L / 2, 0.002, W / 2);
  floor.receiveShadow = true;
  group.add(floor);

  // Matching floor threshold inside open front doorway
  const thresholdGeo = new THREE.PlaneGeometry(FRONT_DOORWAY.width, T + 0.004);
  thresholdGeo.rotateX(-Math.PI / 2);
  const threshold = new THREE.Mesh(thresholdGeo, materials.floorTile);
  threshold.name = 'DoorwayThreshold';
  threshold.position.set(
    (FRONT_DOORWAY.minX + FRONT_DOORWAY.maxX) / 2,
    0.002,
    W + T / 2,
  );
  threshold.receiveShadow = true;
  group.add(threshold);

  // 3. Back-left full-height wall (Z = -T to 0, X = -T to L + T)
  const backLeftMaterials = [
    materials.wallExterior, // +X
    materials.wallExterior, // -X
    materials.wallCutTop, // +Y top cut face
    materials.exteriorPlinth, // -Y
    materials.wallInterior, // +Z interior face
    materials.wallExterior, // -Z exterior face
  ];
  const backLeftWall = new THREE.Mesh(
    new THREE.BoxGeometry(L + T * 2, H, T),
    backLeftMaterials,
  );
  backLeftWall.name = 'WallBackLeft';
  backLeftWall.position.set(L / 2, H / 2, -T / 2);
  backLeftWall.castShadow = true;
  backLeftWall.receiveShadow = true;
  group.add(backLeftWall);

  // 4. Back-right full-height wall (X = L to L + T, Z = 0 to W + T)
  const backRightMaterials = [
    materials.wallExterior, // +X exterior face
    materials.wallInterior, // -X interior face
    materials.wallCutTop, // +Y top cut face
    materials.exteriorPlinth, // -Y
    materials.wallExterior, // +Z exterior face
    materials.wallExterior, // -Z
  ];
  const backRightWall = new THREE.Mesh(
    new THREE.BoxGeometry(T, H, W + T),
    backRightMaterials,
  );
  backRightWall.name = 'WallBackRight';
  backRightWall.position.set(L + T / 2, H / 2, (W + T) / 2);
  backRightWall.castShadow = true;
  backRightWall.receiveShadow = true;
  group.add(backRightWall);

  // 5. Front-left cutaway wall (X = -T to 0, Z = 0 to W + T)
  // Full height near back-left corner, steep cutaway drop down to LOW = 0.68m
  const flShape = new THREE.Shape();
  flShape.moveTo(0, 0);
  flShape.lineTo(W + T, 0);
  flShape.lineTo(W + T, LOW);
  flShape.lineTo(0.42, LOW);
  flShape.lineTo(0.24, H);
  flShape.lineTo(0, H);
  flShape.closePath();

  const flGeo = new THREE.ExtrudeGeometry(flShape, {
    depth: T,
    bevelEnabled: false,
  });
  // ExtrudeGeometry builds in XY with depth along +Z.
  // Rotate -90 deg around Y so local +X maps to +Z, local +Y stays +Y, local +Z maps to -X.
  flGeo.rotateY(-Math.PI / 2);
  const frontLeftWall = new THREE.Mesh(flGeo, [materials.wallExterior, materials.wallCutTop]);
  frontLeftWall.name = 'WallFrontLeftCutaway';
  frontLeftWall.position.set(0, 0, 0);
  frontLeftWall.castShadow = true;
  frontLeftWall.receiveShadow = true;
  group.add(frontLeftWall);

  // Interior painted face overlay for front-left cutaway wall
  const flInnerShape = new THREE.Shape();
  flInnerShape.moveTo(0, 0);
  flInnerShape.lineTo(-W, 0);
  flInnerShape.lineTo(-W, LOW);
  flInnerShape.lineTo(-0.42, LOW);
  flInnerShape.lineTo(-0.24, H);
  flInnerShape.lineTo(0, H);
  flInnerShape.closePath();
  const flInnerFaceGeo = new THREE.ShapeGeometry(flInnerShape);
  flInnerFaceGeo.rotateY(Math.PI / 2);
  const flInnerMesh = new THREE.Mesh(flInnerFaceGeo, materials.wallInterior);
  flInnerMesh.position.set(0.002, 0, 0);
  flInnerMesh.receiveShadow = true;
  group.add(flInnerMesh);

  // 6. Front-right cutaway wall (Z = W to W + T) — split around open front doorway!
  // 6a. Left stub: X = 0 to FRONT_DOORWAY.minX, height = LOW
  const frLeftMaterials = [
    materials.wallCutTop, // +X doorway jamb cut
    materials.wallExterior, // -X
    materials.wallCutTop, // +Y top cut
    materials.exteriorPlinth, // -Y
    materials.wallExterior, // +Z exterior
    materials.wallInterior, // -Z interior
  ];
  const frLeftStub = new THREE.Mesh(
    new THREE.BoxGeometry(FRONT_DOORWAY.minX, LOW, T),
    frLeftMaterials,
  );
  frLeftStub.name = 'WallFrontRightLeftStub';
  frLeftStub.position.set(FRONT_DOORWAY.minX / 2, LOW / 2, W + T / 2);
  frLeftStub.castShadow = true;
  frLeftStub.receiveShadow = true;
  group.add(frLeftStub);

  // 6b. Right section: X = FRONT_DOORWAY.maxX to L, flat at LOW then steep rise to H at X = L
  const frRightShape = new THREE.Shape();
  frRightShape.moveTo(FRONT_DOORWAY.maxX, 0);
  frRightShape.lineTo(L, 0);
  frRightShape.lineTo(L, H);
  frRightShape.lineTo(L - 0.14, H);
  frRightShape.lineTo(L - 0.54, LOW);
  frRightShape.lineTo(FRONT_DOORWAY.maxX, LOW);
  frRightShape.closePath();

  const frRightGeo = new THREE.ExtrudeGeometry(frRightShape, {
    depth: T,
    bevelEnabled: false,
  });
  const frontRightWall = new THREE.Mesh(frRightGeo, [materials.wallExterior, materials.wallCutTop]);
  frontRightWall.name = 'WallFrontRightCutaway';
  frontRightWall.position.set(0, 0, W);
  frontRightWall.castShadow = true;
  frontRightWall.receiveShadow = true;
  group.add(frontRightWall);

  // Interior face overlay for front-right cutaway wall (facing -Z)
  const frRightInnerShape = new THREE.Shape();
  frRightInnerShape.moveTo(-FRONT_DOORWAY.maxX, 0);
  frRightInnerShape.lineTo(-L, 0);
  frRightInnerShape.lineTo(-L, H);
  frRightInnerShape.lineTo(-(L - 0.14), H);
  frRightInnerShape.lineTo(-(L - 0.54), LOW);
  frRightInnerShape.lineTo(-FRONT_DOORWAY.maxX, LOW);
  frRightInnerShape.closePath();
  const frRightInnerGeo = new THREE.ShapeGeometry(frRightInnerShape);
  frRightInnerGeo.rotateY(Math.PI);
  const frRightInner = new THREE.Mesh(frRightInnerGeo, materials.wallInterior);
  frRightInner.position.set(0, 0, W - 0.002);
  frRightInner.receiveShadow = true;
  group.add(frRightInner);

  // 7. Crisp white vertical doorway casing trim on both sides of open front doorway
  const jambTrimGeo = new THREE.BoxGeometry(0.044, LOW + 0.004, T + 0.036);
  const leftDoorJamb = new THREE.Mesh(jambTrimGeo, materials.acWhiteGloss);
  leftDoorJamb.name = 'FrontDoorwayJambLeft';
  leftDoorJamb.position.set(FRONT_DOORWAY.minX + 0.02, LOW / 2, W + T / 2);
  leftDoorJamb.castShadow = true;
  group.add(leftDoorJamb);

  const rightDoorJamb = new THREE.Mesh(jambTrimGeo, materials.acWhiteGloss);
  rightDoorJamb.name = 'FrontDoorwayJambRight';
  rightDoorJamb.position.set(FRONT_DOORWAY.maxX - 0.02, LOW / 2, W + T / 2);
  rightDoorJamb.castShadow = true;
  group.add(rightDoorJamb);

  // 8. Interior skirting / baseboards
  const bbThick = 0.012;
  const addBaseboard = (w: number, d: number, x: number, z: number, name: string) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, BB, d),
      materials.interiorBaseboard,
    );
    mesh.name = name;
    mesh.position.set(x, BB / 2, z);
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  // Back-left wall baseboard
  addBaseboard(L, bbThick, L / 2, bbThick / 2, 'BaseboardBackLeft');
  // Front-left wall baseboard
  addBaseboard(bbThick, W, bbThick / 2, W / 2, 'BaseboardFrontLeft');
  // Front-right wall baseboard (left & right of doorway)
  addBaseboard(
    FRONT_DOORWAY.minX,
    bbThick,
    FRONT_DOORWAY.minX / 2,
    W - bbThick / 2,
    'BaseboardFrontRightLeft',
  );
  const frRightLen = L - FRONT_DOORWAY.maxX;
  addBaseboard(
    frRightLen,
    bbThick,
    FRONT_DOORWAY.maxX + frRightLen / 2,
    W - bbThick / 2,
    'BaseboardFrontRightRight',
  );
  // Back-right wall baseboard (split around closed interior door)
  const doorMinZ = BACK_DOOR.centerZ - BACK_DOOR.width / 2 - BACK_DOOR.frameWidth;
  const doorMaxZ = BACK_DOOR.centerZ + BACK_DOOR.width / 2 + BACK_DOOR.frameWidth;
  if (doorMinZ > 0.02) {
    addBaseboard(bbThick, doorMinZ, L - bbThick / 2, doorMinZ / 2, 'BaseboardBackRightLeft');
  }
  const brRightLen = W - doorMaxZ;
  addBaseboard(
    bbThick,
    brRightLen,
    L - bbThick / 2,
    doorMaxZ + brRightLen / 2,
    'BaseboardBackRightRight',
  );

  // 9. Acoustic felt panel arrays (3 sets of 3x2 beveled tiles)
  const acoustic1 = buildAcousticPanelArray(materials, 'AcousticPanels_Desk1');
  acoustic1.position.set(WORKSTATIONS[0].centerX, ACOUSTIC_GRID.bottomY, 0.006);
  group.add(acoustic1);

  const acoustic2 = buildAcousticPanelArray(materials, 'AcousticPanels_Desk2');
  acoustic2.position.set(WORKSTATIONS[1].centerX, ACOUSTIC_GRID.bottomY, 0.006);
  group.add(acoustic2);

  const acoustic3 = buildAcousticPanelArray(materials, 'AcousticPanels_NetworkWall');
  acoustic3.rotation.y = -Math.PI / 2;
  acoustic3.position.set(L - 0.006, ACOUSTIC_GRID.bottomY, NETWORK_TABLE.centerZ);
  group.add(acoustic3);

  // 10. Two overhead linear LED bar fixtures on back-left wall
  const led1 = buildLinearLEDFixture(materials, 'OverheadLEDFixture_1');
  led1.position.set(WORKSTATIONS[0].centerX, 2.46, 0.0);
  group.add(led1);

  const led2 = buildLinearLEDFixture(materials, 'OverheadLEDFixture_2');
  led2.position.set(WORKSTATIONS[1].centerX, 2.46, 0.0);
  group.add(led2);

  // 11. Wall-mounted whiteboard on right section of back-left wall
  const whiteboard = buildWhiteboard(materials);
  whiteboard.position.set(WHITEBOARD_SPEC.centerX, WHITEBOARD_SPEC.centerY, 0.004);
  group.add(whiteboard);

  // 12. Closed interior door + wall light switch on back-right wall
  const door = buildInteriorDoor(materials);
  door.position.set(L, 0, BACK_DOOR.centerZ);
  group.add(door);

  const lightSwitch = buildWallSwitch(materials);
  lightSwitch.position.set(L, 1.24, 1.24);
  group.add(lightSwitch);

  // 13. Split AC unit on back-right wall above acoustic panels
  const acUnit = buildSplitACUnit(materials);
  acUnit.position.set(L, AC_UNIT_SPEC.centerY, AC_UNIT_SPEC.centerZ);
  group.add(acUnit);

  return group;
}
