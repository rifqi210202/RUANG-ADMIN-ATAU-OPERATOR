import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROOM_DIMS,
  WORKSTATIONS,
  FRONT_DOORWAY,
  BACK_DOOR,
  ACOUSTIC_GRID,
  WHITEBOARD_SPEC,
  AC_UNIT_SPEC,
  CAMERA_PRESETS,
  LIGHTING_PRESETS,
  getExteriorFootprint,
  getFurnitureFootprints,
  footprintsOverlap,
  isWithinRoomInterior,
  formatBytes,
} from './roomSpec';

test('room dimensions match realistic architectural metric scale', () => {
  assert.ok(ROOM_DIMS.interiorLength >= 4.2 && ROOM_DIMS.interiorLength <= 5.2);
  assert.ok(ROOM_DIMS.interiorWidth >= 2.5 && ROOM_DIMS.interiorWidth <= 3.2);
  assert.ok(ROOM_DIMS.wallHeight >= 2.6 && ROOM_DIMS.wallHeight <= 3.0);
  assert.equal(ROOM_DIMS.tileSize, 0.6);

  const ext = getExteriorFootprint();
  assert.equal(ext.length, 4.96);
  assert.equal(ext.width, 3.16);
  assert.equal(ext.totalHeight, 2.96);
});

test('all furniture footprints stay inside room interior and never overlap each other', () => {
  const footprints = getFurnitureFootprints();
  assert.equal(footprints.length, 5);

  for (const fp of footprints) {
    assert.equal(
      isWithinRoomInterior(fp),
      true,
      `Footprint ${fp.id} should stay within room interior bounds`,
    );
  }

  for (let i = 0; i < footprints.length; i++) {
    for (let j = i + 1; j < footprints.length; j++) {
      assert.equal(
        footprintsOverlap(footprints[i], footprints[j]),
        false,
        `Footprints ${footprints[i].id} and ${footprints[j].id} must not overlap`,
      );
    }
  }
});

test('ergonomic desk height and doorway widths satisfy real-world standards', () => {
  for (const ws of WORKSTATIONS) {
    assert.ok(ws.deskHeight >= 0.72 && ws.deskHeight <= 0.76);
    assert.ok(ws.deskWidth >= 1.2 && ws.deskWidth <= 1.6);
    assert.ok(ws.deskDepth >= 0.65 && ws.deskDepth <= 0.8);
  }
  assert.equal(Number((FRONT_DOORWAY.maxX - FRONT_DOORWAY.minX).toFixed(2)), FRONT_DOORWAY.width);
  assert.ok(FRONT_DOORWAY.width >= 0.85 && FRONT_DOORWAY.width <= 1.0);
  assert.ok(BACK_DOOR.width >= 0.8 && BACK_DOOR.height >= 2.0);
});

test('wall-mounted panels, whiteboard, and AC unit fit cleanly below wall top', () => {
  const acousticTop =
    ACOUSTIC_GRID.bottomY +
    ACOUSTIC_GRID.rows * ACOUSTIC_GRID.tileHeight +
    (ACOUSTIC_GRID.rows - 1) * ACOUSTIC_GRID.gap;
  assert.ok(acousticTop < ROOM_DIMS.wallHeight - 0.5);

  assert.ok(WHITEBOARD_SPEC.centerX + WHITEBOARD_SPEC.width / 2 < ROOM_DIMS.interiorLength - 0.15);
  assert.ok(AC_UNIT_SPEC.centerY + AC_UNIT_SPEC.height / 2 < ROOM_DIMS.wallHeight - 0.2);
  assert.ok(AC_UNIT_SPEC.centerY - AC_UNIT_SPEC.height / 2 > acousticTop + 0.1);
});

test('camera and lighting presets are complete and byte formatting works', () => {
  assert.equal(CAMERA_PRESETS.length, 4);
  assert.equal(LIGHTING_PRESETS.length, 2);
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(2 * 1024 * 1024), '2.00 MB');
});
