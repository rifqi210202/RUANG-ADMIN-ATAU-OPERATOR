import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ROOM_DIMS,
  WORKSTATIONS,
  getCameraPreset,
  getLightingPreset,
  type CameraPresetId,
  type LightingPresetId,
} from '../scene/roomSpec';
import { createProceduralTextures } from '../scene/textures';
import { createRoomMaterials } from '../scene/materials';
import { buildArchitecture } from '../scene/buildArchitecture';
import { buildWorkstation } from '../scene/buildWorkstation';
import { buildNetworkCorner } from '../scene/buildNetworkCorner';
import { buildDimensionGuides } from '../scene/buildDimensions';
import {
  exportRoomToGlb,
  inspectSceneMetrics,
  type GlbExportResult,
} from '../scene/glbExporter';

export interface SceneSummary {
  meshCount: number;
  triangleCount: number;
  dimensionsMeters: { x: number; y: number; z: number };
}

export interface RoomViewportHandle {
  exportGlb: () => Promise<GlbExportResult>;
  applyCameraPreset: (presetId: CameraPresetId) => void;
}

interface RoomViewportProps {
  cameraPreset: CameraPresetId;
  lightingPreset: LightingPresetId;
  showDimensions: boolean;
  onSceneReady?: (summary: SceneSummary) => void;
}

