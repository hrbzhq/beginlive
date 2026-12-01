import React, { useState, useMemo, useEffect } from 'react';
import {
  FileCheck2,
  Stethoscope,
  Plane,
  Activity,
  TrendingDown,
  CalendarCheck,
  CheckCircle2,
  Circle,
  Download,
  Building2,
  Clock,
  Globe,
  MessageSquareHeart,
  ChevronRight,
} from 'lucide-react';
import { Hospital, HOSPITALS_DATA } from '../data/hospitals';

interface BookingConciergeSectionProps {
  onStartBookingModal: (hospital: Hospital) => void;
  onSelectHospital: (hospital: Hospital) => void;
  onOpenConsultWithTopic: (topic: string) => void;
}

const STORAGE_KEY_PREVISIT_CHECKLIST = 'chronogene_previsit_checklist_v1';

interface ConciergeStep {
  stepNumber: string;
  title: string;
  titleEn: string;
  duration: string;
  icon: 'file' | 'mdt' | 'plane' | 'clinic' | 'follow';
  summary: string;
  deliverables: string[];
}

const FIVE_STEP_BLUEPRINT: ConciergeStep[] = [
  {
    stepNumber: '01',
    title: '多组学基线采血与历史病历翻译建档',
    titleEn: 'BASELINE OMICS & DOSSIER',
    duration: '第 1–5 天',
    icon: 'file',
    summary:
      '上传近 6 个月血液生化、影像学报告及表观时钟基线数据（DamAge / SystemsAge / ApoB），由双语临床专员完成符合欧美/日新标准的结构化医学译文建档。',
    deliverables: ['ICD-11 双语临床病历摘要', '基线生物标志物缺口清单', '隐私脱敏冷链血液样本预审'],
  },
  {
    stepNumber: '02',
    title: '多学科委员会 (MDT) 中心匹配与主诊排期',
    titleEn: 'MDT MATCH & SCHEDULING',
    duration: '第 6–10 天',
    icon: 'mdt',
    summary:
      '根据您的核心衰老短板（如 SASP 炎症、端粒损耗或 APOE 神经保护需求），锁定目标医学中心学科带头人团队并签发正式医学邀请函与检查排期表。',
    deliverables: ['1v1 国际院长/主任医师远程视频初诊', '正式医疗签证支持邀请函', '精细到小时的在院检查日程表'],
  },
  {
    stepNumber: '03',
    title: '跨境礼宾行程、直译陪同与冷链样本协同',
    titleEn: 'MEDICAL TRAVEL & CONCIERGE',
    duration: '出行前 1–2 周',
    icon: 'plane',
    summary:
      '统筹商务签证加急、机场 VIP 接驳、紧邻院区康复型公寓安排，并配备具有转化老年医学背景的同声传译专员全程陪同就诊。',
    deliverables: ['国际就医直通绿色通道证件包', '专职同声医学翻译全程陪诊', '时差与营养节律过渡指导'],
  },
  {
    stepNumber: '04',
    title: '在院精准长寿干预与多维评估执行',
    titleEn: 'CLINICAL INTERVENTION',
    duration: '在院 3–10 天',
    icon: 'clinic',
    summary:
      '在院方实验室与临床中心完成治疗性血浆置换（TPE）、脉冲 Senolytics 评估、2.0 ATA 高压氧舱或局部表观重塑随访监测。',
    deliverables: ['全血 EPICv2 甲基化芯片采血', '多系统定量影像与功能生理评估', '出院处方与靶向分子剂量指南'],
  },
  {
    stepNumber: '05',
    title: '归国 6 个月 DunedinPACE 纵向闭环追踪',
    titleEn: '6-MONTH EPIGENETIC FOLLOW-UP',
    duration: '第 3 & 第 6 个月',
    icon: 'follow',
    summary:
      '归国后在第 12 周与第 24 周复测同型半胱氨酸、ApoB、hs-CRP 及 DunedinPACE 衰老流速计，将结果同步至国际主诊医师团队动态校准下一周期方案。',
    deliverables: ['第 3/6 月跨国线上复诊报告解析', 'DamAge vs AdaptAge 前后对照简报', '表观实验室历史曲线自动同步'],
  },
];

