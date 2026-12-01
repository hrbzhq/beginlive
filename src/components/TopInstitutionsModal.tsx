import React, { useState, useMemo, useEffect } from 'react';
import { Hospital, HOSPITALS_DATA } from '../data/hospitals';
import { HOSPITAL_INSTITUTION_PROFILES } from '../data/institutionProfiles';
import {
  X,
  Search,
  Building2,
  MapPin,
  Calendar,
  Award,
  FlaskConical,
  UserCheck,
  Compass,
  Rotate3d,
  CalendarCheck,
  Dna,
  ChevronRight,
  Clock,
  Video,
} from 'lucide-react';

interface TopInstitutionsModalProps {
  isOpen: boolean;
  initialHospitalId?: string | null;
  onClose: () => void;
  onLocateOnMap: (hospital: Hospital) => void;
  onSelectHospitalDetail: (hospital: Hospital) => void;
  onBookHospital: (hospital: Hospital) => void;
  onOpenOverviewVideo?: () => void;
}

const REGION_FILTERS = [
  { id: 'All', label: '全部 11 所' },
  { id: 'North America', label: '北美洲' },
  { id: 'Europe', label: '欧洲' },
  { id: 'Asia', label: '亚洲' },
  { id: 'Middle East', label: '中东' },
  { id: 'Oceania', label: '大洋洲' },
] as const;

