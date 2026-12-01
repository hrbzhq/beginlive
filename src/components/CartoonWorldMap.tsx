import React, { useState, useMemo } from 'react';
import { Hospital, HOSPITALS_DATA } from '../data/hospitals';
import { LongevitySpatialCanvas, SpatialMode } from './spatial/LongevitySpatialCanvas';
import { HolographicMapLayer } from './spatial/HolographicMapLayer';
import { VrArHudOverlay } from './spatial/VrArHudOverlay';
import { TopInstitutionsModal } from './TopInstitutionsModal';
import {
  Search,
  Sparkles,
  Building2,
  ChevronRight,
  Compass,
  Layers,
  Rotate3d,
  Globe2,
  Orbit,
  Glasses,
  Box,
  ScanEye,
  ArrowUpRight,
  Video,
} from 'lucide-react';

interface CartoonWorldMapProps {
  onSelectHospital: (hospital: Hospital) => void;
  onBookHospital: (hospital: Hospital) => void;
  comparisonIds?: string[];
  onToggleCompare?: (hospitalId: string) => void;
  onGoToComparison?: () => void;
  onGoToStarshipStory?: () => void;
  onOpenOverviewVideo?: () => void;
}

type MapViewMode = 'map' | SpatialMode | 'cards' | 'diorama';