const _targetCamPos = new THREE.Vector3();
const _targetControlsLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const RoomViewport = forwardRef<RoomViewportHandle, RoomViewportProps>(
  function RoomViewport(
    { cameraPreset, lightingPreset, showDimensions, onSceneReady },
    ref,
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextError, setContextError] = useState<string | null>(null);
    const [isReady, setIsReady] = useState(false);

    const onSceneReadyRef = useRef(onSceneReady);
    onSceneReadyRef.current = onSceneReady;

    const apiRef = useRef<{
      roomGroup: THREE.Group | null;
      dimensionsGroup: THREE.Group | null;
      applyLighting: ((presetId: LightingPresetId) => void) | null;
      moveToPreset: ((presetId: CameraPresetId, instant?: boolean) => void) | null;
      requestRender: (() => void) | null;
    }>({
      roomGroup: null,
      dimensionsGroup: null,
      applyLighting: null,
      moveToPreset: null,
      requestRender: null,
    });

    useImperativeHandle(
      ref,
      () => ({
        exportGlb: async () => {
          const group = apiRef.current.roomGroup;
          if (!group) {
            throw new Error('Model 3D belum siap untuk diekspor.');
          }
          return exportRoomToGlb(group, 'ruangan-operator-3d.glb');
        },
        applyCameraPreset: (presetId: CameraPresetId) => {
          apiRef.current.moveToPreset?.(presetId, false);
        },
      }),
      [],
    );

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        });
      } catch {
        setContextError('WebGL tidak tersedia di peramban ini.');
        return;
      }

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Scene & Studio Environment Map (PMREM RoomEnvironment on every device)
      const scene = new THREE.Scene();
      const initLight = getLightingPreset('daylight');
      scene.background = new THREE.Color(initLight.backgroundHex);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = initLight.envIntensity;
      pmremGenerator.dispose();

      // Camera configured to match reference cutaway axonometric perspective
      const initCam = getCameraPreset('reference');
      const camera = new THREE.PerspectiveCamera(
        initCam.fov,
        width / height,
        0.05,
        100,
      );
      camera.position.set(...initCam.position);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...initCam.target);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.08;
      controls.minDistance = 1.6;
      controls.maxDistance = 16;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.update();

      // Procedural Textures & Calibrated PBR Materials
      const maxAniso = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
      const tileRepeatX = ROOM_DIMS.interiorLength / ROOM_DIMS.tileSize;
      const tileRepeatY = ROOM_DIMS.interiorWidth / ROOM_DIMS.tileSize;
      const textures = createProceduralTextures(maxAniso, tileRepeatX, tileRepeatY);
      const materials = createRoomMaterials(textures);

      // Build Exportable 1:1 Metric Room Group (1 unit = 1 meter)
      const roomGroup = new THREE.Group();
      roomGroup.name = 'OperatorAdminRoom_1to1_Meters';

      const architecture = buildArchitecture(materials);
      roomGroup.add(architecture);

      for (const ws of WORKSTATIONS) {
        roomGroup.add(buildWorkstation(ws, materials));
      }

      const networkCorner = buildNetworkCorner(materials);
      roomGroup.add(networkCorner);

      scene.add(roomGroup);

      // Soft studio cyclorama contact shadow plane beneath cutaway block (outside exportable roomGroup)
      const studioShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(7.6, 5.8),
        materials.contactShadow,
      );
      studioShadow.rotation.x = -Math.PI / 2;
      studioShadow.position.set(
        ROOM_DIMS.interiorLength / 2 + 0.15,
        -ROOM_DIMS.floorThickness - 0.008,
        ROOM_DIMS.interiorWidth / 2 + 0.12,
      );
      scene.add(studioShadow);

      // Toggleable 3D metric dimension guides (outside exportable roomGroup)
      const dimensionsGroup = buildDimensionGuides();
      dimensionsGroup.visible = false;
      scene.add(dimensionsGroup);

      // Balanced Studio Lighting Rig (warm key + cool hemisphere + soft fill + 2 LED battens)
      const hemiLight = new THREE.HemisphereLight(
        0xf5f8ff,
        0xd8d2c8,
        initLight.hemiIntensity,
      );
      hemiLight.position.set(0, 12, 0);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(
        initLight.keyColor,
        initLight.keyIntensity,
      );
      keyLight.position.set(-4.2, 9.2, 5.8);
      keyLight.target.position.set(2.3, 0.6, 1.4);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -5.5;
      keyLight.shadow.camera.right = 5.5;
      keyLight.shadow.camera.top = 5.5;
      keyLight.shadow.camera.bottom = -5.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.022;
      scene.add(keyLight);
      scene.add(keyLight.target);

      const fillLight = new THREE.DirectionalLight(0xe6effc, initLight.fillIntensity);
      fillLight.position.set(6.5, 4.8, 5.2);
      fillLight.target.position.set(2.0, 0.8, 1.2);
      scene.add(fillLight);
      scene.add(fillLight.target);

      const rimLight = new THREE.DirectionalLight(0xfff9ee, 0.16);
      rimLight.position.set(2.2, 6.0, -5.0);
      scene.add(rimLight);

      // Two warm-white ceiling LED batten PointLights directly below wall fixtures
      const battenLights: THREE.PointLight[] = [];
      for (const ws of WORKSTATIONS) {
        const pl = new THREE.PointLight(0xfffaf0, initLight.battenIntensity, 3.8, 2);
        pl.position.set(ws.centerX, 2.34, 0.24);
        scene.add(pl);
        battenLights.push(pl);
      }

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      // On-demand render scheduler with software-WebGL fence pacing
      let frameId = 0;
      let renderBusy = false;
      let renderDirty = false;
      let disposed = false;

      let transitionActive = false;
      let targetFov = initCam.fov;
      let lastTime = performance.now();

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      function requestRender() {
        if (disposed) return;
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame((now) => {
          if (disposed) return;
          renderDirty = false;

          const dt = Math.min((now - lastTime) / 1000, 0.05);
          lastTime = now;

          let needsMoreFrames = false;

          if (transitionActive) {
            if (isSoftwareGl) {
              camera.position.copy(_targetCamPos);
              controls.target.copy(_targetControlsLook);
              camera.fov = targetFov;
              camera.updateProjectionMatrix();
              transitionActive = false;
            } else {
              const lambda = 7.5;
              camera.position.x = THREE.MathUtils.damp(
                camera.position.x,
                _targetCamPos.x,
                lambda,
                dt,
              );
              camera.position.y = THREE.MathUtils.damp(
                camera.position.y,
                _targetCamPos.y,
                lambda,
                dt,
              );
              camera.position.z = THREE.MathUtils.damp(
                camera.position.z,
                _targetCamPos.z,
                lambda,
                dt,
              );
              controls.target.x = THREE.MathUtils.damp(
                controls.target.x,
                _targetControlsLook.x,
                lambda,
                dt,
              );
              controls.target.y = THREE.MathUtils.damp(
                controls.target.y,
                _targetControlsLook.y,
                lambda,
                dt,
              );
              controls.target.z = THREE.MathUtils.damp(
                controls.target.z,
                _targetControlsLook.z,
                lambda,
                dt,
              );
              camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, lambda, dt);
              camera.updateProjectionMatrix();

              const distPos = camera.position.distanceTo(_targetCamPos);
              const distTarget = controls.target.distanceTo(_targetControlsLook);
              if (distPos < 0.008 && distTarget < 0.008 && Math.abs(camera.fov - targetFov) < 0.05) {
                camera.position.copy(_targetCamPos);
                controls.target.copy(_targetControlsLook);
                camera.fov = targetFov;
                camera.updateProjectionMatrix();
                transitionActive = false;
              } else {
                needsMoreFrames = true;
              }
            }
          }

          const controlsMoved = controls.update();
          if (controlsMoved && !isSoftwareGl) {
            needsMoreFrames = true;
          }

          renderer.render(scene, camera);

          const done = () => {
            renderBusy = false;
            if (!disposed && (renderDirty || needsMoreFrames)) {
              requestRender();
            }
          };
          if (isSoftwareGl) afterDraw(done);
          else done();
        });
      }

      const onControlStart = () => {
        transitionActive = false;
      };
      const onControlChange = () => {
        requestRender();
      };
      controls.addEventListener('start', onControlStart);
      controls.addEventListener('change', onControlChange);

      const moveToPreset = (presetId: CameraPresetId, instant = false) => {
        const p = getCameraPreset(presetId);
        _targetCamPos.set(...p.position);
        _targetControlsLook.set(...p.target);
        targetFov = p.fov;
        if (instant || isSoftwareGl) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetControlsLook);
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
          transitionActive = false;
        } else {
          lastTime = performance.now();
          transitionActive = true;
        }
        requestRender();
      };

      const applyLighting = (presetId: LightingPresetId) => {
        const lp = getLightingPreset(presetId);
        scene.background = new THREE.Color(lp.backgroundHex);
        scene.environmentIntensity = lp.envIntensity;
        keyLight.intensity = lp.keyIntensity;
        keyLight.color.set(lp.keyColor);
        fillLight.intensity = lp.fillIntensity;
        hemiLight.intensity = lp.hemiIntensity;
        battenLights.forEach((bl) => {
          bl.intensity = lp.battenIntensity;
        });
        materials.monitorScreenLeft.emissiveIntensity = lp.screenEmissive;
        materials.monitorScreenRight.emissiveIntensity = lp.screenEmissive;
        materials.ledDiffuser.emissiveIntensity = presetId === 'evening' ? 2.4 : 1.25;
        materials.contactShadow.opacity = presetId === 'evening' ? 0.32 : 0.65;
        renderer.toneMappingExposure = lp.exposure;
        requestRender();
      };

      apiRef.current = {
        roomGroup,
        dimensionsGroup,
        applyLighting,
        moveToPreset,
        requestRender,
      };

      // Handle WebGL context loss/restoration safely
      const onContextLost = (e: Event) => {
        e.preventDefault();
        setContextError('Konteks grafis 3D terputus sementara.');
      };
      const onContextRestored = () => {
        setContextError(null);
        requestRender();
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // Responsive container resize
      const onResize = () => {
        if (!container || disposed) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      };
      window.addEventListener('resize', onResize);

      // Notify parent of real-world scene metrics & trigger initial frame
      const metrics = inspectSceneMetrics(roomGroup);
      onSceneReadyRef.current?.(metrics);
      setIsReady(true);
      requestRender();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('resize', onResize);
        controls.removeEventListener('start', onControlStart);
        controls.removeEventListener('change', onControlChange);
        controls.dispose();
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Sprite) {
            obj.geometry?.dispose();
          }
        });
        envRT.dispose();
        materials.dispose();
        textures.dispose();
        renderer.dispose();
      };
    }, []);

    // Sync camera preset changes without tearing down WebGL
    useEffect(() => {
      apiRef.current.moveToPreset?.(cameraPreset, false);
    }, [cameraPreset]);

    // Sync lighting preset changes without tearing down WebGL
    useEffect(() => {
      apiRef.current.applyLighting?.(lightingPreset);
    }, [lightingPreset]);

    // Sync 3D real-world dimension overlay visibility
    useEffect(() => {
      if (apiRef.current.dimensionsGroup) {
        apiRef.current.dimensionsGroup.visible = showDimensions;
        apiRef.current.requestRender?.();
      }
    }, [showDimensions]);

    return (
      <div
        className="relative w-full h-full"
        data-testid="room-viewport"
        data-ready={isReady ? 'true' : 'false'}
        data-camera-preset={cameraPreset}
        data-lighting-preset={lightingPreset}
        data-dimensions={showDimensions ? 'visible' : 'hidden'}
      >
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        {contextError && (
          <div
            role="alert"
            className="absolute inset-0 flex items-center justify-center bg-[#eef1f5] p-6 text-center"
          >
            <div className="max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">{contextError}</p>
              <p className="mt-2 text-xs text-slate-600">
                Muat ulang halaman untuk memulihkan tampilan 3D ruangan operator.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  },
);