export const TopInstitutionsModal: React.FC<TopInstitutionsModalProps> = ({
  isOpen,
  initialHospitalId,
  onClose,
  onLocateOnMap,
  onSelectHospitalDetail,
  onBookHospital,
  onOpenOverviewVideo,
}) => {
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(
    initialHospitalId || HOSPITALS_DATA[0].id
  );

  useEffect(() => {
    if (isOpen && initialHospitalId) {
      setSelectedId(initialHospitalId);
    }
  }, [isOpen, initialHospitalId]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HOSPITALS_DATA.filter((h) => {
      const matchesReg = regionFilter === 'All' || h.region === regionFilter;
      const profile = HOSPITAL_INSTITUTION_PROFILES[h.id];
      const matchesSearch =
        !q ||
        h.name.toLowerCase().includes(q) ||
        h.nameEn.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.country.toLowerCase().includes(q) ||
        h.badge.toLowerCase().includes(q) ||
        h.department.leadScientist.toLowerCase().includes(q) ||
        (profile?.executiveIntro.toLowerCase().includes(q) ?? false);
      return matchesReg && matchesSearch;
    });
  }, [regionFilter, searchQuery]);

  const activeHospital = useMemo(() => {
    return (
      filteredList.find((h) => h.id === selectedId) ||
      HOSPITALS_DATA.find((h) => h.id === selectedId) ||
      filteredList[0] ||
      HOSPITALS_DATA[0]
    );
  }, [filteredList, selectedId]);

  if (!isOpen) return null;

  const activeProfile = HOSPITAL_INSTITUTION_PROFILES[activeHospital.id];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 border-b border-slate-800 shrink-0">
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-teal-400 uppercase tracking-wider">
              GLOBAL TOP LONGEVITY & EPIGENETICS INSTITUTIONS DIRECTORY · {HOSPITALS_DATA.length} CENTERS
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white truncate mt-0.5">
              全球 {HOSPITALS_DATA.length} 所顶尖长寿与表观遗传研究机构权威名录与详介
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenOverviewVideo && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOverviewVideo();
                }}
                className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold transition-colors"
              >
                <Video className="w-3.5 h-3.5" />
                <span>生成英文机构介绍视频</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
              aria-label="关闭机构百科"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main 2-Pane Encyclopedia Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left Rail: Filterable Institution Index (4 Cols) */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 flex flex-col min-h-0 max-h-[34vh] lg:max-h-none">
            <div className="p-3.5 space-y-2.5 border-b border-slate-200 bg-white shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="检索机构、城市、科学家或特色疗法..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
                {REGION_FILTERS.map((reg) => (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setRegionFilter(reg.id)}
                    className={`cursor-pointer px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      regionFilter === reg.id
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {reg.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
              {filteredList.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  未找到匹配的机构，请清空检索关键字
                </div>
              ) : (
                filteredList.map((h, idx) => {
                  const isSelected = h.id === activeHospital.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setSelectedId(h.id)}
                      className={`cursor-pointer w-full text-left p-2.5 rounded-xl border transition-all flex items-center gap-3 ${
                        isSelected
                          ? 'bg-teal-50/90 border-teal-500 shadow-xs'
                          : 'bg-white border-slate-200/80 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={h.image}
                        alt={h.name}
                        className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-slate-400">
                          <span>#{String(idx + 1).padStart(2, '0')} · {h.country}</span>
                          <span className="text-teal-700 font-bold tabular-nums">
                            {h.metrics.bioAgeDeltaAvg} 岁
                          </span>
                        </div>
                        <div
                          className={`text-xs font-bold truncate mt-0.5 ${
                            isSelected ? 'text-teal-900' : 'text-slate-900'
                          }`}
                        >
                          {h.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {h.city} · {h.badge}
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-teal-600' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Main Dossier Panel (8 Cols) */}
          <div className="lg:col-span-8 overflow-y-auto p-5 sm:p-6 space-y-5 bg-white">
            {/* Institutional Banner Header */}
            <div className="flex flex-col sm:flex-row gap-4 items-start border-b border-slate-100 pb-5">
              <img
                src={activeHospital.image}
                alt={activeHospital.name}
                className="w-full sm:w-44 h-36 sm:h-32 rounded-xl object-cover border border-slate-200 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500">
                  <span className="text-teal-700 font-bold">{activeHospital.badge}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {activeHospital.country} · {activeHospital.city}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {activeHospital.appointmentLeadTime}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                    {activeHospital.name}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">{activeHospital.nameEn}</div>
                </div>

                {activeProfile && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-600 pt-1">
                    <span>{activeProfile.foundedInfo}</span>
                    <span>·</span>
                    <span>{activeProfile.cohortScale}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Key Telemetry Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">平均时钟逆转</div>
                <div className="text-lg font-mono font-bold text-teal-700 tabular-nums mt-0.5">
                  {activeHospital.metrics.bioAgeDeltaAvg} 岁
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">CNS 顶刊论文</div>
                <div className="text-lg font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                  {activeHospital.metrics.natureCellPapers} 篇
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">临床安全评分</div>
                <div className="text-lg font-mono font-bold text-emerald-700 tabular-nums mt-0.5">
                  {activeHospital.metrics.safetyScore}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">患者随访评分</div>
                <div className="text-lg font-mono font-bold text-amber-600 tabular-nums mt-0.5">
                  {activeHospital.rating} ★
                </div>
              </div>
            </div>

            {/* Executive Detailed Institutional Introduction */}
            {activeProfile && (
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-teal-300">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>权威机构深度介绍 · INSTITUTIONAL DOSSIER</span>
                  </span>
                  <span className="text-slate-400">{activeProfile.accreditation}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {activeProfile.executiveIntro}
                </p>
              </div>
            )}

            {/* Two-Column Breakdown: Milestones & Signature Labs */}
            {activeProfile && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Scientific Lineage & Milestones */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-teal-600" />
                    <span>学术传承与关键科研里程碑</span>
                  </div>
                  <div className="space-y-2.5">
                    {activeProfile.scientificMilestones.map((ms, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs">
                        <span className="font-mono font-bold text-teal-700 shrink-0 tabular-nums">
                          {ms.year}
                        </span>
                        <span className="text-slate-700 leading-relaxed">{ms.milestone}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Core Research / Clinical Labs & Ideal Candidate */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4 text-teal-600" />
                    <span>旗舰实验室与临床设施</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {activeProfile.signatureLabs.map((lab, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono text-teal-600 font-bold">0{idx + 1}</span>
                        <span>{lab}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2.5 border-t border-slate-200/80 space-y-1">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                      <span>最适赴诊受试者画像</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {activeProfile.idealCandidate}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Department Lead & Epigenetic Mechanism */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-teal-600" />
                  <span>重点专科与学科带头人</span>
                </div>
                <div className="font-semibold text-teal-800">{activeHospital.department.name}</div>
                <div className="text-slate-700">
                  {activeHospital.department.leadScientist} · {activeHospital.department.leadTitle}
                </div>
                <div className="text-slate-500 pt-1">
                  核心方向：{activeHospital.department.focusAreas.join(' · ')}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Dna className="w-4 h-4 text-teal-600" />
                  <span>表观遗传核心调控机制</span>
                </div>
                <div className="font-semibold text-slate-800">
                  {activeHospital.epigeneticMechanism.target}
                </div>
                <p className="text-slate-600 leading-relaxed">
                  {activeHospital.epigeneticMechanism.clinicalEffect}
                </p>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500 font-mono">
                费用梯队：{activeHospital.pricingTier} · 支持语言：{activeHospital.languages.join(' / ')}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onLocateOnMap(activeHospital);
                    onClose();
                  }}
                  className="cursor-pointer px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 text-teal-600" />
                  <span>在互动地图定位</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectHospitalDetail(activeHospital);
                  }}
                  className="cursor-pointer px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
                >
                  <Rotate3d className="w-3.5 h-3.5 text-teal-400" />
                  <span>完整档案 & 3D 沙盘</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookHospital(activeHospital);
                  }}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-xs font-bold text-white flex items-center gap-1.5 transition-colors"
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  <span>预约此中心</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