const PRE_VISIT_LAB_CHECKLIST = [
  { id: 'lab-apob', category: '血脂与血管', label: 'ApoB（载脂蛋白 B）+ Lp(a) + 常规血脂四项（空腹）' },
  { id: 'lab-inflamm', category: '炎症与免疫', label: 'hs-CRP 超敏 C 反应蛋白 + IL-6 + 全血细胞计数 (CBC)' },
  { id: 'lab-metabolic', category: '营养代谢轴', label: '空腹胰岛素 + 空腹血糖（推算 HOMA-IR）+ HbA1c 糖化血红蛋白' },
  { id: 'lab-methyl', category: '一碳甲基化', label: '血浆同型半胱氨酸 (Homocysteine) + 叶酸 + 维生素 B12 / 25-OH-D' },
  { id: 'lab-organ', category: '肝肾功能基线', label: '完整代谢组 (CMP) · eGFR 胱抑素 C · 甲状腺功能 (TSH/FT3/FT4)' },
  { id: 'lab-cardio', category: '影像与体能储备', label: '12个月内颈动脉超声 / 冠脉钙化积分 (CAC) 或心肺运动负荷 (VO2 Max)' },
];

const INTERVENTION_TRACKS = [
  { id: 'epigenetic-eval', label: 'SystemsAge & 因果时钟全维度评估', extraDays: 2, budgetHint: '标准评估档' },
  { id: 'senolytics-tpe', label: 'TPE 血浆稀释 / Senolytics 联合净化', extraDays: 5, budgetHint: '深度临床干预档' },
  { id: 'hbot-telomere', label: '高压氧 (2.0 ATA) 端粒与神经血管方案', extraDays: 7, budgetHint: '中长周期强化档' },
  { id: 'metabolic-reprogram', label: '代谢重编程 (ApoB / GLP-1RA 医师评估)', extraDays: 3, budgetHint: '代谢精准管理档' },
];

function renderStepIcon(icon: ConciergeStep['icon'], className: string) {
  switch (icon) {
    case 'file':
      return <FileCheck2 className={className} />;
    case 'mdt':
      return <Stethoscope className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'clinic':
      return <Activity className={className} />;
    case 'follow':
      return <TrendingDown className={className} />;
  }
}

