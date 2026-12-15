import * as THREE from 'three';
import type { WorkstationPlacement } from './roomSpec';
import type { RoomMaterials } from './materials';

function buildSitStandDesk(
  spec: WorkstationPlacement,
  materials: RoomMaterials,
): THREE.Group {
  const group = new THREE.Group();
  group.name = `${spec.id}_Desk`;

  const { deskWidth: W, deskDepth: D, deskHeight: H } = spec;
  const topThick = 0.028;

  // Matte laminate tabletop (top surface at Y = H)
  const tabletop = new THREE.Mesh(
    new THREE.BoxGeometry(W, topThick, D),
    materials.deskTop,
  );
  tabletop.position.set(0, H - topThick / 2, D / 2);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  group.add(tabletop);

  // Two flush circular cable grommets near rear corners (as seen in reference)
  const grommetRingGeo = new THREE.CylinderGeometry(0.033, 0.033, 0.004, 20);
  const grommetCoreGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.005, 16);
  for (const sx of [-1, 1]) {
    const gx = sx * (W / 2 - 0.14);
    const gz = 0.14;
    const ring = new THREE.Mesh(grommetRingGeo, materials.deskGrommet);
    ring.position.set(gx, H + 0.001, gz);
    group.add(ring);

    const core = new THREE.Mesh(grommetCoreGeo, materials.pcFrontVent);
    core.position.set(gx, H + 0.0012, gz);
    group.add(core);
  }

  // Under-desk steel crossbar support
  const crossbar = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.16, 0.045, 0.055),
    materials.deskMetalLeg,
  );
  crossbar.position.set(0, H - topThick - 0.025, D * 0.44);
  crossbar.castShadow = true;
  group.add(crossbar);

  // Left & Right two-stage telescopic sit-stand legs
  const legOffsetX = W / 2 - 0.1;
  const legZ = D * 0.48;
  const footLen = D - 0.08;

  for (const sx of [-1, 1]) {
    const lx = sx * legOffsetX;

    // Tapered inverted-T foot bar
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.072, 0.028, footLen),
      materials.deskMetalLeg,
    );
    foot.position.set(lx, 0.022, D * 0.5);
    foot.castShadow = true;
    foot.receiveShadow = true;
    group.add(foot);

    // Front & rear rubber leveling glides touching Y = 0
    const glideGeo = new THREE.CylinderGeometry(0.022, 0.024, 0.01, 12);
    for (const sz of [-1, 1]) {
      const glide = new THREE.Mesh(glideGeo, materials.chairCasterBlack);
      glide.position.set(lx, 0.005, D * 0.5 + sz * (footLen / 2 - 0.04));
      group.add(glide);
    }

    // Lower telescopic outer sleeve
    const lowerColH = (H - topThick - 0.036) * 0.58;
    const lowerCol = new THREE.Mesh(
      new THREE.BoxGeometry(0.074, lowerColH, 0.058),
      materials.deskMetalLeg,
    );
    lowerCol.position.set(lx, 0.036 + lowerColH / 2, legZ);
    lowerCol.castShadow = true;
    lowerCol.receiveShadow = true;
    group.add(lowerCol);

    // Upper telescopic inner column
    const upperColH = H - topThick - (0.036 + lowerColH);
    const upperCol = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, upperColH + 0.01, 0.046),
      materials.deskMetalLeg,
    );
    upperCol.position.set(lx, 0.036 + lowerColH + upperColH / 2, legZ);
    upperCol.castShadow = true;
    group.add(upperCol);

    // Top mounting bracket bar under tabletop
    const topBracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.018, D - 0.14),
      materials.deskMetalLeg,
    );
    topBracket.position.set(lx, H - topThick - 0.01, D * 0.5);
    group.add(topBracket);
  }

  // Sit-stand height controller keypad tucked under front-right edge
  const keypad = new THREE.Mesh(
    new THREE.BoxGeometry(0.095, 0.022, 0.048),
    materials.peripheralDark,
  );
  keypad.position.set(W / 2 - 0.16, H - topThick - 0.012, D - 0.016);
  keypad.castShadow = true;
  group.add(keypad);

  return group;
}

