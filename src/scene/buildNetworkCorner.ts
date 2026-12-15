import * as THREE from 'three';
import { NETWORK_TABLE } from './roomSpec';
import type { RoomMaterials } from './materials';

function buildUtilityTable(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'NetworkUtilityTable';

  const { depthX: D, widthZ: W, height: H } = NETWORK_TABLE;
  const legSize = 0.034;
  const topThick = 0.026;
  const lowerShelfY = 0.21;

  // Top laminate surface
  const topShelf = new THREE.Mesh(
    new THREE.BoxGeometry(D, topThick, W),
    materials.tableTopGray,
  );
  topShelf.position.set(0, H - topThick / 2, 0);
  topShelf.castShadow = true;
  topShelf.receiveShadow = true;
  group.add(topShelf);

  // Lower storage shelf
  const lowerShelf = new THREE.Mesh(
    new THREE.BoxGeometry(D - 0.05, 0.022, W - 0.05),
    materials.tableTopGray,
  );
  lowerShelf.position.set(0, lowerShelfY, 0);
  lowerShelf.castShadow = true;
  lowerShelf.receiveShadow = true;
  group.add(lowerShelf);

  // 4 tubular square steel legs with black rubber glides touching Y = 0
  const legGeo = new THREE.BoxGeometry(legSize, H - topThick - 0.008, legSize);
  const glideGeo = new THREE.BoxGeometry(legSize + 0.004, 0.01, legSize + 0.004);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lx = sx * (D / 2 - legSize / 2 - 0.018);
      const lz = sz * (W / 2 - legSize / 2 - 0.018);

      const leg = new THREE.Mesh(legGeo, materials.tableFrameGray);
      leg.position.set(lx, 0.008 + (H - topThick - 0.008) / 2, lz);
      leg.castShadow = true;
      leg.receiveShadow = true;
      group.add(leg);

      const glide = new THREE.Mesh(glideGeo, materials.chairCasterBlack);
      glide.position.set(lx, 0.005, lz);
      group.add(glide);
    }
  }

  // Steel perimeter apron bars beneath tabletop
  const apronLongGeo = new THREE.BoxGeometry(0.024, 0.036, W - 0.07);
  for (const sx of [-1, 1]) {
    const bar = new THREE.Mesh(apronLongGeo, materials.tableFrameGray);
    bar.position.set(sx * (D / 2 - 0.035), H - topThick - 0.018, 0);
    group.add(bar);
  }
  const apronShortGeo = new THREE.BoxGeometry(D - 0.07, 0.036, 0.024);
  for (const sz of [-1, 1]) {
    const bar = new THREE.Mesh(apronShortGeo, materials.tableFrameGray);
    bar.position.set(0, H - topThick - 0.018, sz * (W / 2 - 0.035));
    group.add(bar);
  }

  return group;
}

function buildMiniServerUPS(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'TowerUPS_MiniServer';

  const w = 0.28; // X depth
  const h = 0.34; // Y height
  const d = 0.145; // Z width

  // Main vertical black chassis
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    materials.networkBlack,
  );
  body.position.set(0, h / 2 + 0.006, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Subtle curved top lid cap
  const topCap = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.012, 0.014, d - 0.012),
    materials.pcChassisBlack,
  );
  topCap.position.set(0, h + 0.012, 0);
  group.add(topCap);

  // Rubber base feet
  const footGeo = new THREE.BoxGeometry(0.03, 0.008, d - 0.02);
  for (const sx of [-1, 1]) {
    const f = new THREE.Mesh(footGeo, materials.chairCasterBlack);
    f.position.set(sx * (w / 2 - 0.035), 0.004, 0);
    group.add(f);
  }

  // Front ventilation ribs (facing -X into the room)
  const ribGeo = new THREE.BoxGeometry(0.006, 0.008, d - 0.036);
  for (let i = 0; i < 10; i++) {
    const rib = new THREE.Mesh(ribGeo, materials.pcFrontVent);
    rib.position.set(-w / 2 - 0.002, 0.065 + i * 0.024, 0.01);
    group.add(rib);
  }

  // Vertical green LED status column on front-left edge (matching reference!)
  const ledGeo = new THREE.BoxGeometry(0.006, 0.012, 0.008);
  for (let i = 0; i < 6; i++) {
    const led = new THREE.Mesh(
      ledGeo,
      i === 5 ? materials.ledAmber : materials.ledGreen,
    );
    led.position.set(-w / 2 - 0.003, 0.09 + i * 0.026, -d / 2 + 0.022);
    group.add(led);
  }

  return group;
}