export const BookingConciergeSection: React.FC<BookingConciergeSectionProps> = ({
  onStartBookingModal,
  onSelectHospital,
  onOpenConsultWithTopic,
}) => {
  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(0);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(HOSPITALS_DATA[0].id);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(INTERVENTION_TRACKS[0].id);
  const [needsTranslator, setNeedsTranslator] = useState<boolean>(true);
  const [checkedLabs, setCheckedLabs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PREVISIT_CHECKLIST);
      return raw ? JSON.parse(raw) : ['lab-apob', 'lab-inflamm'];
    } catch {
      return ['lab-apob', 'lab-inflamm'];
    }
  });
  const [exportToast, setExportToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PREVISIT_CHECKLIST, JSON.stringify(checkedLabs));
    } catch {
      // Ignore quota errors
    }
  }, [checkedLabs]);

  const selectedHospital = useMemo(
    () => HOSPITALS_DATA.find((h) => h.id === selectedHospitalId) || HOSPITALS_DATA[0],
    [selectedHospitalId]
  );

  const selectedTrack = useMemo(
    () => INTERVENTION_TRACKS.find((t) => t.id === selectedTrackId) || INTERVENTION_TRACKS[0],
    [selectedTrackId]
  );

  const activeStep = FIVE_STEP_BLUEPRINT[selectedStepIdx];

  const readinessPct = Math.round((checkedLabs.length / PRE_VISIT_LAB_CHECKLIST.length) * 100);

  const toggleLabItem = (id: string) => {
    setCheckedLabs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportPrepDossier = () => {
    const lines = [
      `# ChronoGene 国际抗衰中心赴诊准备与五步行程清单`,
      ``,
      `- **意向就诊中心**：${selectedHospital.name} (${selectedHospital.city}, ${selectedHospital.country})`,
      `- **重点干预方向**：${selectedTrack.label}`,
      `- **院方排期周期**：${selectedHospital.appointmentLeadTime}`,
      `- **预估在院停留**：约 ${selectedTrack.extraDays} 个核心工作日`,
      `- **双语医学陪诊需求**：${needsTranslator ? '需要专职同声医学翻译陪同' : '无需额外翻译'}`,
      `- **行前检验资料就绪度**：${readinessPct}% (${checkedLabs.length}/${PRE_VISIT_LAB_CHECKLIST.length})`,
      ``,
      `## 行前血液与影像基线清单`,
      ...PRE_VISIT_LAB_CHECKLIST.map(
        (item) => `- [${checkedLabs.includes(item.id) ? 'x' : ' '}] **${item.category}**：${item.label}`
      ),
      ``,
      `## 五步国际就医路线图`,
      ...FIVE_STEP_BLUEPRINT.map(
        (s) => `- **Step ${s.stepNumber} · ${s.title}** (${s.duration})：${s.summary}`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChronoGene-Concierge-Prep-${selectedHospital.id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setExportToast('已生成并下载国际赴诊五步准备清单 (.md)');
    window.setTimeout(() => setExportToast(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Dark Concierge Command Header */}
      <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono text-teal-400 uppercase tracking-wider">
              FIVE-STEP INTERNATIONAL LONGEVITY CONCIERGE WORKFLOW
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              五步全球抗衰国际转诊与精准建档工作台
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              从行前血检基线准备、多学科委员会 (MDT) 排期到跨境赴诊与归国 6 个月表观时钟复测闭环，一站式规划您的国际抗衰医学旅程。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenConsultWithTopic(
                  `${selectedHospital.name} 五步跨境就医流程与「${selectedTrack.label}」排期费用咨询`
                )
              }
              className="cursor-pointer px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <MessageSquareHeart className="w-4 h-4 text-teal-400" />
              <span>咨询国际礼宾顾问</span>
            </button>
            <button
              type="button"
              onClick={() => onStartBookingModal(selectedHospital)}
              className="cursor-pointer px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>立即启动在线五步建档预约</span>
            </button>
          </div>
        </div>

        {/* Interactive 5-Step Progress Stepper */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {FIVE_STEP_BLUEPRINT.map((step, idx) => {
            const isActive = idx === selectedStepIdx;
            return (
              <button
                key={step.stepNumber}
                type="button"
                onClick={() => setSelectedStepIdx(idx)}
                className={`cursor-pointer text-left p-3.5 rounded-xl border transition-all ${
                  isActive
                    ? 'bg-teal-950/80 border-teal-400 text-white'
                    : 'bg-slate-800/50 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className={isActive ? 'text-teal-300 font-bold' : 'text-slate-400'}>
                    STEP {step.stepNumber}
                  </span>
                  <span className="text-slate-400">{step.duration}</span>
                </div>
                <div className="mt-2 flex items-start gap-2">
                  {renderStepIcon(
                    step.icon,
                    `w-4 h-4 shrink-0 mt-0.5 ${isActive ? 'text-teal-300' : 'text-slate-400'}`
                  )}
                  <span className="text-xs font-bold leading-snug">{step.title}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Step Detail Banner */}
        <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-mono text-teal-300">
              STEP {activeStep.stepNumber} · {activeStep.titleEn} · {activeStep.duration}
            </div>
            <div className="text-sm font-bold text-white">{activeStep.title}</div>
            <p className="text-xs text-slate-300 leading-relaxed">{activeStep.summary}</p>
          </div>
          <div className="space-y-1.5 shrink-0 min-w-[230px]">
            <div className="text-[11px] font-mono text-slate-400 uppercase">该阶段核心交付物</div>
            {activeStep.deliverables.map((del, dIdx) => (
              <div key={dIdx} className="text-xs text-teal-100 flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span>{del}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Concierge Configurator (Left 7 Cols) + Pre-Visit Checklist (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Center & Track Schedule Estimator */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-teal-600" />
                <span>国际中心排期与行程周期规划器</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                选择目标医学中心与干预方案，即时核验排期耗时、语种保障与费用梯队
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectHospital(selectedHospital)}
              className="cursor-pointer text-xs font-semibold text-teal-700 hover:underline"
            >
              查看中心全景档案
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                1. 选择目标国际抗衰医学中心
              </label>
              <select
                value={selectedHospitalId}
                onChange={(e) => setSelectedHospitalId(e.target.value)}
                className="cursor-pointer w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-teal-500"
              >
                {HOSPITALS_DATA.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city} · {h.country})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                2. 拟定赴诊核心医学方案
              </label>
              <select
                value={selectedTrackId}
                onChange={(e) => setSelectedTrackId(e.target.value)}
                className="cursor-pointer w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-teal-500"
              >
                {INTERVENTION_TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected Hospital Telemetry Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                <span>院方排期响应</span>
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">
                {selectedHospital.appointmentLeadTime}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                预计在院 {selectedTrack.extraDays} 工作日
              </div>
            </div>

            <div>
              <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-teal-600" />
                <span>语种与陪诊支持</span>
              </div>
              <div className="text-xs font-bold text-slate-900 mt-1">
                {selectedHospital.languages.join(' · ')}
              </div>
              <label className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-teal-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={needsTranslator}
                  onChange={(e) => setNeedsTranslator(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600"
                />
                <span>配备同声医学翻译</span>
              </label>
            </div>

            <div>
              <div className="text-[11px] font-mono text-slate-500">费用梯队与临床口碑</div>
              <div className="text-xs font-bold text-teal-700 mt-1">{selectedHospital.pricingTier}</div>
              <div className="text-[11px] font-mono text-slate-600 mt-0.5 tabular-nums">
                平均逆转 {selectedHospital.metrics.bioAgeDeltaAvg} 岁 · {selectedTrack.budgetHint}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-700 leading-relaxed">
              <span className="font-bold text-teal-900">学科带头人团队：</span>
              {selectedHospital.department.leadScientist}（{selectedHospital.department.name}），重点覆盖{' '}
              {selectedHospital.department.focusAreas.slice(0, 3).join('、')}。
            </div>
            <button
              type="button"
              onClick={() => onStartBookingModal(selectedHospital)}
              className="cursor-pointer shrink-0 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
            >
              带入此中心开始五步预约
            </button>
          </div>
        </div>

        {/* Right 5 Columns: Interactive Pre-Visit Lab Readiness Checklist */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">行前生物标志物检验核对清单</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                提前在本地备齐以下指标可缩短海外院方初筛等待时间
              </p>
            </div>
            <span className="font-mono font-bold text-sm tabular-nums text-teal-700">
              {readinessPct}%
            </span>
          </div>

          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-teal-600 rounded-full transition-all duration-300"
              style={{ width: `${readinessPct}%` }}
            />
          </div>

          <div className="space-y-2">
            {PRE_VISIT_LAB_CHECKLIST.map((item) => {
              const isChecked = checkedLabs.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleLabItem(item.id)}
                  className={`cursor-pointer w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-2.5 text-xs ${
                    isChecked
                      ? 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                      : 'bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-white'
                  }`}
                >
                  {isChecked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-mono text-[10px] font-semibold text-teal-700">
                      {item.category}
                    </div>
                    <div className={`mt-0.5 leading-snug ${isChecked ? 'font-medium' : ''}`}>
                      {item.label}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleExportPrepDossier}
            className="cursor-pointer w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4 text-teal-400" />
            <span>导出五步就医准备清单 (.md)</span>
          </button>

          {exportToast && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{exportToast}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