function buildPCTower(materials: RoomMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const w = 0.185;
  const h = 0.42;
  const d = 0.42;
  const footH = 0.012;

  // 4 rubber feet sitting at Y = 0
  const footGeo = new THREE.CylinderGeometry(0.015, 0.016, footH, 12);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const f = new THREE.Mesh(footGeo, materials.chairCasterBlack);
      f.position.set(sx * (w / 2 - 0.028), footH / 2, sz * (d / 2 - 0.035));
      group.add(f);
    }
  }

  // Main matte-black steel chassis
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    materials.pcChassisBlack,
  );
  chassis.position.set(0, footH + h / 2, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  group.add(chassis);

  // Recessed front mesh vent panel (lower half)
  const frontVent = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.026, h * 0.56, 0.008),
    materials.pcFrontVent,
  );
  frontVent.position.set(0, footH + h * 0.34, d / 2 + 0.002);
  group.add(frontVent);

  // Slim front optical drive & IO accent bar (upper section)
  const ioStrip = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.03, 0.022, 0.008),
    materials.pcFrontVent,
  );
  ioStrip.position.set(0, footH + h * 0.84, d / 2 + 0.002);
  group.add(ioStrip);

  // Power button + glowing status LED pin
  const powerLed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.006, 10),
    materials.ledBlue,
  );
  powerLed.rotation.x = Math.PI / 2;
  powerLed.position.set(w / 2 - 0.034, footH + h * 0.84, d / 2 + 0.006);
  group.add(powerLed);

  // Subtle circular silver brand emblem near bottom center (matches Dell-style tower in reference)
  const logoGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.004, 20);
  logoGeo.rotateX(Math.PI / 2);
  const logo = new THREE.Mesh(logoGeo, materials.brushedSteel);
  logo.position.set(0, footH + h * 0.28, d / 2 + 0.007);
  group.add(logo);

  return group;
}

function buildMonitor(
  variant: 'left' | 'right',
  materials: RoomMaterials,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const screenW = 0.63;
  const screenH = 0.36;
  const screenCenterY = 0.31;

  // Sculpted V/Y-shaped matte anodized stand base sitting flush at Y = 0 (zero gaps)
  const footCenter = new THREE.Mesh(
    new THREE.BoxGeometry(0.088, 0.013, 0.068),
    materials.monitorStand,
  );
  footCenter.position.set(0, 0.0065, -0.025);
  footCenter.castShadow = true;
  group.add(footCenter);

  const armLen = 0.175;
  const armGeo = new THREE.BoxGeometry(0.032, 0.011, armLen);
  armGeo.translate(0, 0, armLen / 2);
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(armGeo, materials.monitorStand);
    leg.position.set(sx * 0.014, 0.0055, -0.02);
    leg.rotation.y = sx * 0.64;
    leg.castShadow = true;
    group.add(leg);
  }

  // Angled neck column
  const neck = new THREE.Mesh(
    new THREE.BoxGeometry(0.054, 0.25, 0.028),
    materials.monitorStand,
  );
  neck.position.set(0, 0.135, -0.045);
  neck.rotation.x = 0.12;
  neck.castShadow = true;
  group.add(neck);

  // Rear VESA mount & sculpted slim back housing
  const vesa = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.13, 0.024),
    materials.monitorBezel,
  );
  vesa.position.set(0, screenCenterY, -0.032);
  group.add(vesa);

  // Main monitor panel body (thin bezel on top/sides, slightly thicker chin)
  const bezelPadX = 0.011;
  const bezelPadTop = 0.011;
  const bezelPadBot = 0.024;
  const bodyW = screenW + bezelPadX * 2;
  const bodyH = screenH + bezelPadTop + bezelPadBot;

  const panelBody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW, bodyH, 0.024),
    materials.monitorBezel,
  );
  panelBody.position.set(0, screenCenterY, -0.012);
  panelBody.castShadow = true;
  panelBody.receiveShadow = true;
  group.add(panelBody);

  // Glowing analytics display face
  const screenMat =
    variant === 'left' ? materials.monitorScreenLeft : materials.monitorScreenRight;
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
  screenMesh.position.set(0, screenCenterY + (bezelPadBot - bezelPadTop) / 2, 0.0015);
  group.add(screenMesh);

  return group;
}

