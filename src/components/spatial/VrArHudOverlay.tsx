import React from 'react';
import { Hospital } from '../../data/hospitals';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Building2,
  Calendar,
  Compass,
  X,
} from 'lucide-react';

interface VrArHudOverlayProps {
  activeHospital: Hospital;
  hospitals: Hospital[];
  attitude: { pitch: number; yaw: number };
  onSelectHospital: (hospitalId: string) => void;
  onInspectHospital: (hospital: Hospital) => void;
  onBookHospital: (hospital: Hospital) => void;
  onCloseHud: () => void;
}

export const VrArHudOverlay: React.FC<VrArHudOverlayProps> = ({
  activeHospital,
  hospitals,
  attitude,
  onSelectHospital,
  onInspectHospital,
  onBookHospital,
  onCloseHud,
}) => {
  const currentIdx = Math.max(
    0,
    hospitals.findIndex((h) => h.id === activeHospital.id)
  );
  const totalCount = hospitals.length || 1;

  const handleStep = (delta: number) => {
    if (hospitals.length === 0) return;
    const nextIdx = (currentIdx + delta + hospitals.length) % hospitals.length;
    onSelectHospital(hospitals[nextIdx].id);
  };

  const latDir = activeHospital.coordinates.lat >= 0 ? 'N' : 'S';
  const lngDir = activeHospital.coordinates.lng >= 0 ? 'E' : 'W';
  const bearingDeg = Math.round(((activeHospital.coordinates.lng + 180) / 360) * 360);

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[35] rounded-xl overflow-hidden select-none"
      aria-label="VR/AR 元宇宙抬头显示交互层"
    >
      {/* High-contrast visor edge frame & subtle optical grid vignette */}
      <div
        className="absolute inset-0 rounded-xl ring-2 ring-cyan-400/75"
        style={{
          boxShadow: 'inset 0 0 42px rgba(2, 6, 23, 0.72)',
        }}
      />

      {/* Four Corner High-Contrast Optical Framing Brackets */}
      <div className="absolute top-2.5 left-2.5 w-6 h-6 border-t-2 border-l-2 border-cyan-300" />
      <div className="absolute top-2.5 right-2.5 w-6 h-6 border-t-2 border-r-2 border-cyan-300" />
      <div className="absolute bottom-2.5 left-2.5 w-6 h-6 border-b-2 border-l-2 border-cyan-300" />
      <div className="absolute bottom-2.5 right-2.5 w-6 h-6 border-b-2 border-r-2 border-cyan-300" />

      {/* Center Subtle Optical Calibration Reticle (Non-obstructive) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-45">
        <div
          className="w-28 h-28 rounded-full border border-dashed border-cyan-300/60 flex items-center justify-center transition-transform duration-150"
          style={{
            transform: `translate(${(attitude.yaw * 0.6).toFixed(1)}px, ${(attitude.pitch * -0.5).toFixed(1)}px)`,
          }}
        >
          <Crosshair className="w-5 h-5 text-cyan-300" />
        </div>
      </div>

      {/* Top Center: Compass Bearing & Sequential Hub Stepper */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 pointer-events-auto flex items-center gap-1.5 bg-slate-950/92 border border-cyan-400/70 rounded-lg px-2 py-1 shadow-lg">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          className="cursor-pointer p-1 rounded hover:bg-cyan-500/20 text-cyan-200 hover:text-white transition-colors"
          title="锁定上一医疗枢纽"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-2 px-1.5 text-[11px] font-mono tabular-nums text-white whitespace-nowrap">
          <Compass className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
          <span className="text-cyan-300 font-bold">
            HDG {String(bearingDeg).padStart(3, '0')}°
          </span>
          <span className="text-slate-500" aria-hidden="true">|</span>
          <span className="text-slate-100 font-semibold">
            枢纽 {currentIdx + 1}/{totalCount}
          </span>
          <span className="text-slate-500 hidden sm:inline" aria-hidden="true">|</span>
          <span className="text-amber-300 hidden sm:inline">
            {activeHospital.regionLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleStep(1)}
          className="cursor-pointer p-1 rounded hover:bg-cyan-500/20 text-cyan-200 hover:text-white transition-colors"
          title="锁定下一医疗枢纽"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-4 bg-slate-700 mx-0.5" />

        <button
          type="button"
          onClick={onCloseHud}
          className="cursor-pointer p-1 rounded hover:bg-rose-500/25 text-slate-300 hover:text-white transition-colors"
          title="退出 VR/AR 抬头显示"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bottom Left: High-Contrast Target Lock Telemetry Panel */}
      <div className="absolute bottom-3 left-3 max-w-[290px] sm:max-w-xs pointer-events-auto bg-slate-950/94 border border-cyan-400/75 rounded-xl p-3 shadow-xl space-y-2 text-white">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums text-cyan-300 border-b border-slate-800 pb-1.5">
          <span className="font-bold tracking-wide">目标坐标锁定 · HUD</span>
          <span>
            {Math.abs(activeHospital.coordinates.lat).toFixed(2)}°{latDir}{' '}
            {Math.abs(activeHospital.coordinates.lng).toFixed(2)}°{lngDir}
          </span>
        </div>

        <div>
          <div className="text-xs font-bold text-white leading-snug truncate">
            {activeHospital.name}
          </div>
          <div className="text-[11px] text-slate-300 truncate mt-0.5">
            {activeHospital.department.name}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums pt-0.5">
          <div className="bg-slate-900 border border-slate-800 rounded-md px-2 py-1">
            <span className="text-[10px] text-slate-400 block">表观逆转均值</span>
            <span className="text-emerald-300 font-bold">
              {activeHospital.metrics.bioAgeDeltaAvg} 岁
            </span>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-md px-2 py-1">
            <span className="text-[10px] text-slate-400 block">临床试验阶段</span>
            <span className="text-cyan-200 font-bold truncate block">
              {activeHospital.metrics.clinicalTrialPhase}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => onInspectHospital(activeHospital)}
            className="cursor-pointer flex-1 py-1.5 px-2.5 rounded-md bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-[11px] font-bold transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
          >
            <Building2 className="w-3 h-3" />
            <span>3D 院内全景</span>
          </button>
          <button
            type="button"
            onClick={() => onBookHospital(activeHospital)}
            className="cursor-pointer py-1.5 px-2.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 text-[11px] font-semibold transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
          >
            <Calendar className="w-3 h-3" />
            <span>预约分诊</span>
          </button>
        </div>
      </div>

      {/* Bottom Right: High-Contrast Visor Attitude & Optical Readout */}
      <div className="hidden sm:flex flex-col items-end gap-1 absolute bottom-3 right-3 bg-slate-950/92 border border-cyan-400/60 rounded-lg px-3 py-2 text-[11px] font-mono tabular-nums text-cyan-200 shadow-lg">
        <div className="flex items-center gap-3">
          <span>
            PITCH{' '}
            <strong className="text-white">
              {attitude.pitch >= 0 ? '+' : ''}
              {attitude.pitch.toFixed(1)}°
            </strong>
          </span>
          <span className="text-slate-600">|</span>
          <span>
            YAW{' '}
            <strong className="text-white">
              {attitude.yaw >= 0 ? '+' : ''}
              {attitude.yaw.toFixed(1)}°
            </strong>
          </span>
        </div>
        <div className="text-[10px] text-slate-300">
          靶点: {activeHospital.epigeneticMechanism.target}
        </div>
      </div>
    </div>
  );
};