function buildEnterpriseRouter(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'EnterpriseWiFiRouter';

  const dX = 0.22; // depth along X
  const h = 0.052;
  const wZ = 0.3; // width along Z

  // Tapered matte-black trapezoidal body
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(dX, h * 0.55, wZ),
    materials.networkBlack,
  );
  base.position.set(0, h * 0.28 + 0.005, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const topDeck = new THREE.Mesh(
    new THREE.BoxGeometry(dX - 0.03, h * 0.48, wZ - 0.03),
    materials.pcChassisBlack,
  );
  topDeck.position.set(0.005, h * 0.72 + 0.005, 0);
  topDeck.castShadow = true;
  group.add(topDeck);

  // Subtle top ventilation fins
  const finGeo = new THREE.BoxGeometry(dX - 0.07, 0.005, 0.008);
  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(finGeo, materials.pcFrontVent);
    fin.position.set(0.005, h + 0.006, i * 0.028);
    group.add(fin);
  }

  // Row of glowing green/amber activity LEDs across front-left bevel (facing -X)
  const ledGeo = new THREE.BoxGeometry(0.008, 0.007, 0.011);
  for (let i = 0; i < 8; i++) {
    const lz = -wZ / 2 + 0.055 + i * 0.026;
    const led = new THREE.Mesh(
      ledGeo,
      i === 6 ? materials.ledAmber : materials.ledGreen,
    );
    led.position.set(-dX / 2 - 0.002, 0.024, lz);
    group.add(led);
  }

  // 3 articulated vertical black dipole antennas along rear edge (+X side)
  const antennaZPositions = [-0.11, 0, 0.11];
  const antTiltZ = [-0.08, 0, 0.08];
  const mastGeo = new THREE.CylinderGeometry(0.005, 0.007, 0.22, 10);
  const hingeGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.022, 10);

  antennaZPositions.forEach((az, idx) => {
    const antGroup = new THREE.Group();
    antGroup.position.set(dX / 2 - 0.012, 0.032, az);
    antGroup.rotation.x = antTiltZ[idx];
    antGroup.rotation.z = -0.06;

    const hinge = new THREE.Mesh(hingeGeo, materials.chairCasterBlack);
    antGroup.add(hinge);

    const mast = new THREE.Mesh(mastGeo, materials.networkBlack);
    mast.position.set(0, 0.115, 0);
    mast.castShadow = true;
    antGroup.add(mast);

    group.add(antGroup);
  });

  return group;
}

export function buildNetworkCorner(materials: RoomMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'NetworkCorner';

  const table = buildUtilityTable(materials);
  table.position.set(NETWORK_TABLE.centerX, 0.002, NETWORK_TABLE.centerZ);
  group.add(table);

  const tableTopY = NETWORK_TABLE.height + 0.002;

  // UPS / Mini-Server on left side of table (lower Z)
  const ups = buildMiniServerUPS(materials);
  ups.position.set(NETWORK_TABLE.centerX - 0.02, tableTopY, NETWORK_TABLE.centerZ - 0.31);
  group.add(ups);

  // Enterprise Wi-Fi Router on right side of table (higher Z)
  const router = buildEnterpriseRouter(materials);
  router.position.set(NETWORK_TABLE.centerX - 0.02, tableTopY, NETWORK_TABLE.centerZ + 0.24);
  router.rotation.y = 0.08;
  group.add(router);

  // Yellow Cat6 Ethernet patch cable looping cleanly from UPS rear to Router rear (as in reference!)
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(NETWORK_TABLE.centerX + 0.11, tableTopY + 0.085, NETWORK_TABLE.centerZ - 0.31),
    new THREE.Vector3(NETWORK_TABLE.centerX + 0.19, tableTopY + 0.055, NETWORK_TABLE.centerZ - 0.22),
    new THREE.Vector3(NETWORK_TABLE.centerX + 0.18, tableTopY + 0.012, NETWORK_TABLE.centerZ - 0.04),
    new THREE.Vector3(NETWORK_TABLE.centerX + 0.16, tableTopY + 0.022, NETWORK_TABLE.centerZ + 0.15),
    new THREE.Vector3(NETWORK_TABLE.centerX + 0.09, tableTopY + 0.026, NETWORK_TABLE.centerZ + 0.22),
  ]);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(cableCurve, 24, 0.005, 8, false),
    materials.ethernetYellow,
  );
  cable.name = 'EthernetPatchCableYellow';
  cable.castShadow = true;
  group.add(cable);

  // Soft floor contact shadow beneath utility table
  const tableShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(NETWORK_TABLE.depthX * 1.25, NETWORK_TABLE.widthZ * 1.12),
    materials.contactShadow,
  );
  tableShadow.userData.excludeFromExport = true;
  tableShadow.rotation.x = -Math.PI / 2;
  tableShadow.position.set(NETWORK_TABLE.centerX, 0.004, NETWORK_TABLE.centerZ);
  group.add(tableShadow);

  return group;
}