function buildKeyboardAndMouse(materials: RoomMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Low-profile angled full-size keyboard
  const kbW = 0.43;
  const kbD = 0.145;
  const kbH = 0.016;

  const kbBase = new THREE.Mesh(
    new THREE.BoxGeometry(kbW, kbH, kbD),
    materials.peripheralDark,
  );
  kbBase.position.set(-0.04, kbH / 2 + 0.002, 0);
  kbBase.rotation.x = 0.055;
  kbBase.castShadow = true;
  kbBase.receiveShadow = true;
  group.add(kbBase);

  const keyFace = new THREE.Mesh(
    new THREE.PlaneGeometry(kbW - 0.012, kbD - 0.012),
    materials.keyboardTop,
  );
  keyFace.rotation.x = -Math.PI / 2 + 0.055;
  keyFace.position.set(-0.04, kbH + 0.003, 0);
  group.add(keyFace);

  // Sculpted wireless mouse to the right of keyboard
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(0.26, 0, 0.005);

  const mouseBodyGeo = new THREE.SphereGeometry(0.056, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  mouseBodyGeo.scale(0.56, 0.62, 1.0);
  const mouseBody = new THREE.Mesh(mouseBodyGeo, materials.peripheralDark);
  mouseBody.castShadow = true;
  mouseBody.receiveShadow = true;
  mouseGroup.add(mouseBody);

  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.007, 12),
    materials.deskMetalLeg,
  );
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.028, -0.022);
  mouseGroup.add(wheel);

  group.add(mouseGroup);
  return group;
}

