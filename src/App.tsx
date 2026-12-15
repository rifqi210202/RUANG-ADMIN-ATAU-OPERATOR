import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  ROOM_DIMS,
  type CameraPresetId,
  type LightingPresetId,
} from './scene/roomSpec';
import type { GlbExportResult } from './scene/glbExporter';
import {
  RoomViewport,
  type RoomViewportHandle,
  type SceneSummary,
} from './components/RoomViewport';
import { ControlDock } from './components/ControlDock';

const REFERENCE_IMAGE_PATH = '/assets/aistudio/1797314974278_5863d100.jpg';

export default function App() {
  const viewportRef = useRef<RoomViewportHandle | null>(null);

  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('reference');
  const [lightingPreset, setLightingPreset] = useState<LightingPresetId>('daylight');
  const [showDimensions, setShowDimensions] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [sceneSummary, setSceneSummary] = useState<SceneSummary | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [lastExport, setLastExport] = useState<GlbExportResult | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [refImgError, setRefImgError] = useState(false);

  // Keyboard shortcut 'H' to collapse/expand controls cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && showReference) {
        setShowReference(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showReference]);

  const handleSelectCamera = useCallback((presetId: CameraPresetId) => {
    setCameraPreset(presetId);
    viewportRef.current?.applyCameraPreset(presetId);
  }, []);

  const handleExportGlb = useCallback(async () => {
    if (!viewportRef.current || isExporting) return;
    setIsExporting(true);
    setExportError(null);
    try {
      const result = await viewportRef.current.exportGlb();
      if (!result.validGlbMagic) {
        setExportError('File GLB gagal diverifikasi.');
      } else {
        setLastExport(result);
      }
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Gagal mengekspor model GLB.',
      );
    } finally {
      setIsExporting(false);
    }
  }, [isExporting]);

  const isDark = lightingPreset === 'evening';

  return (
    <main
      className={`relative w-screen h-screen overflow-hidden select-none transition-colors duration-300 ${
        isDark ? 'bg-[#1b2230] text-slate-100' : 'bg-[#eef1f5] text-slate-900'
      }`}
    >
      {/* Full-bleed unobstructed 3D WebGL viewport */}
      <RoomViewport
        ref={viewportRef}
        cameraPreset={cameraPreset}
        lightingPreset={lightingPreset}
        showDimensions={showDimensions}
        onSceneReady={setSceneSummary}
      />

      {/* Minimal top-left title & unboxed real-world metric metadata */}
      <header className="pointer-events-none fixed left-5 top-4 z-10 max-w-[calc(100vw-2.5rem)]">
        <h1
          className={`text-base sm:text-lg font-semibold tracking-tight leading-snug ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}
        >
          Ruangan Operator 3D
        </h1>
        <p
          className={`mt-0.5 text-xs font-mono tabular-nums ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          <span>
            {ROOM_DIMS.interiorLength.toFixed(2)} × {ROOM_DIMS.interiorWidth.toFixed(2)} ×{' '}
            {ROOM_DIMS.wallHeight.toFixed(2)} m
          </span>
          <span aria-hidden="true"> · </span>
          <span>Skala 1:1</span>
          {sceneSummary && (
            <>
              <span aria-hidden="true"> · </span>
              <span>{sceneSummary.meshCount} objek</span>
            </>
          )}
        </p>
      </header>

      {/* Optional dismissible reference comparison card (only visible when requested) */}
      {showReference && (
        <aside
          aria-label="Gambar referensi asli"
          className={`fixed left-5 bottom-28 sm:bottom-24 z-20 w-72 sm:w-80 overflow-hidden rounded-xl border shadow-xl ${
            isDark
              ? 'border-slate-700 bg-slate-900/95 text-slate-100'
              : 'border-slate-200 bg-white/95 text-slate-900'
          }`}
        >
          <div
            className={`flex items-center justify-between border-b px-3 py-2 ${
              isDark ? 'border-slate-800' : 'border-slate-100'
            }`}
          >
            <span className="text-xs font-semibold">Mockup Referensi Asli</span>
            <button
              type="button"
              onClick={() => setShowReference(false)}
              aria-label="Tutup gambar referensi"
              className={`rounded-md p-1 transition-colors focus-visible:outline-2 focus-visible:outline-slate-900 ${
                isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
              }`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="p-2">
            {!refImgError ? (
              <img
                src={REFERENCE_IMAGE_PATH}
                alt="Mockup ruangan operator dan admin referensi"
                referrerPolicy="no-referrer"
                onError={() => setRefImgError(true)}
                className="w-full h-auto rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-44 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-500">
                Gambar referensi tidak dapat dimuat
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Unified collapsible bottom control dock */}
      <ControlDock
        cameraPreset={cameraPreset}
        onSelectCamera={handleSelectCamera}
        lightingPreset={lightingPreset}
        onSelectLighting={setLightingPreset}
        showDimensions={showDimensions}
        onToggleDimensions={() => setShowDimensions((v) => !v)}
        showReference={showReference}
        onToggleReference={() => setShowReference((v) => !v)}
        isExporting={isExporting}
        lastExport={lastExport}
        exportError={exportError}
        onExportGlb={handleExportGlb}
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((v) => !v)}
      />
    </main>
  );
}
