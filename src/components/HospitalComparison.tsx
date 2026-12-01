import React, { useState, useMemo } from 'react';
import { Hospital, HOSPITALS_DATA } from '../data/hospitals';
import {
  Check,
  X,
  Download,
  SlidersHorizontal,
  Trophy,
  Eye,
  CheckCircle2,
  Building2,
  CalendarCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  Legend,
} from 'recharts';

interface HospitalComparisonProps {
  selectedHospitalIds: string[];
  onSelectHospitalId: (index: number, id: string) => void;
  onRemoveHospitalId: (id: string) => void;
  onAddHospitalId: (id: string) => void;
  onViewDetails: (hospital: Hospital) => void;
  onBookHospital: (hospital: Hospital) => void;
}

type DecisionGoalId = 'balanced' | 'reversal' | 'safety' | 'research' | 'asia-access';

interface DecisionGoalOption {
  id: DecisionGoalId;
  label: string;
  weights: {
    reversal: number;
    safety: number;
    papers: number;
    satisfaction: number;
    access: number;
  };
}

const DECISION_GOALS: DecisionGoalOption[] = [
  {
    id: 'balanced',
    label: '全维度均衡决策',
    weights: { reversal: 0.25, safety: 0.25, papers: 0.2, satisfaction: 0.15, access: 0.15 },
  },
  {
    id: 'reversal',
    label: '极限生物年龄逆转优先',
    weights: { reversal: 0.5, safety: 0.2, papers: 0.15, satisfaction: 0.1, access: 0.05 },
  },
  {
    id: 'safety',
    label: '临床安全性与循证优先',
    weights: { reversal: 0.15, safety: 0.45, papers: 0.2, satisfaction: 0.15, access: 0.05 },
  },
  {
    id: 'research',
    label: 'CNS 科研与试验前沿优先',
    weights: { reversal: 0.15, safety: 0.2, papers: 0.45, satisfaction: 0.1, access: 0.1 },
  },
  {
    id: 'asia-access',
    label: '华语/亚太便捷排期优先',
    weights: { reversal: 0.2, safety: 0.2, papers: 0.1, satisfaction: 0.15, access: 0.35 },
  },
];

const SERIES_COLORS = ['#2dd4bf', '#38bdf8', '#fbbf24'];

function computeHospitalDimensionScores(h: Hospital) {
  const reversalScore = Math.min(100, Math.max(55, Math.round(Math.abs(h.metrics.bioAgeDeltaAvg) * 19)));
  const safetyScore = Math.min(100, Math.max(60, Math.round(h.metrics.safetyScore)));
  const paperScore = Math.min(100, Math.max(55, Math.round(52 + Math.min(48, h.metrics.natureCellPapers * 0.25))));
  const satisfactionScore = Math.min(100, Math.max(65, Math.round(h.metrics.patientSatisfaction)));
  const trialScore = Math.min(100, Math.max(60, Math.round(64 + h.metrics.activeStudies * 1.1)));
  const hasChinese = h.languages.some((l) => l.includes('中文'));
  const isAsiaPacific = h.region === 'Asia' || h.region === 'Oceania';
  const fastLead = h.appointmentLeadTime.includes('1') || h.appointmentLeadTime.includes('2');
  const accessScore = Math.min(
    100,
    58 + (hasChinese ? 18 : 0) + (isAsiaPacific ? 14 : 0) + (fastLead ? 10 : 0)
  );

  return {
    reversalScore,
    safetyScore,
    paperScore,
    satisfactionScore,
    trialScore,
    accessScore,
  };
}

