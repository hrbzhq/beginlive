import React, { useState } from 'react';
import { Hospital, PatientReview } from '../data/hospitals';
import { HOSPITAL_INSTITUTION_PROFILES } from '../data/institutionProfiles';
import {
  X,
  Calendar,
  Star,
  CheckCircle,
  ShieldCheck,
  FileText,
  FlaskConical,
  Dna,
  User,
  Globe,
  Building,
  MessageSquarePlus,
  Rotate3d,
  Sparkles,
  ChevronRight,
  Footprints,
  Map,
} from 'lucide-react';
import { HospitalARViewer } from './HospitalARViewer';

interface HospitalDetailModalProps {
  hospital: Hospital | null;
  onClose: () => void;
  onBook: (hospital: Hospital) => void;
  onAddReview: (hospitalId: string, review: Omit<PatientReview, 'id' | 'date' | 'verified'>) => void;
}

export const HospitalDetailModal: React.FC<HospitalDetailModalProps> = ({
  hospital,
  onClose,
  onBook,
  onAddReview,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'arPreview' | 'department' | 'mechanism' | 'reviews'>('overview');
  const [isVirtualTourDirect, setIsVirtualTourDirect] = useState<boolean>(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // New review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewAge, setReviewAge] = useState(50);
  const [reviewCountry, setReviewCountry] = useState('中国');
  const [reviewTreatment, setReviewTreatment] = useState('表观遗传甲基化时钟干预');
  const [reviewDelta, setReviewDelta] = useState(-3.5);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');

  if (!hospital) return null;

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;

    onAddReview(hospital.id, {
      author: reviewName,
      country: reviewCountry,
      age: Number(reviewAge),
      treatmentTaken: reviewTreatment,
      bioAgeDelta: Number(reviewDelta),
      rating: Number(reviewRating),
      title: reviewTitle || '患者临床体验分享',
      comment: reviewComment,
      category: 'epigenetics',
    });

    setShowReviewForm(false);
    setReviewComment('');
    setReviewTitle('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
        {/* Modal Header Banner */}
        <div className="relative aspect-[21/9] sm:aspect-[24/9] bg-slate-900 overflow-hidden shrink-0">
          <img
            src={hospital.image || hospital.campusImage}
            alt={hospital.name}
            className="w-full h-full object-cover opacity-85"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Header Action Buttons */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab('arPreview');
                setIsVirtualTourDirect(false);
              }}
              className="cursor-pointer px-3 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-900 text-teal-300 hover:text-white border border-teal-400/50 backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors"
              title="进入 3D 全息交互建筑沙盘"
            >
              <Rotate3d className="w-3.5 h-3.5 text-teal-400" />
              <span>3D 沙盘</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('arPreview');
                setIsVirtualTourDirect(true);
              }}
              className="cursor-pointer px-3 py-1.5 rounded-lg bg-slate-950/80 hover:bg-slate-900 text-cyan-300 hover:text-white border border-cyan-400/50 backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors"
              title="开启室内平面导览 (Virtual Tour)"
            >
              <Footprints className="w-3.5 h-3.5 text-cyan-400" />
              <span>室内导览 Tour</span>
            </button>
            <button
              onClick={onClose}
              className="cursor-pointer w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Banner Hospital Identity */}
          <div className="absolute bottom-4 left-6 right-6 text-white space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-teal-500 text-slate-950 font-bold">
                {hospital.badge}
              </span>
              <span className="text-teal-200">{hospital.country} · {hospital.city}</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-300">{hospital.appointmentLeadTime}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">{hospital.name}</h2>
            <div className="text-xs text-slate-300 font-sans">{hospital.nameEn}</div>
          </div>
        </div>

        {/* Modal Tabs Bar */}
        <div className="border-b border-slate-200 px-6 flex items-center gap-4 sm:gap-6 bg-slate-50 text-xs font-semibold text-slate-600 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`cursor-pointer py-3 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'overview'
                ? 'text-teal-700 border-teal-600 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            医院总览与指标
          </button>
          <button
            onClick={() => setActiveTab('arPreview')}
            className={`cursor-pointer py-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'arPreview'
                ? 'text-teal-700 border-teal-600 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <Rotate3d className="w-3.5 h-3.5 text-teal-600" />
            <span>3D 全息建筑与室内导览</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyan-100 text-cyan-800 font-mono font-bold">
              AR / TOUR
            </span>
          </button>
          <button
            onClick={() => setActiveTab('department')}
            className={`cursor-pointer py-3 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'department'
                ? 'text-teal-700 border-teal-600 font-bold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            特色科室与领衔科学家
          </button>
          <button
            onClick={() => setActiveTab('mechanism')}
            className={`cursor-pointer py-3 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'mechanism'
                ? 'text-teal-700 border-teal-600'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            表观逆转机制与技术
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`cursor-pointer py-3 border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'reviews'
                ? 'text-teal-700 border-teal-600'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            患者实证评价 ({hospital.reviews.length})
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 4 Clinical Indicators Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-teal-50 border border-teal-100 text-center">
                  <span className="text-[11px] text-teal-800 block">平均生物年龄回缩</span>
                  <span className="text-xl font-bold font-mono text-teal-700 tabular-nums">
                    {hospital.metrics.bioAgeDeltaAvg} 岁
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-center">
                  <span className="text-[11px] text-sky-800 block">患者满意度</span>
                  <span className="text-xl font-bold font-mono text-sky-700 tabular-nums">
                    {hospital.metrics.patientSatisfaction}%
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-center">
                  <span className="text-[11px] text-indigo-800 block">临床试验阶段</span>
                  <span className="text-sm font-bold font-mono text-indigo-700 truncate block mt-1">
                    {hospital.metrics.clinicalTrialPhase}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-center">
                  <span className="text-[11px] text-slate-700 block">顶刊成果(CNS)</span>
                  <span className="text-xl font-bold font-mono text-slate-900 tabular-nums">
                    {hospital.metrics.natureCellPapers} 篇
                  </span>
                </div>
              </div>

              {/* Institutional Detailed Introduction & Heritage */}
              {HOSPITAL_INSTITUTION_PROFILES[hospital.id] && (
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white space-y-3 border border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-teal-300">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Building className="w-3.5 h-3.5" />
                      <span>机构深度介绍 · {HOSPITAL_INSTITUTION_PROFILES[hospital.id].foundedInfo}</span>
                    </span>
                    <span className="text-slate-400">
                      {HOSPITAL_INSTITUTION_PROFILES[hospital.id].cohortScale}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {HOSPITAL_INSTITUTION_PROFILES[hospital.id].executiveIntro}
                  </p>
                  <div className="pt-2 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
                    {HOSPITAL_INSTITUTION_PROFILES[hospital.id].scientificMilestones.map((m, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-800/70 border border-slate-800">
                        <span className="font-mono font-bold text-teal-300">{m.year}</span>
                        <p className="text-slate-300 mt-0.5 leading-snug">{m.milestone}</p>
                      </div>
                    ))}
                  </div>
                  <div className="text-[11px] text-teal-200/90 pt-1">
                    <strong className="text-white">资质与适诊人群：</strong>
                    {HOSPITAL_INSTITUTION_PROFILES[hospital.id].accreditation} ·{' '}
                    {HOSPITAL_INSTITUTION_PROFILES[hospital.id].idealCandidate}
                  </div>
                </div>
              )}

              {/* Therapeutic Advantages list */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-teal-600" />
                  <span>核心临床治疗优势与学术积淀</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {hospital.advantages.map((adv, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-start gap-2.5"
                    >
                      <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center shrink-0 text-[10px]">
                        0{idx + 1}
                      </span>
                      <span className="leading-relaxed">{adv}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AR Interactive 3D Preview Quick Launch Banner */}
              <div
                onClick={() => {
                  setActiveTab('arPreview');
                  setIsVirtualTourDirect(false);
                }}
                className="cursor-pointer p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 border border-teal-500/30 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md hover:border-teal-400/60 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 group-hover:scale-105 transition-transform shrink-0">
                    <Rotate3d className="w-5 h-5 text-teal-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white">
                        3D 真实建筑全息沙盘 & 室内科室导览
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-900/90 text-cyan-200 border border-cyan-700">
                        360°旋转 · 楼层平面图
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      拖拽旋转真实建筑外观 · 一键开启 Virtual Tour 室内平面图，探秘特色诊疗套房布局与动线
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab('arPreview');
                      setIsVirtualTourDirect(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1 transition-all"
                  >
                    <Footprints className="w-3.5 h-3.5" />
                    <span>室内导览</span>
                  </button>
                  <button className="px-3.5 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold flex items-center gap-1 group-hover:gap-1.5 transition-all">
                    <span>3D 沙盘</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* International Patient Concierge Overview */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
                <div className="font-semibold text-slate-800 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-teal-600" />
                  <span>国际患者支持与服务语言</span>
                </div>
                <div className="flex flex-wrap gap-2 text-slate-700">
                  <span>支持语言: {hospital.languages.join(' · ')}</span>
                  <span>|</span>
                  <span>就医排期: {hospital.appointmentLeadTime}</span>
                  <span>|</span>
                  <span>费用梯队: {hospital.pricingTier}</span>
                </div>
              </div>
            </div>
          )}

          {/* 3D AR Architecture Inspection & Virtual Tour Tab */}
          {activeTab === 'arPreview' && (
            <div className="space-y-4 animate-fade-in">
              <HospitalARViewer
                hospital={hospital}
                onBook={onBook}
                initialVirtualTour={isVirtualTourDirect}
              />
            </div>
          )}

          {activeTab === 'department' && (
            <div className="space-y-6">
              {/* Featured Department Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-50 to-sky-50 border border-teal-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold text-teal-700 uppercase tracking-wider block">
                      重点特色科室
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                      {hospital.department.name}
                    </h3>
                    <div className="text-xs text-slate-500 font-sans">
                      {hospital.department.nameEn}
                    </div>
                  </div>
                  <div className="px-3 py-1 bg-white rounded-lg border border-teal-200 text-teal-800 text-xs font-semibold shrink-0">
                    国际重点专科认证
                  </div>
                </div>

                {/* Lead Scientist Spotlight */}
                <div className="p-4 bg-white rounded-xl border border-teal-100 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center text-teal-700 font-bold shrink-0">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs text-slate-500">学科带头人 / 首席科学家</div>
                    <div className="text-sm font-bold text-slate-900">
                      {hospital.department.leadScientist}
                    </div>
                    <div className="text-xs text-teal-700 font-medium">
                      {hospital.department.leadTitle}
                    </div>
                  </div>
                </div>

                {/* Focus Areas */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-800 block">科室重点攻关方向:</span>
                  <div className="flex flex-wrap gap-2">
                    {hospital.department.focusAreas.map((area, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Advanced Lab Equipment */}
                <div className="space-y-2 pt-2 border-t border-teal-100">
                  <span className="text-xs font-semibold text-slate-800 block">实验室高精尖设备:</span>
                  <ul className="text-xs text-slate-600 space-y-1">
                    {hospital.department.equipment.map((eq, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                        <span>{eq}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mechanism' && (
            <div className="space-y-6">
              {/* Epigenetic Mechanism Card */}
              <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4 border border-slate-800">
                <div className="flex items-center gap-2 text-teal-300 text-xs font-bold uppercase tracking-wider">
                  <Dna className="w-4 h-4" />
                  <span>表观遗传学逆转生物机制深入剖析</span>
                </div>

                <div className="space-y-1">
                  <div className="text-xs text-slate-400">分子生物学调控靶点:</div>
                  <div className="text-base font-bold text-white font-mono">
                    {hospital.epigeneticMechanism.target}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/90 border border-slate-700 space-y-2 text-xs text-slate-300">
                  <div className="font-semibold text-teal-200">科学机理与细胞学通路:</div>
                  <p className="leading-relaxed">{hospital.epigeneticMechanism.description}</p>
                </div>

                <div className="p-3 rounded-xl bg-teal-950/60 border border-teal-800/60 text-xs text-teal-200 flex items-start gap-2">
                  <FlaskConical className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">实测临床转归效应：</span>
                    {hospital.epigeneticMechanism.clinicalEffect}
                  </div>
                </div>
              </div>

              {/* Technologies List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800">该院独家前沿诊疗技术矩阵:</h4>
                <div className="space-y-3">
                  {hospital.technologies.map((tech, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{tech.name}</span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                          {tech.tag}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{tech.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* Header with add review toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    实名就诊与临床干预患者随访记录
                  </h3>
                  <p className="text-xs text-slate-500">
                    所有评价均记录真实DNA甲基化时钟干预前后变化
                  </p>
                </div>
                <button
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  className="cursor-pointer text-xs font-semibold px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 flex items-center gap-1.5"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>{showReviewForm ? '取消撰写' : '提交患者评价'}</span>
                </button>
              </div>

              {/* Review Form Modal */}
              {showReviewForm && (
                <form
                  onSubmit={handleSubmitReview}
                  className="p-4 rounded-xl bg-slate-50 border border-teal-200 space-y-3 text-xs animate-fade-in"
                >
                  <div className="font-bold text-slate-900">填写您的临床疗程体验反馈</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-600 block mb-1">您的姓名 / 称呼</label>
                      <input
                        type="text"
                        required
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        placeholder="例如：李先生 (科技高管)"
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">年龄</label>
                      <input
                        type="number"
                        min="25"
                        max="90"
                        value={reviewAge}
                        onChange={(e) => setReviewAge(Number(e.target.value))}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">接受的核心干预疗程</label>
                      <input
                        type="text"
                        value={reviewTreatment}
                        onChange={(e) => setReviewTreatment(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-600 block mb-1">实测表观年龄变化 (年，负数为变年轻)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={reviewDelta}
                        onChange={(e) => setReviewDelta(Number(e.target.value))}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-600 block mb-1">整体星级评分 (1-5星)</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="p-2 bg-white border border-slate-200 rounded-lg text-slate-900"
                    >
                      <option value="5">★★★★★ 5星 极佳</option>
                      <option value="4">★★★★☆ 4星 满意</option>
                      <option value="3">★★★☆☆ 3星 一般</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-600 block mb-1">评价标题</label>
                    <input
                      type="text"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      placeholder="如：精神状态恢复显著，表观年龄实测年轻3.5岁"
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-slate-600 block mb-1">详细体验评价与指标改善情况</label>
                    <textarea
                      rows={3}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="请详细描述就医流程、医生专业度、实验室检测严谨度及身体各维度机能的具体变化..."
                      className="w-full p-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="cursor-pointer px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg shadow-xs"
                  >
                    确认提交评价
                  </button>
                </form>
              )}

              {/* Reviews List */}
              <div className="space-y-4">
                {hospital.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{rev.author}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500">{rev.country}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500">{rev.age}岁</span>
                        {rev.verified && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200">
                            已验证临床随访
                          </span>
                        )}
                      </div>
                      <div className="flex items-center text-amber-500 font-bold">
                        {'★'.repeat(rev.rating)}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-600 font-mono tabular-nums">
                      <span>疗程: {rev.treatmentTaken}</span>
                      <span className="text-teal-700 font-bold">
                        表观年龄逆转: {rev.bioAgeDelta} 岁
                      </span>
                    </div>

                    <div className="font-semibold text-slate-900 text-xs">{rev.title}</div>
                    <p className="text-slate-600 leading-relaxed">{rev.comment}</p>
                    <div className="text-[10px] text-slate-400">{rev.date}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer CTA Strip */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 px-6 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 text-center sm:text-left">
            已开通国际患者就医绿色会诊通道 · 提供多语言病历审核
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="cursor-pointer flex-1 sm:flex-none px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
            >
              关闭窗口
            </button>
            <button
              onClick={() => {
                onClose();
                onBook(hospital);
              }}
              className="cursor-pointer flex-1 sm:flex-none px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>立即预约此医院就诊</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