function createChairRingGeometry(
  outerW: number,
  outerH: number,
  rimThickness: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  const hw = outerW / 2;
  const hh = outerH / 2;
  const r = 0.075;

  outer.moveTo(-hw + r, -hh);
  outer.lineTo(hw - r, -hh);
  outer.quadraticCurveTo(hw, -hh, hw, -hh + r);
  outer.lineTo(hw, hh - r);
  outer.quadraticCurveTo(hw, hh, hw - r, hh);
  outer.lineTo(-hw + r, hh);
  outer.quadraticCurveTo(-hw, hh, -hw, hh - r);
  outer.lineTo(-hw, -hh + r);
  outer.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const hole = new THREE.Path();
  const ihw = hw - rimThickness;
  const ihh = hh - rimThickness;
  const ir = Math.max(0.03, r - rimThickness * 0.6);

  hole.moveTo(-ihw + ir, -ihh);
  hole.lineTo(ihw - ir, -ihh);
  hole.quadraticCurveTo(ihw, -ihh, ihw, -ihh + ir);
  hole.lineTo(ihw, ihh - ir);
  hole.quadraticCurveTo(ihw, ihh, ihw - ir, ihh);
  hole.lineTo(-ihw + ir, ihh);
  hole.quadraticCurveTo(-ihw, ihh, -ihw, ihh - ir);
  hole.lineTo(-ihw, -ihh + ir);
  hole.quadraticCurveTo(-ihw, -ihh, -ihw + ir, -ihh);

  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function buildErgonomicChair(
  materials: RoomMaterials,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const casterRadius = 0.027;
  const starY = 0.082;
  const seatY = 0.455;

  // 1. 5-Star polished aluminum wheelbase + 5 dual-wheel casters (touching Y = 0)
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.044, 0.068, 20),
    materials.polishedAluminum,
  );
  hub.position.set(0, starY + 0.015, 0);
  hub.castShadow = true;
  group.add(hub);

  const legLen = 0.31;
  const legGeo = new THREE.BoxGeometry(0.032, 0.024, legLen);
  const wheelGeo = new THREE.CylinderGeometry(casterRadius, casterRadius, 0.014, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const hoodGeo = new THREE.BoxGeometry(0.042, 0.022, 0.048);

  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5 + 0.25;
    const armGroup = new THREE.Group();
    armGroup.rotation.y = angle;

    const arm = new THREE.Mesh(legGeo, materials.polishedAluminum);
    arm.position.set(0, starY, legLen / 2 + 0.015);
    arm.rotation.x = 0.1;
    arm.castShadow = true;
    armGroup.add(arm);

    const tipZ = legLen + 0.005;
    // Caster stem
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.026, 10),
      materials.brushedSteel,
    );
    stem.position.set(0, casterRadius * 2 + 0.006, tipZ);
    armGroup.add(stem);

    // Caster hood
    const hood = new THREE.Mesh(hoodGeo, materials.chairCasterBlack);
    hood.position.set(0, casterRadius + 0.015, tipZ);
    armGroup.add(hood);

    // Dual caster wheels resting flush at Y = 0
    for (const wx of [-0.014, 0.014]) {
      const wheel = new THREE.Mesh(wheelGeo, materials.chairCasterBlack);
      wheel.position.set(wx, casterRadius, tipZ);
      wheel.castShadow = true;
      armGroup.add(wheel);
    }

    group.add(armGroup);
  }

  // 2. Central pneumatic gas-lift column & tilt mechanism box
  const lowerGas = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.028, 0.18, 18),
    materials.chairCasterBlack,
  );
  lowerGas.position.set(0, 0.19, 0);
  lowerGas.castShadow = true;
  group.add(lowerGas);

  const upperPiston = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.14, 16),
    materials.polishedAluminum,
  );
  upperPiston.position.set(0, 0.34, 0);
  group.add(upperPiston);

  const tiltBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.075, 0.21),
    materials.chairFrameGraphite,
  );
  tiltBox.position.set(0, seatY - 0.055, 0.015);
  tiltBox.castShadow = true;
  group.add(tiltBox);

  // Height control lever rod + paddle
  const leverRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.12, 8),
    materials.brushedSteel,
  );
  leverRod.rotation.z = Math.PI / 2;
  leverRod.position.set(0.13, seatY - 0.06, -0.02);
  group.add(leverRod);

  const leverPaddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.012, 0.026),
    materials.chairCasterBlack,
  );
  leverPaddle.position.set(0.195, seatY - 0.06, -0.02);
  group.add(leverPaddle);

  // 3. Contoured ergonomic mesh seat pan (front is -Z facing desk)
  const seatGroup = new THREE.Group();
  seatGroup.position.set(0, seatY, 0.0);
  seatGroup.rotation.x = 0.04;

  const seatRingGeo = createChairRingGeometry(0.5, 0.45, 0.036, 0.024);
  seatRingGeo.rotateX(Math.PI / 2);
  const seatRing = new THREE.Mesh(seatRingGeo, materials.chairFrameGraphite);
  seatRing.castShadow = true;
  seatRing.receiveShadow = true;
  seatGroup.add(seatRing);

  const seatMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.435, 0.01, 0.39),
    materials.chairMesh,
  );
  seatMesh.position.set(0, 0.004, 0);
  seatMesh.receiveShadow = true;
  seatGroup.add(seatMesh);

  group.add(seatGroup);

  // 4. Sculpted curved rear Y-spine & lumbar support (sleek dark graphite matching reference)
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, seatY - 0.05, 0.09),
    new THREE.Vector3(0, seatY - 0.03, 0.24),
    new THREE.Vector3(0, seatY + 0.12, 0.27),
    new THREE.Vector3(0, seatY + 0.3, 0.285),
  ]);
  const spineTube = new THREE.Mesh(
    new THREE.TubeGeometry(spineCurve, 18, 0.015, 10, false),
    materials.chairFrameGraphite,
  );
  spineTube.castShadow = true;
  group.add(spineTube);

  // Upper Y-fork branches connecting spine to backrest frame
  for (const sx of [-1, 1]) {
    const branchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, seatY + 0.27, 0.282),
      new THREE.Vector3(sx * 0.11, seatY + 0.34, 0.278),
      new THREE.Vector3(sx * 0.18, seatY + 0.42, 0.265),
    ]);
    const branch = new THREE.Mesh(
      new THREE.TubeGeometry(branchCurve, 10, 0.011, 8, false),
      materials.chairFrameGraphite,
    );
    branch.castShadow = true;
    group.add(branch);
  }

  // Horizontal adjustable lumbar support pad
  const lumbarPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.068, 0.022),
    materials.chairArmPad,
  );
  lumbarPad.position.set(0, seatY + 0.2, 0.258);
  lumbarPad.castShadow = true;
  group.add(lumbarPad);

  // 5. Tall contoured ergonomic mesh backrest (tilted slightly back at +Z)
  const backGroup = new THREE.Group();
  backGroup.position.set(0, seatY + 0.31, 0.245);
  backGroup.rotation.x = 0.14;

  const backRingGeo = createChairRingGeometry(0.46, 0.54, 0.034, 0.022);
  const backRing = new THREE.Mesh(backRingGeo, materials.chairFrameGraphite);
  backRing.castShadow = true;
  backRing.receiveShadow = true;
  backGroup.add(backRing);

  const backMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.405, 0.48, 0.008),
    materials.chairMesh,
  );
  backMesh.position.set(0, 0, -0.002);
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  backGroup.add(backMesh);

  group.add(backGroup);

  // 6. Left & right T-shaped armrests with curved metallic brackets & soft contoured pads
  for (const sx of [-1, 1]) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.09, seatY - 0.04, 0.16),
      new THREE.Vector3(sx * 0.26, seatY - 0.01, 0.14),
      new THREE.Vector3(sx * 0.285, seatY + 0.11, 0.11),
      new THREE.Vector3(sx * 0.285, seatY + 0.195, 0.06),
    ]);
    const armSupport = new THREE.Mesh(
      new THREE.TubeGeometry(armCurve, 14, 0.014, 8, false),
      materials.polishedAluminum,
    );
    armSupport.castShadow = true;
    group.add(armSupport);

    const armPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.024, 0.25),
      materials.chairArmPad,
    );
    armPad.position.set(sx * 0.285, seatY + 0.208, 0.01);
    armPad.castShadow = true;
    armPad.receiveShadow = true;
    group.add(armPad);
  }

  // Subtle floor contact shadow disc directly beneath chair wheelbase
  const chairShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    materials.contactShadow,
  );
  chairShadow.userData.excludeFromExport = true;
  chairShadow.rotation.x = -Math.PI / 2;
  chairShadow.position.set(0, 0.004, 0);
  group.add(chairShadow);

  return group;
}