export const HospitalComparison: React.FC<HospitalComparisonProps> = ({
  selectedHospitalIds,
  onSelectHospitalId,
  onRemoveHospitalId,
  onAddHospitalId,
  onViewDetails,
  onBookHospital,
}) => {
  const [decisionGoal, setDecisionGoal] = useState<DecisionGoalId>('balanced');
  const [highlightDifferencesOnly, setHighlightDifferencesOnly] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const activeIds =
    selectedHospitalIds.length > 0
      ? selectedHospitalIds.slice(0, 3)
      : ['mayo-clinic', 'harvard-glenn', 'clinique-la-prairie'];

  const selectedHospitals = activeIds
    .map((id) => HOSPITALS_DATA.find((h) => h.id === id))
    .filter((h): h is Hospital => Boolean(h));

  const availableHospitals = HOSPITALS_DATA.filter((h) => !activeIds.includes(h.id));

  const presets = [
    {
      title: '北美先锋科研三巨头',
      ids: ['mayo-clinic', 'harvard-glenn', 'buck-institute'],
    },
    {
      title: '欧洲与中东特色名院',
      ids: ['clinique-la-prairie', 'charite-berlin', 'sheba-tel-aviv'],
    },
    {
      title: '亚太顶尖长寿学术中心',
      ids: ['pumc-cas', 'tokyo-u-hospital', 'nuhs-singapore'],
    },
  ];

  const activeGoalConfig =
    DECISION_GOALS.find((g) => g.id === decisionGoal) || DECISION_GOALS[0];

  const weightedScores = useMemo(() => {
    const scores = selectedHospitals.map((h) => {
      const dims = computeHospitalDimensionScores(h);
      const w = activeGoalConfig.weights;
      const total = Math.round(
        dims.reversalScore * w.reversal +
          dims.safetyScore * w.safety +
          dims.paperScore * w.papers +
          dims.satisfactionScore * w.satisfaction +
          dims.accessScore * w.access
      );
      return {
        hospital: h,
        total,
        dims,
      };
    });
    const bestScore = Math.max(...scores.map((s) => s.total));
    return scores.map((s) => ({
      ...s,
      isWinner: s.total === bestScore,
    }));
  }, [selectedHospitals, activeGoalConfig]);

  const radarData = useMemo(() => {
    const axes = [
      { key: 'reversalScore', label: '时钟逆龄幅度' },
      { key: 'safetyScore', label: '临床安全阈值' },
      { key: 'paperScore', label: 'CNS 科研密度' },
      { key: 'satisfactionScore', label: '患者随访口碑' },
      { key: 'trialScore', label: '临床试验前沿' },
      { key: 'accessScore', label: '排期与华语可达' },
    ] as const;

    return axes.map((ax) => {
      const row: Record<string, string | number> = { metric: ax.label };
      weightedScores.forEach((item, idx) => {
        row[`h${idx}`] = item.dims[ax.key];
      });
      return row;
    });
  }, [weightedScores]);

  const bestBioDelta = Math.min(...selectedHospitals.map((h) => h.metrics.bioAgeDeltaAvg));
  const bestRating = Math.max(...selectedHospitals.map((h) => h.rating));
  const bestSafety = Math.max(...selectedHospitals.map((h) => h.metrics.safetyScore));
  const bestPapers = Math.max(...selectedHospitals.map((h) => h.metrics.natureCellPapers));

  const handleExportBrief = () => {
    const lines = [
      `# ChronoGene 全球长寿医学中心多维横向对比决策简报`,
      ``,
      `- **决策权重偏好**：${activeGoalConfig.label}`,
      `- **生成时间**：${new Date().toLocaleString('zh-CN')}`,
      ``,
      `## 一、加权匹配评分排名`,
      ...weightedScores
        .slice()
        .sort((a, b) => b.total - a.total)
        .map(
          (w, idx) =>
            `${idx + 1}. **${w.hospital.name}** (${w.hospital.city}) — 综合匹配度：**${w.total}/100** | 平均时钟逆转：${w.hospital.metrics.bioAgeDeltaAvg} 岁 | 安全分：${w.hospital.metrics.safetyScore}`
        ),
      ``,
      `## 二、核心参数逐项对照`,
      ...selectedHospitals.map(
        (h) =>
          `### ${h.name} (${h.city})\n- **特色科室**：${h.department.name}（带头人：${h.department.leadScientist}）\n- **甲基化靶点**：${h.epigeneticMechanism.target}\n- **排期周期**：${h.appointmentLeadTime} | **语言支持**：${h.languages.join(' · ')} | **费用梯队**：${h.pricingTier}`
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChronoGene-Hospital-Comparison-${activeGoalConfig.id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setExportNotice('已生成并导出多院对比决策简报 (.md)');
    window.setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header & Configuration Panel */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono font-semibold text-teal-700 uppercase tracking-wider">
              MULTI-CENTER DECISION MATRIX · UP TO 3 CENTERS
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              全球衰老生物学医学中心跨维度对比与智能选院
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
              集成六维性能雷达覆盖图与个体化权重推荐模型，横向拆解 DNA 甲基化逆转幅度、临床安全分、CNS 科研实力与华语跨境排期。
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <div className="flex flex-wrap gap-1.5">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => preset.ids.forEach((id, i) => onSelectHospitalId(i, id))}
                  className="cursor-pointer text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 transition-colors border border-slate-200 whitespace-nowrap font-medium"
                >
                  {preset.title}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExportBrief}
              className="cursor-pointer px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出横向对比决策简报 (.md)</span>
            </button>
          </div>
        </div>

        {/* Selected Hospitals Slot Strip */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold text-slate-700">当前对比阵容:</span>
            {selectedHospitals.map((h, idx) => (
              <div
                key={h.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: SERIES_COLORS[idx] }}
                />
                <span className="font-mono text-[11px] text-slate-500">0{idx + 1}</span>
                <span className="font-semibold">{h.name}</span>
                <span className="text-slate-400 text-[11px] hidden sm:inline">· {h.city}</span>
                {selectedHospitals.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onRemoveHospitalId(h.id)}
                    className="cursor-pointer p-0.5 rounded-md hover:bg-slate-200 text-slate-500 transition-colors"
                    title="移除此医院"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}

            {selectedHospitals.length < 3 && availableHospitals.length > 0 && (
              <select
                onChange={(e) => {
                  if (e.target.value) onAddHospitalId(e.target.value);
                  e.target.value = '';
                }}
                defaultValue=""
                className="cursor-pointer text-xs px-3 py-1.5 rounded-xl border border-dashed border-teal-500 bg-white text-teal-700 font-semibold hover:bg-teal-50 focus:outline-none"
              >
                <option value="" disabled>
                  + 添加第 {selectedHospitals.length + 1} 所医院对比...
                </option>
                {availableHospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city} · {h.country})
                  </option>
                ))}
              </select>
            )}
          </div>

          <button
            type="button"
            onClick={() => setHighlightDifferencesOnly((v) => !v)}
            className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
              highlightDifferencesOnly
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{highlightDifferencesOnly ? '正聚焦核心量化差异' : '高亮优胜领先指标'}</span>
          </button>
        </div>

        {exportNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>

      {/* Interactive Decision Advisor + 6-Axis Radar Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 7 Columns: Weighted Match Ranking & Goal Selector */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-teal-600" />
                <span>个体化就医目标权重推荐模型</span>
              </div>
              <span className="text-[11px] font-mono text-slate-500">WEIGHTED CLINICAL FIT</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DECISION_GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setDecisionGoal(g.id)}
                  className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    decisionGoal === g.id
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {weightedScores.map(({ hospital: h, total, isWinner, dims }, idx) => (
              <div
                key={h.id}
                className={`p-3.5 rounded-xl border transition-colors ${
                  isWinner
                    ? 'bg-teal-50/70 border-teal-400'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: SERIES_COLORS[idx] }}
                    />
                    <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {h.name}
                    </span>
                    {isWinner && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 shrink-0">
                        <Trophy className="w-3.5 h-3.5 text-amber-500" />
                        <span>当前偏好最佳匹配</span>
                      </span>
                    )}
                  </div>
                  <div className="font-mono font-bold tabular-nums text-sm text-slate-900">
                    匹配分 <span className={isWinner ? 'text-teal-700 text-lg' : ''}>{total}</span>
                    <span className="text-xs text-slate-400"> / 100</span>
                  </div>
                </div>

                <div className="mt-2.5 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${total}%`, backgroundColor: SERIES_COLORS[idx] }}
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-600 tabular-nums">
                  <span>
                    逆龄 {dims.reversalScore} · 安全 {dims.safetyScore} · 科研 {dims.paperScore} · 可达 {dims.accessScore}
                  </span>
                  <button
                    type="button"
                    onClick={() => onBookHospital(h)}
                    className="cursor-pointer font-sans font-semibold text-teal-700 hover:underline flex items-center gap-1"
                  >
                    <CalendarCheck className="w-3 h-3" />
                    <span>直接预约此中心</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 Columns: Dark Obsidian Recharts 6-Axis Overlay Radar */}
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="text-[11px] font-mono text-teal-400 uppercase tracking-wider">
                6-AXIS PERFORMANCE OVERLAY
              </div>
              <h3 className="text-sm font-bold text-white mt-0.5">
                多中心六维能力叠加雷达图
              </h3>
            </div>
            <Building2 className="w-4 h-4 text-teal-400" />
          </div>

          <div className="h-64 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis
                  dataKey="metric"
                  tick={{ fill: '#cbd5e1', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[40, 100]}
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                />
                {selectedHospitals.map((h, idx) => (
                  <Radar
                    key={h.id}
                    name={h.name.split('·')[0]}
                    dataKey={`h${idx}`}
                    stroke={SERIES_COLORS[idx]}
                    strokeWidth={2}
                    fill={SERIES_COLORS[idx]}
                    fillOpacity={0.18}
                  />
                ))}
                <Legend wrapperStyle={{ fontSize: '11px', color: '#e2e8f0' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Side-by-Side Detailed Clinical Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200">
                <th className="p-4 w-44 font-semibold text-slate-500 uppercase tracking-wider text-[11px] align-top bg-slate-100/50">
                  对比考察维度
                </th>
                {selectedHospitals.map((h, idx) => (
                  <th key={h.id} className="p-4 align-top w-[28%] border-l border-slate-200">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-teal-800 truncate">
                          {h.badge}
                        </span>
                        <select
                          value={h.id}
                          onChange={(e) => onSelectHospitalId(idx, e.target.value)}
                          className="cursor-pointer text-[11px] p-1 bg-white border border-slate-200 rounded-md text-slate-700"
                        >
                          {HOSPITALS_DATA.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              更换: {opt.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="relative aspect-[16/9] rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                        <img
                          src={h.image}
                          alt={h.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      <div>
                        <div className="font-bold text-slate-900 text-sm leading-snug flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: SERIES_COLORS[idx] }}
                          />
                          <span>{h.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-sans mt-0.5">
                          {h.country} · {h.city} · {h.regionLabel}
                        </div>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="p-4 font-semibold text-slate-700 bg-slate-50/40">
                  患者临床评价与评分
                </td>
                {selectedHospitals.map((h) => {
                  const isTop = h.rating === bestRating;
                  return (
                    <td
                      key={h.id}
                      className={`p-4 border-l border-slate-200 ${
                        highlightDifferencesOnly && isTop ? 'bg-amber-50/50' : ''
                      }`}
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold font-mono text-amber-600 tabular-nums">
                          {h.rating} ★
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                          ({h.reviewsCount} 条随访)
                        </span>
                        {isTop && (
                          <span className="text-[10px] font-bold text-amber-700">最高评分</span>
                        )}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium mt-0.5 tabular-nums">
                        患者好评率: {h.metrics.patientSatisfaction}%
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr className="hover:bg-slate-50/60 transition-colors bg-teal-50/20">
                <td className="p-4 font-semibold text-slate-700 bg-slate-50/40">
                  平均 DNA 甲基化时钟逆转
                </td>
                {selectedHospitals.map((h) => {
                  const isTop = h.metrics.bioAgeDeltaAvg === bestBioDelta;
                  return (
                    <td
                      key={h.id}
                      className={`p-4 border-l border-slate-200 ${
                        highlightDifferencesOnly && isTop ? 'bg-emerald-50/70' : ''
                      }`}
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-bold font-mono text-teal-700 tabular-nums">
                          {h.metrics.bioAgeDeltaAvg} 岁
                        </span>
                        {isTop && (
                          <span className="text-[10px] font-bold text-emerald-700">领跑逆龄</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        全基因组 CpG 位点与因果时钟校准
                      </div>
                    </td>
                  );
                })}
              </tr>

              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="p-4 font-semibold text-slate-700 bg-slate-50/40">
                  特色科室与领衔科学家
                </td>
                {selectedHospitals.map((h) => (
                  <td key={h.id} className="p-4 border-l border-slate-200 space-y-1">
                    <div className="font-bold text-slate-900 text-xs">{h.department.name}</div>
                    <div className="text-[11px] text-teal-700 font-medium">
                      带头人: {h.department.leadScientist}
                    </div>
                    <div className="text-[10px] text-slate-500 line-clamp-1">
                      {h.department.leadTitle}
                    </div>
                  </td>
                ))}
              </tr>

              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="p-4 font-semibold text-slate-700 bg-slate-50/40">
                  前沿表观遗传抗衰疗法
                </td>
                {selectedHospitals.map((h) => (
                  <td key={h.id} className="p-4 border-l border-slate-200 space-y-2">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                      <div className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                        EPIGENETIC TARGET
                      </div>
                      <div className="font-semibold text-slate-800 text-[11px] leading-snug">
                        {h.epigeneticMechanism.target}
                      </div>
                    </div>
                    <div className="space-y-1">
                      {h.technologies.slice(0, 2).map((t, idx) => (
                        <div key={idx} className="text-[11px] text-slate-700">
                          <span className="font-semibold text-teal-700">• {t.name}</span>
                          <span className="text-[10px] text-slate-500 ml-1">({t.tag})</span>
                        </div>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="p-4 font-semibold text-slate-700 bg-slate-50/40">核心临床优势</td>
                {selectedHospitals.map((h) => (
                  <td key={h.id} className="p-4 border-l border-slate-200">
                    <ul className="space-y-1.5 text-[11px] text-slate-600">
                      {h.advantages.slice(0, 3).map((adv, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                          <span className="leading-snug">{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>

              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="p-4 font-semibold text-slate-700 bg-slate-50/40">
                  临床证据与学术权威
                </td>
                {selectedHospitals.map((h) => (
                  <td key={h.id} className="p-4 border-l border-slate-200 space-y-1.5 tabular-nums">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">试验阶段:</span>
                      <span className="font-mono font-bold text-sky-700">
                        {h.metrics.clinicalTrialPhase}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">CNS 顶刊论文:</span>
                      <span
                        className={`font-mono font-bold ${
                          highlightDifferencesOnly && h.metrics.natureCellPapers === bestPapers
                            ? 'text-teal-700'
                            : 'text-slate-900'
                        }`}
                      >
                        {h.metrics.natureCellPapers} 篇
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500">临床安全评分:</span>
                      <span
                        className={`font-mono font-bold ${
                          highlightDifferencesOnly && h.metrics.safetyScore === bestSafety
                            ? 'text-emerald-700'
                            : 'text-emerald-600'
                        }`}
                      >
                        {h.metrics.safetyScore}
                      </span>
                    </div>
                  </td>
                ))}
              </tr>

              <tr className="hover:bg-slate-50/60 transition-colors">
                <td className="p-4 font-semibold text-slate-700 bg-slate-50/40">
                  国际患者支持与排期
                </td>
                {selectedHospitals.map((h) => (
                  <td key={h.id} className="p-4 border-l border-slate-200 space-y-1">
                    <div className="text-[11px] text-slate-700">
                      <strong>就医排期:</strong> {h.appointmentLeadTime}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      <strong>语言体系:</strong> {h.languages.join(' · ')}
                    </div>
                    <div className="text-[11px] text-teal-700 font-semibold">
                      <strong>费用梯队:</strong> {h.pricingTier}
                    </div>
                  </td>
                ))}
              </tr>

              <tr className="bg-slate-50/80">
                <td className="p-4 font-semibold text-slate-700 bg-slate-100/40">就医预约入口</td>
                {selectedHospitals.map((h) => (
                  <td key={h.id} className="p-4 border-l border-slate-200 space-y-2">
                    <button
                      type="button"
                      onClick={() => onBookHospital(h)}
                      className="cursor-pointer w-full py-2 px-3 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors text-center block"
                    >
                      预约此中心
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewDetails(h)}
                      className="cursor-pointer w-full py-1.5 px-3 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors text-center block"
                    >
                      查看专科全景
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
