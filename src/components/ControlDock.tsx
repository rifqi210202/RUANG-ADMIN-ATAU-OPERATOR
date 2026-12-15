import {
  Camera,
  ChevronDown,
  ChevronUp,
  Download,
  Image as ImageIcon,
  Ruler,
  Sun,
  Moon,
  Check,
  Loader2,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  LIGHTING_PRESETS,
  formatBytes,
  type CameraPresetId,
  type LightingPresetId,
} from '../scene/roomSpec';
import type { GlbExportResult } from '../scene/glbExporter';

interface ControlDockProps {
  cameraPreset: CameraPresetId;
  onSelectCamera: (id: CameraPresetId) => void;
  lightingPreset: LightingPresetId;
  onSelectLighting: (id: LightingPresetId) => void;
  showDimensions: boolean;
  onToggleDimensions: () => void;
  showReference: boolean;
  onToggleReference: () => void;
  isExporting: boolean;
  lastExport: GlbExportResult | null;
  exportError: string | null;
  onExportGlb: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export function ControlDock({
  cameraPreset,
  onSelectCamera,
  lightingPreset,
  onSelectLighting,
  showDimensions,
  onToggleDimensions,
  showReference,
  onToggleReference,
  isExporting,
  lastExport,
  exportError,
  onExportGlb,
  collapsed,
  onToggleCollapsed,
}: ControlDockProps) {
  const isDark = lightingPreset === 'evening';

  const surfaceCls = isDark
    ? 'bg-slate-900/95 border-slate-700/90 text-slate-100 shadow-xl shadow-black/40'
    : 'bg-white/95 border-slate-200 text-slate-800 shadow-lg shadow-slate-900/8';

  const trackCls = isDark ? 'bg-slate-800' : 'bg-slate-100';
  const activeTabCls = isDark
    ? 'bg-slate-700 text-white shadow-sm'
    : 'bg-white text-slate-900 shadow-sm';
  const inactiveTabCls = isDark
    ? 'text-slate-300 hover:text-white'
    : 'text-slate-600 hover:text-slate-900';

  const dividerCls = isDark ? 'bg-slate-700/80' : 'bg-slate-200';

  const secondaryBtnBase = isDark
    ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
    : 'border-slate-200 text-slate-700 hover:bg-slate-100';
  const secondaryBtnActive = isDark
    ? 'border-sky-500/60 bg-sky-500/20 text-sky-200'
    : 'border-slate-900 bg-slate-900 text-white';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center px-3">
      {/* Export feedback line above dock when export completes or fails */}
      {!collapsed && (lastExport || exportError) && (
        <div
          role="status"
          data-testid="export-status"
          className={`pointer-events-auto mb-2 flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium ${
            exportError
              ? 'border-red-300 bg-red-50 text-red-800'
              : isDark
                ? 'border-emerald-700/80 bg-slate-900/95 text-emerald-300'
                : 'border-emerald-200 bg-white/95 text-emerald-800 shadow-sm'
          }`}
        >
          {exportError ? (
            <span>{exportError}</span>
          ) : lastExport ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">
                {lastExport.filename} ({formatBytes(lastExport.byteLength)}) · {lastExport.meshCount} mesh ·{' '}
                {lastExport.dimensionsMeters.x}×{lastExport.dimensionsMeters.z}×{lastExport.dimensionsMeters.y} m
              </span>
            </>
          ) : null}
        </div>
      )}

      {/* Collapse / Expand toggle tab attached to top edge of bottom dock */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Tampilkan kontrol tampilan 3D' : 'Sembunyikan kontrol tampilan 3D'}
        className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg rounded-b-md border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${surfaceCls}`}
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tampilkan Kontrol</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sembunyikan</span>
          </>
        )}
      </button>

      {/* Main unified horizontal dock */}
      <div
        className={`pointer-events-auto w-full max-w-[1040px] rounded-xl border px-2.5 py-2 transition-all duration-200 ${surfaceCls} ${
          collapsed ? 'pointer-events-none translate-y-24 opacity-0 h-0 overflow-hidden p-0 border-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
          {/* Camera presets */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
            <Camera
              className={`h-3.5 w-3.5 shrink-0 ml-0.5 hidden sm:block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
              aria-hidden="true"
            />
            <div
              role="group"
              aria-label="Sudut kamera"
              className={`inline-flex items-center gap-0.5 rounded-lg p-0.5 ${trackCls}`}
            >
              {CAMERA_PRESETS.map((preset) => {
                const active = cameraPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectCamera(preset.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      active ? activeTabCls : inactiveTabCls
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`hidden lg:block h-6 w-px shrink-0 ${dividerCls}`} aria-hidden="true" />

          {/* Lighting presets */}
          <div
            role="group"
            aria-label="Pencahayaan ruangan"
            className={`inline-flex items-center gap-0.5 rounded-lg p-0.5 shrink-0 ${trackCls}`}
          >
            {LIGHTING_PRESETS.map((preset) => {
              const active = lightingPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectLighting(preset.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active ? activeTabCls : inactiveTabCls
                  }`}
                >
                  {preset.id === 'daylight' ? (
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          <div className={`hidden lg:block h-6 w-px shrink-0 ${dividerCls}`} aria-hidden="true" />

          {/* Utility toggles + Primary GLB Export CTA */}
          <div className="flex items-center gap-1.5 ml-auto shrink-0">
            <button
              type="button"
              aria-pressed={showDimensions}
              onClick={onToggleDimensions}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900 ${
                showDimensions ? secondaryBtnActive : secondaryBtnBase
              }`}
            >
              <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Skala 1:1</span>
            </button>

            <button
              type="button"
              aria-pressed={showReference}
              onClick={onToggleReference}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900 ${
                showReference ? secondaryBtnActive : secondaryBtnBase
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lihat Referensi</span>
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={onExportGlb}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-60 ${
                isDark
                  ? 'bg-sky-500 text-slate-950 hover:bg-sky-400'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              {isExporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isExporting ? 'Mengekspor...' : 'Unduh .GLB'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
