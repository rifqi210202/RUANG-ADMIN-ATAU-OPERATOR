import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

export interface GlbExportResult {
  filename: string;
  byteLength: number;
  meshCount: number;
  triangleCount: number;
  dimensionsMeters: { x: number; y: number; z: number };
  validGlbMagic: boolean;
}

export function inspectSceneMetrics(root: THREE.Object3D): {
  meshCount: number;
  triangleCount: number;
  dimensionsMeters: { x: number; y: number; z: number };
} {
  let meshCount = 0;
  let triangleCount = 0;

  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && !obj.userData.excludeFromExport) {
      meshCount += 1;
      const geo = obj.geometry;
      if (geo.index) {
        triangleCount += Math.floor(geo.index.count / 3);
      } else if (geo.attributes.position) {
        triangleCount += Math.floor(geo.attributes.position.count / 3);
      }
    }
  });

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);

  return {
    meshCount,
    triangleCount,
    dimensionsMeters: {
      x: Number(size.x.toFixed(2)),
      y: Number(size.y.toFixed(2)),
      z: Number(size.z.toFixed(2)),
    },
  };
}

export async function exportRoomToGlb(
  roomGroup: THREE.Group,
  filename = 'ruangan-operator-3d.glb',
): Promise<GlbExportResult> {
  const exporter = new GLTFExporter();
  const metrics = inspectSceneMetrics(roomGroup);

  // Temporarily hide viewport-only contact shadow helpers so exported GLB is 100% pure 3D geometry
  const hiddenHelpers: THREE.Object3D[] = [];
  roomGroup.traverse((obj) => {
    if (obj.userData.excludeFromExport && obj.visible) {
      obj.visible = false;
      hiddenHelpers.push(obj);
    }
  });

  let arrayBuffer: ArrayBuffer;
  try {
    arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      exporter.parse(
        roomGroup,
        (result) => {
          if (result instanceof ArrayBuffer) {
            resolve(result);
          } else {
            reject(new Error('GLTFExporter tidak mengembalikan buffer biner GLB.'));
          }
        },
        (error) => {
          reject(error instanceof Error ? error : new Error(String(error)));
        },
        {
          binary: true,
          onlyVisible: true,
          includeCustomExtensions: false,
        },
      );
    });
  } finally {
    hiddenHelpers.forEach((obj) => {
      obj.visible = true;
    });
  }

  // Verify glTF 2.0 binary header ("glTF" = 0x46546C67 little-endian)
  const headerView = new DataView(arrayBuffer, 0, Math.min(12, arrayBuffer.byteLength));
  const validGlbMagic =
    arrayBuffer.byteLength >= 12 && headerView.getUint32(0, true) === 0x46546c67;

  const blob = new Blob([arrayBuffer], { type: 'model/gltf-binary' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);

  return {
    filename,
    byteLength: arrayBuffer.byteLength,
    meshCount: metrics.meshCount,
    triangleCount: metrics.triangleCount,
    dimensionsMeters: metrics.dimensionsMeters,
    validGlbMagic,
  };
}