export function buildWorkstation(
  spec: WorkstationPlacement,
  materials: RoomMaterials,
): THREE.Group {
  const group = new THREE.Group();
  group.name = spec.id;

  // Desk placed against back-left wall (Z = 0.02m)
  const desk = buildSitStandDesk(spec, materials);
  desk.position.set(spec.centerX, 0, 0.02);
  group.add(desk);

  // Mid-tower PC sitting flush on floor under left side of desk (matching reference!)
  const pcTower = buildPCTower(materials, `${spec.id}_PCTower`);
  pcTower.position.set(spec.centerX - spec.deskWidth / 2 + 0.22, 0.002, 0.42);
  group.add(pcTower);

  // 27" Monitor centered on tabletop
  const monitor = buildMonitor(spec.monitorVariant, materials, `${spec.id}_Monitor`);
  monitor.position.set(spec.centerX, spec.deskHeight, 0.24);
  group.add(monitor);

  // Keyboard & Mouse in front of monitor
  const kbMouse = buildKeyboardAndMouse(materials, `${spec.id}_Peripherals`);
  kbMouse.position.set(spec.centerX + 0.02, spec.deskHeight, 0.52);
  group.add(kbMouse);

  // Ergonomic Mesh Office Chair positioned in front of desk (facing -Z toward desk, with subtle natural angle)
  const chair = buildErgonomicChair(materials, `${spec.id}_ErgonomicChair`);
  chair.position.set(spec.centerX + spec.chairOffsetX, 0.002, spec.chairZ);
  chair.rotation.y = spec.chairYaw;
  group.add(chair);

  // Soft floor contact shadow beneath desk & PC tower for realistic studio grounding
  const deskShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.deskWidth * 1.06, spec.deskDepth * 1.1),
    materials.contactShadow,
  );
  deskShadow.userData.excludeFromExport = true;
  deskShadow.rotation.x = -Math.PI / 2;
  deskShadow.position.set(spec.centerX, 0.004, 0.38);
  group.add(deskShadow);

  return group;
}