export const CartoonWorldMap: React.FC<CartoonWorldMapProps> = ({
  onSelectHospital,
  onBookHospital,
  comparisonIds = [],
  onToggleCompare,
  onGoToComparison,
  onGoToStarshipStory,
  onOpenOverviewVideo,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedTech, setSelectedTech] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeHospitalId, setActiveHospitalId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<MapViewMode>('map');
  const [holoLayerEnabled, setHoloLayerEnabled] = useState<boolean>(true);
  const [vrParallaxEnabled, setVrParallaxEnabled] = useState<boolean>(true);
  const [metaverseArcsEnabled, setMetaverseArcsEnabled] = useState<boolean>(true);
  const [vrArHudEnabled, setVrArHudEnabled] = useState<boolean>(false);
  const [isInstitutionsModalOpen, setIsInstitutionsModalOpen] = useState<boolean>(false);
  const [hudAttitude, setHudAttitude] = useState<{ pitch: number; yaw: number }>({
    pitch: -28.4,
    yaw: 0.0,
  });

  const filteredHospitals = useMemo(() => {
    return HOSPITALS_DATA.filter((hospital) => {
      const matchRegion =
        selectedRegion === 'All' || hospital.region === selectedRegion;

      const matchTech =
        selectedTech === 'All' ||
        hospital.technologies.some((t) =>
          t.name.toLowerCase().includes(selectedTech.toLowerCase()) ||
          t.tag.toLowerCase().includes(selectedTech.toLowerCase())
        ) ||
        hospital.department.name.toLowerCase().includes(selectedTech.toLowerCase()) ||
        hospital.advantages.some((a) => a.toLowerCase().includes(selectedTech.toLowerCase()));

      const query = searchQuery.trim().toLowerCase();
      const matchSearch =
        !query ||
        hospital.name.toLowerCase().includes(query) ||
        hospital.nameEn.toLowerCase().includes(query) ||
        hospital.city.toLowerCase().includes(query) ||
        hospital.country.toLowerCase().includes(query) ||
        hospital.department.leadScientist.toLowerCase().includes(query) ||
        hospital.badge.toLowerCase().includes(query);

      return matchRegion && matchTech && matchSearch;
    });
  }, [selectedRegion, selectedTech, searchQuery]);

  const activeHospital = useMemo(() => {
    if (!activeHospitalId) return filteredHospitals[0] || HOSPITALS_DATA[0];
    return HOSPITALS_DATA.find((h) => h.id === activeHospitalId) || HOSPITALS_DATA[0];
  }, [activeHospitalId, filteredHospitals]);

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner with Cartoon 3D Biotech Illustration */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white p-6 sm:p-8 border border-teal-800/40 shadow-sm">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-pattern" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
          </svg>
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>全球前沿医学 · 基因表观遗传与长寿科学</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              环球抗衰老医学中心
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-cyan-200 to-sky-300 font-sans">
                仿真卡通互动图鉴
              </span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
              探索哈佛、梅奥、巴克研究所、瑞士La Prairie等全球顶尖抗衰医学实验室。精准查询 DamAge/SystemsAge 因果与器官甲基化时钟、TPE 血浆置换、ER-100/OSK 重编程、Senolytics 清除及高压氧等前沿科室与真实循证数据。
            </p>

            {/* Quick Stats Strip */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-xl">
              <button
                type="button"
                onClick={() => setIsInstitutionsModalOpen(true)}
                className="cursor-pointer text-left p-2.5 sm:p-3 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/40 hover:border-teal-300 transition-all group focus:outline-none focus:ring-2 focus:ring-teal-400"
                title="点击打开全球 11 所顶尖机构名录与详细介绍"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] text-slate-300 group-hover:text-white transition-colors">
                    收录全球领衔中心
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-teal-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                </div>
                <span className="text-lg font-bold font-mono text-teal-300 tabular-nums block mt-0.5">
                  10+ 顶尖机构
                </span>
                <span className="text-[10px] font-medium text-teal-200/90 block mt-0.5">
                  共 {HOSPITALS_DATA.length} 所 · 点击查看详介
                </span>
              </button>
              <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[11px] text-slate-400 block">表观时钟平均逆转</span>
                <span className="text-lg font-bold font-mono text-cyan-300 tabular-nums block mt-0.5">
                  -3.8 ~ -5.1 岁
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">多中心甲基化芯片验证</span>
              </div>
              <div className="p-2.5 sm:p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-[11px] text-slate-400 block">临床试验覆盖率</span>
                <span className="text-lg font-bold font-mono text-emerald-300 tabular-nums block mt-0.5">
                  100% 循证溯源
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">CNS 权威期刊支撑</span>
              </div>
            </div>

            {(onOpenOverviewVideo || onGoToStarshipStory) && (
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {onOpenOverviewVideo && (
                  <button
                    type="button"
                    onClick={onOpenOverviewVideo}
                    className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold shadow-sm transition-colors"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>生成本项目英语医学介绍视频 (含11所顶尖机构)</span>
                  </button>
                )}

                {onGoToStarshipStory && (
                  <button
                    type="button"
                    onClick={onGoToStarshipStory}
                    className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium text-cyan-200 hover:text-white transition-colors border-b border-cyan-400/40 hover:border-cyan-200 pb-0.5"
                  >
                    <span>特约纪实：德州爱尔兰人赴冲绳那霸克莉丝号飞船医疗全录</span>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm rounded-2xl overflow-hidden border border-teal-500/30 shadow-lg bg-teal-900/30">
              <img
                src="/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg"
                alt="ChronoGene 仿真抗衰医院园区卡通模型"
                className="w-full h-56 sm:h-64 object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent p-4 flex flex-col justify-end">
                <div className="text-xs font-semibold text-teal-300">仿真沙盘透视图</div>
                <div className="text-sm font-bold text-white">全球长寿医学综合体模拟沙盘</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar: Region Filter, Tech Filter, Search & View Modes */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Region Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: 'All', label: '全部大洲' },
              { id: 'North America', label: '北美洲' },
              { id: 'Europe', label: '欧洲' },
              { id: 'Asia', label: '亚洲' },
              { id: 'Middle East', label: '中东地区' },
              { id: 'Oceania', label: '大洋洲' },
            ].map((reg) => (
              <button
                key={reg.id}
                onClick={() => setSelectedRegion(reg.id)}
                className={`cursor-pointer px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedRegion === reg.id
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {reg.label}
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto scrollbar-none shrink-0">
            <button
              onClick={() => setViewMode('map')}
              className={`cursor-pointer px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'map'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              仿真卡通地图
            </button>
            <button
              onClick={() => setViewMode('world-mirror')}
              className={`cursor-pointer px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                viewMode === 'world-mirror'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>世界镜像</span>
            </button>
            <button
              onClick={() => setViewMode('metaverse')}
              className={`cursor-pointer px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                viewMode === 'metaverse'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Orbit className="w-3.5 h-3.5" />
              <span>元宇宙</span>
            </button>
            <button
              onClick={() => setViewMode('virtual-display')}
              className={`cursor-pointer px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                viewMode === 'virtual-display'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Glasses className="w-3.5 h-3.5" />
              <span>虚拟显示</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`cursor-pointer px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'cards'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              医院卡片矩阵
            </button>
            <button
              onClick={() => setViewMode('diorama')}
              className={`cursor-pointer px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'diorama'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              园区微缩透视
            </button>
          </div>
        </div>

        {/* Search input and Tech filter pills */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索医院、城市、科学家或特色技术（如：梅奥、甲基化、山中因子）..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-900"
            />
          </div>

          {/* Specialty Technology tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">特色科室领域:</span>
            {[
              { id: 'All', label: '全部技术' },
              { id: 'Senolytics', label: 'Senolytics衰老清除' },
              { id: '重编程', label: '山中因子重编程' },
              { id: '甲基化', label: 'DNA甲基化时钟' },
              { id: '干细胞', label: '干细胞与外泌体' },
              { id: '高压氧', label: '高压氧端粒延展' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTech(t.id)}
                className={`cursor-pointer text-[11px] px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedTech === t.id
                    ? 'bg-teal-50 text-teal-700 font-semibold border border-teal-200'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Interactive Stage (2D Cartoon Map OR 3D Spatial Engine: World Mirror / Metaverse / Virtual Display) */}
      {(viewMode === 'map' ||
        viewMode === 'world-mirror' ||
        viewMode === 'metaverse' ||
        viewMode === 'virtual-display') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Viewport Stage (8 Columns) */}
          {viewMode !== 'map' ? (
            <div className="lg:col-span-8 space-y-3">
              <LongevitySpatialCanvas
                mode={viewMode}
                hospitals={filteredHospitals.length > 0 ? filteredHospitals : HOSPITALS_DATA}
                activeHospital={activeHospital}
                onSelectHospitalId={(id) => setActiveHospitalId(id)}
                onInspectHospital={onSelectHospital}
                onBookHospital={onBookHospital}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
                <span>
                  {viewMode === 'world-mirror' &&
                    '真实经纬度三维数字孪生地球 · 太阳晨昏线与多中心大圆科研走廊实时同步'}
                  {viewMode === 'metaverse' &&
                    '可漫游长寿医学元宇宙枢纽 · 支持点击展馆坐标或使用 W/A/S/D 键盘漫游穿梭'}
                  {viewMode === 'virtual-display' &&
                    '虚拟显示双目立体视差 / 裸眼视差 / 全息透视视窗 · 可实时切换镜像地球或元宇宙园区'}
                </span>
                <span className="font-mono tabular-nums text-teal-700">
                  已载入中心: {(filteredHospitals.length > 0 ? filteredHospitals : HOSPITALS_DATA).length} 所
                </span>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-8 bg-gradient-to-b from-sky-50 via-teal-50/40 to-slate-100 rounded-2xl border border-teal-200/60 p-4 shadow-xs relative overflow-hidden">
            {/* Cartoon Map Header Ribbon */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-teal-100 mb-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-teal-600" />
                <span className="text-xs font-bold text-slate-800">
                  全球表观抗衰医学坐标地图 · 三维全息交互图层
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !vrArHudEnabled;
                    setVrArHudEnabled(next);
                    if (next) {
                      setVrParallaxEnabled(true);
                    }
                  }}
                  className={`cursor-pointer px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 border ${
                    vrArHudEnabled
                      ? 'bg-slate-950 text-cyan-300 border-cyan-400 shadow-xs'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-900 hover:text-cyan-200 hover:border-cyan-500'
                  }`}
                  title="开启高对比度 VR/AR 抬头显示交互层"
                >
                  <ScanEye className="w-3.5 h-3.5" />
                  <span>VR/AR HUD</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHoloLayerEnabled((v) => !v)}
                  className={`cursor-pointer px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                    holoLayerEnabled
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Box className="w-3 h-3" />
                  <span>{holoLayerEnabled ? '3D 全息图层' : '2D 平面图'}</span>
                </button>
                {holoLayerEnabled && (
                  <>
                    <button
                      type="button"
                      onClick={() => setVrParallaxEnabled((v) => !v)}
                      className={`cursor-pointer px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        vrParallaxEnabled
                          ? 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                          : 'bg-white text-slate-500 border border-slate-200'
                      }`}
                    >
                      VR 视差
                    </button>
                    <button
                      type="button"
                      onClick={() => setMetaverseArcsEnabled((v) => !v)}
                      className={`cursor-pointer px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        metaverseArcsEnabled
                          ? 'bg-teal-50 text-teal-800 border border-teal-200'
                          : 'bg-white text-slate-500 border border-slate-200'
                      }`}
                    >
                      元宇宙星桥
                    </button>
                  </>
                )}
                <span className="text-xs text-slate-500 pl-1">
                  匹配: <span className="font-mono font-bold text-teal-700 tabular-nums">{filteredHospitals.length}</span> 所
                </span>
              </div>
            </div>

            {/* Interactive Map Viewport Wrapper (Supports High-Contrast VR/AR HUD Overlay) */}
            <div
              className="relative"
              onMouseMove={(e) => {
                if (!vrArHudEnabled) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
                setHudAttitude({
                  pitch: Number((-28.4 + ny * 12).toFixed(1)),
                  yaw: Number((nx * 24).toFixed(1)),
                });
              }}
            >
              {/* 3D WebGL Holographic Map Layer OR 2D Cartoon SVG World Canvas */}
              {holoLayerEnabled ? (
                <HolographicMapLayer
                  hospitals={HOSPITALS_DATA}
                  visibleIds={filteredHospitals.map((h) => h.id)}
                  activeHospital={activeHospital}
                  onSelectHospitalId={(id) => setActiveHospitalId(id)}
                  vrParallaxEnabled={vrParallaxEnabled}
                  metaverseArcsEnabled={metaverseArcsEnabled}
                  hideCornerLabel={vrArHudEnabled}
                  onWebglUnavailable={() => setHoloLayerEnabled(false)}
                />
              ) : (
              <div className="relative w-full aspect-[16/9] min-h-[380px] sm:min-h-[460px] bg-[#EBF7FA] rounded-xl overflow-hidden border border-teal-100/80 shadow-inner select-none">
              {/* Ocean Texture & Isometric Coordinate Grid */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
                <defs>
                  <pattern id="ocean-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <circle cx="20" cy="20" r="1" fill="#0EA5E9" opacity="0.3" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#ocean-grid)" />
                {/* Latitude & Longitude stylistic curves */}
                <path d="M 0 100 Q 500 80 1000 100" stroke="#38BDF8" strokeWidth="0.7" strokeDasharray="4 4" fill="none" opacity="0.4" />
                <path d="M 0 200 Q 500 180 1000 200" stroke="#38BDF8" strokeWidth="0.7" strokeDasharray="4 4" fill="none" opacity="0.4" />
                <path d="M 0 300 Q 500 320 1000 300" stroke="#38BDF8" strokeWidth="0.7" strokeDasharray="4 4" fill="none" opacity="0.4" />
              </svg>

              {/* Stylized Cartoon Continents (Path outlines with friendly rounded pastel green/amber shades) */}
              <svg
                viewBox="0 0 1000 560"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
              >
                {/* North America */}
                <path
                  d="M 120 70 Q 220 50 310 90 T 330 180 Q 270 230 200 240 T 140 180 Z"
                  fill="#D9F2E6"
                  stroke="#A7F3D0"
                  strokeWidth="3"
                  className="transition-colors hover:fill-[#CEEEDC]"
                />
                {/* South America */}
                <path
                  d="M 240 280 Q 320 280 340 370 T 280 480 Q 230 450 220 370 Z"
                  fill="#E2F5EA"
                  stroke="#A7F3D0"
                  strokeWidth="2.5"
                />
                {/* Europe */}
                <path
                  d="M 450 90 Q 540 80 570 130 T 520 200 Q 460 210 440 160 Z"
                  fill="#D9F2E6"
                  stroke="#A7F3D0"
                  strokeWidth="3"
                />
                {/* Africa */}
                <path
                  d="M 460 210 Q 560 200 580 290 T 540 420 Q 480 440 450 330 Z"
                  fill="#EAF4EE"
                  stroke="#BBF7D0"
                  strokeWidth="2.5"
                />
                {/* Asia / Eurasia */}
                <path
                  d="M 570 80 Q 750 60 880 110 T 890 240 Q 820 290 680 280 T 560 170 Z"
                  fill="#D9F2E6"
                  stroke="#A7F3D0"
                  strokeWidth="3"
                />
                {/* Japan & East Asian Coast */}
                <path
                  d="M 850 180 Q 880 190 870 240 T 835 220 Z"
                  fill="#CEEEDC"
                  stroke="#6EE7B7"
                  strokeWidth="2"
                />
                {/* Australia & Oceania */}
                <path
                  d="M 800 380 Q 910 370 920 440 T 840 490 Q 780 460 790 410 Z"
                  fill="#D9F2E6"
                  stroke="#A7F3D0"
                  strokeWidth="3"
                />

                {/* Decorative Cartoon Elements: Cloud puffs */}
                <g opacity="0.75">
                  <path d="M 80 50 Q 95 35 110 50 Q 125 50 120 65 Q 110 75 90 70 Z" fill="#FFFFFF" />
                  <path d="M 680 40 Q 695 25 710 40 Q 725 40 720 55 Q 710 65 690 60 Z" fill="#FFFFFF" />
                  <path d="M 370 420 Q 385 405 400 420 Q 415 420 410 435 Q 400 445 380 440 Z" fill="#FFFFFF" />
                </g>

                {/* Decorative Friendly Medical Drone */}
                <g transform="translate(620, 130)">
                  <rect x="-10" y="-6" width="20" height="12" rx="4" fill="#0D9488" />
                  <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
                  <line x1="-14" y1="-8" x2="14" y2="-8" stroke="#0F766E" strokeWidth="2" />
                  <line x1="-14" y1="8" x2="14" y2="8" stroke="#0F766E" strokeWidth="2" />
                </g>
              </svg>

              {/* Interactive Hospital Pins overlaid on Map */}
              {filteredHospitals.map((hospital) => {
                const isSelected = activeHospital.id === hospital.id;

                return (
                  <div
                    key={hospital.id}
                    style={{
                      left: `${hospital.coordinates.mapX}%`,
                      top: `${hospital.coordinates.mapY}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-20"
                    onClick={() => {
                      setActiveHospitalId(hospital.id);
                    }}
                  >
                    {/* Active Selection Halo Ring */}
                    <div
                      className={`absolute inset-0 -m-2 rounded-full transition-all duration-200 ${
                        isSelected
                          ? 'bg-teal-500/25 scale-125 ring-2 ring-teal-400/50'
                          : 'bg-teal-400/10 group-hover:bg-teal-400/25 group-hover:scale-125'
                      }`}
                    />

                    {/* Cartoon Hospital Node Badge */}
                    <div
                      className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-xl shadow-md transition-all transform duration-200 ${
                        isSelected
                          ? 'bg-teal-700 text-white ring-2 ring-white scale-110 shadow-teal-500/50'
                          : 'bg-white text-slate-800 hover:bg-teal-50 hover:scale-105 border border-teal-200'
                      }`}
                    >
                      <span className="text-sm shrink-0">🏥</span>
                      <div className="text-left">
                        <span className="text-[11px] font-bold block whitespace-nowrap leading-tight">
                          {hospital.city}
                        </span>
                        <span
                          className={`text-[9px] font-mono tabular-nums font-semibold block leading-none ${
                            isSelected ? 'text-teal-200' : 'text-teal-700'
                          }`}
                        >
                          {hospital.metrics.bioAgeDeltaAvg} 岁
                        </span>
                      </div>
                    </div>

                    {/* Floating Tooltip on Hover */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center pointer-events-none z-30">
                      <div className="bg-slate-900 text-white text-[11px] rounded-lg py-1.5 px-3 shadow-xl whitespace-nowrap border border-slate-700 space-y-0.5">
                        <div className="font-bold text-teal-300">{hospital.name}</div>
                        <div className="text-slate-300 text-[10px]">
                          特色: {hospital.department.name}
                        </div>
                        <div className="text-[10px] text-emerald-400 font-mono">
                          表观年龄逆转: {hospital.metrics.bioAgeDeltaAvg} 岁 · 评分: {hospital.rating}★
                        </div>
                      </div>
                      <div className="w-2 h-2 bg-slate-900 rotate-45 -mt-1 border-r border-b border-slate-700" />
                    </div>
                  </div>
                );
              })}
              </div>
            )}

              {/* High-Contrast VR/AR Head-Up Display Overlay */}
              {vrArHudEnabled && (
                <VrArHudOverlay
                  activeHospital={activeHospital}
                  hospitals={filteredHospitals.length > 0 ? filteredHospitals : HOSPITALS_DATA}
                  attitude={hudAttitude}
                  onSelectHospital={(id) => setActiveHospitalId(id)}
                  onInspectHospital={onSelectHospital}
                  onBookHospital={onBookHospital}
                  onCloseHud={() => setVrArHudEnabled(false)}
                />
              )}
            </div>

            {/* Map Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 text-[11px] text-slate-600">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-600 inline-block" />
                  当前选中中心
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-white border border-teal-400 inline-block" />
                  可预约长寿中心
                </span>
                <span className="flex items-center gap-1.5 font-mono text-teal-800">
                  数字代表患者平均DNA甲基化时钟回拨年限 (如: -3.8岁)
                </span>
              </div>
              <div className="text-slate-400">
                支持点击各医学中心切换深度详情
              </div>
            </div>
          </div>
          )}

          {/* Selected Hospital Spotlight Panel (4 Columns) */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div
              onClick={() => onSelectHospital(activeHospital)}
              className="relative rounded-xl overflow-hidden aspect-[4/3] bg-slate-100 border border-slate-100 cursor-pointer group"
              title="点击开启 3D 全息建筑检视"
            >
              <img
                src={activeHospital.image}
                alt={activeHospital.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-md text-[11px] font-bold text-teal-800 shadow-xs border border-teal-100">
                {activeHospital.badge}
              </div>
              <div className="absolute bottom-2.5 left-2.5 bg-slate-950/85 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-semibold text-teal-300 flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                <Rotate3d className="w-3.5 h-3.5 text-teal-400" />
                <span>3D 全息建筑检视</span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mb-1">
                <span>{activeHospital.country}</span>
                <span aria-hidden="true">·</span>
                <span>{activeHospital.city}</span>
                <span aria-hidden="true">·</span>
                <span className="text-teal-700 font-semibold">{activeHospital.regionLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[11px] text-slate-400">
                  {activeHospital.coordinates.lat.toFixed(2)}°, {activeHospital.coordinates.lng.toFixed(2)}°
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 leading-snug">
                {activeHospital.name}
              </h2>
              <div className="text-xs text-slate-400 font-sans mt-0.5">
                {activeHospital.nameEn}
              </div>
            </div>

            {/* Department & Lead Scientist */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">重点特色科室:</span>
                <span className="font-semibold text-teal-800">
                  {activeHospital.department.name}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">学科带头人:</span>
                <span className="font-medium text-slate-900">
                  {activeHospital.department.leadScientist}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 line-clamp-1">
                {activeHospital.department.leadTitle}
              </div>
            </div>

            {/* Clinical Evidence Highlights */}
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-2 rounded-lg bg-teal-50/70 border border-teal-100">
                <div className="text-[10px] text-teal-800 font-medium">平均表观生物年龄逆转</div>
                <div className="text-base font-bold font-mono text-teal-700 tabular-nums">
                  {activeHospital.metrics.bioAgeDeltaAvg} 年
                </div>
              </div>
              <div className="p-2 rounded-lg bg-sky-50/70 border border-sky-100">
                <div className="text-[10px] text-sky-800 font-medium">临床试验阶段</div>
                <div className="text-xs font-bold font-mono text-sky-700 truncate mt-1">
                  {activeHospital.metrics.clinicalTrialPhase}
                </div>
              </div>
            </div>

            {/* Key Advantages */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-800 block">核心治疗优势:</span>
              <ul className="space-y-1 text-xs text-slate-600">
                {activeHospital.advantages.slice(0, 2).map((adv, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-teal-600 font-bold shrink-0">✓</span>
                    <span className="line-clamp-2">{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col gap-2">
              <div className="flex gap-2">
                <button
                  onClick={() => onSelectHospital(activeHospital)}
                  className="cursor-pointer flex-1 py-2 px-3 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>专科全景报告</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                {onToggleCompare && (
                  <button
                    onClick={() => onToggleCompare(activeHospital.id)}
                    className={`cursor-pointer px-3 py-2 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 shrink-0 ${
                      comparisonIds?.includes(activeHospital.id)
                        ? 'bg-amber-50 text-amber-900 border-amber-300 font-bold'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-amber-600" />
                    <span>{comparisonIds?.includes(activeHospital.id) ? '已加入对比' : '加入对比'}</span>
                  </button>
                )}
              </div>

              <button
                onClick={() => onBookHospital(activeHospital)}
                className="cursor-pointer w-full py-2 px-3 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 active:bg-teal-800 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <span>立即预约此医院就医分诊</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hospital Cards Directory Matrix Mode */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHospitals.map((hospital) => (
            <div
              key={hospital.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-slate-100">
                <img
                  src={hospital.image}
                  alt={hospital.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2.5 left-2.5 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                  {hospital.country} · {hospital.city}
                </div>
                <div className="absolute bottom-2.5 right-2.5 bg-teal-700 text-white font-mono text-xs font-bold px-2 py-0.5 rounded shadow-xs">
                  时钟逆转 {hospital.metrics.bioAgeDeltaAvg} 岁
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-[11px] font-medium text-teal-700">{hospital.badge}</div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug mt-0.5">
                    {hospital.name}
                  </h3>
                  <div className="text-xs text-slate-500 mt-1 line-clamp-1">
                    科室: {hospital.department.name}
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 text-xs text-slate-600 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">学科带头人:</span>
                    <span className="font-medium text-slate-800 truncate max-w-[160px]">
                      {hospital.department.leadScientist}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">患者好评率:</span>
                    <span className="font-mono text-emerald-600 font-bold">
                      {hospital.metrics.patientSatisfaction}% ({hospital.reviewsCount}条评价)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <button
                    onClick={() => onSelectHospital(hospital)}
                    className="cursor-pointer py-1.5 px-2 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-center"
                  >
                    科室详情
                  </button>
                  {onToggleCompare && (
                    <button
                      onClick={() => onToggleCompare(hospital.id)}
                      className={`cursor-pointer py-1.5 px-2 text-[11px] font-semibold rounded-lg transition-colors text-center ${
                        comparisonIds?.includes(hospital.id)
                          ? 'bg-amber-100 text-amber-900 font-bold border border-amber-300'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {comparisonIds?.includes(hospital.id) ? '已在对比' : '+对比'}
                    </button>
                  )}
                  <button
                    onClick={() => onBookHospital(hospital)}
                    className="cursor-pointer py-1.5 px-2 text-[11px] font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors text-center"
                  >
                    预约挂号
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3D Campus Diorama View */}
      {viewMode === 'diorama' && (
        <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-teal-400 text-xs font-semibold">
                <Building2 className="w-4 h-4" />
                <span>3D仿真抗衰医学园区透视体系</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold mt-1">
                现代衰老生物学医学中心的“四位一体”空间架构
              </h2>
            </div>
            <div className="text-xs text-slate-400 max-w-sm">
              国际顶尖长寿中心均由分子表观检验中心、细胞活化净化舱、高压微重力舱及长寿营养康复园区共同构成。
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="rounded-xl overflow-hidden border border-slate-700 shadow-xl">
              <img
                src="/src/assets/images/cartoon_hospital_campus_mayo_1793004323275.jpg"
                alt="3D仿真抗衰园区"
                className="w-full h-80 object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
                <div className="text-xs font-bold text-teal-300">01. 细胞与表观组学中心 (Epigenomics Hub)</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  配备Illumina高通量甲基化芯片流水线，72小时内完成个人全基因组85万个CpG岛位点测序，测定全器官真实的衰老速率。
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
                <div className="text-xs font-bold text-cyan-300">02. 衰老细胞清除与重编程舱 (Senolytics & OSK)</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  提供靶向小分子间歇给药与诱导多能因子微脉冲干预，系统性降低全身微炎症风暴，逆转器官纤维化。
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
                <div className="text-xs font-bold text-sky-300">03. 高压物理微环境与端粒延长中心 (HBOT 2.0 ATA)</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  严谨执行Efrati高压氧反常波动协议，通过特定氧分压阶梯激发体内自体干细胞归巢，刺激外周血单个核细胞端粒延伸。
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
                <div className="text-xs font-bold text-emerald-300">04. 国际远程会诊与多学科档案库 (Global MDT)</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  连接全球梅奥、哈佛及瑞士专家，支持双语同声医学传译与一站式国际医疗签证、跨国转运礼宾服务。
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Comparison Drawer Bar */}
      {comparisonIds && comparisonIds.length > 0 && onGoToComparison && (
        <div className="sticky bottom-4 z-30 p-3.5 px-5 bg-slate-900/95 backdrop-blur-md rounded-2xl text-white shadow-2xl border border-slate-700/80 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-teal-300 font-bold">
              <Layers className="w-4 h-4 text-teal-400" />
              <span>已选定 {comparisonIds.length}/3 所中心加入横向对比:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {comparisonIds.map((id) => {
                const h = HOSPITALS_DATA.find((item) => item.id === id);
                if (!h) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200"
                  >
                    <span className="font-semibold">{h.name}</span>
                    <button
                      type="button"
                      onClick={() => onToggleCompare?.(id)}
                      className="cursor-pointer hover:text-rose-400 text-slate-400 font-bold ml-0.5 text-xs"
                      title="移除"
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToComparison}
            className="cursor-pointer px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5 ml-auto sm:ml-0"
          >
            <span>开启三维横向对比表</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Interactive Global Top 11 Institutions Directory & Detailed Introduction Modal */}
      <TopInstitutionsModal
        isOpen={isInstitutionsModalOpen}
        initialHospitalId={activeHospital?.id}
        onClose={() => setIsInstitutionsModalOpen(false)}
        onLocateOnMap={(h) => {
          setSelectedRegion('All');
          setSelectedTech('All');
          setSearchQuery('');
          setActiveHospitalId(h.id);
        }}
        onSelectHospitalDetail={(h) => {
          onSelectHospital(h);
        }}
        onBookHospital={(h) => {
          onBookHospital(h);
        }}
        onOpenOverviewVideo={onOpenOverviewVideo}
      />
    </div>
  );
};
