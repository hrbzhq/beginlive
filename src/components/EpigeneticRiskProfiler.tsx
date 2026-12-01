import React, { useState, useMemo, useRef } from 'react';
import {
  Dna,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Upload,
  Download,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Building2,
  CalendarCheck,
  Calculator,
  Loader2,
  Activity,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { HOSPITALS_DATA, Hospital } from '../data/hospitals';
import {
  SIMULATED_DNA_PROFILES,
  PathwayCategory,
  VariantImpactType,
  analyzeEpigeneticRiskProfile,
  formatProfileAsRawReport,
  parseSimulatedDnaReportText,
} from '../data/epigeneticRiskData';

interface EpigeneticRiskProfilerProps {
  onSelectHospital?: (hospital: Hospital) => void;
  onBookHospital?: (hospital: Hospital) => void;
  onGoToCalculator?: () => void;
}

interface AiRiskProtocolResponse {
  executiveSummary: string;
  geneEnvironmentInteraction: string;
  drugNutrientCautions: string[];
  phases: {
    phaseTitle: string;
    window: string;
    targetLoci: string;
    actions: string[];
  }[];
  screeningSchedule: {
    assay: string;
    cadence: string;
    rationale: string;
  }[];
  matchedHospitalId: string;
  matchedHospitalName: string;
  disclaimer: string;
}

const PATHWAY_FILTERS: { id: 'all' | PathwayCategory; label: string }[] = [
  { id: 'all', label: '全部位点 (9)' },
  { id: 'neuro-longevity', label: '神经与 APOE' },
  { id: 'methylation-cycle', label: '甲基化周期' },
  { id: 'cardiometabolic', label: '心血管脂质' },
  { id: 'cellular-defense', label: '细胞防御 FOXO3' },
  { id: 'telomere-repair', label: '端粒与染色质' },
  { id: 'inflammation-sasp', label: '炎症与衰老细胞' },
];

const IMPACT_META: Record<
  VariantImpactType,
  { label: string; textClass: string; surfaceClass: string; activeBtnClass: string }
> = {
  protective: {
    label: '长寿保护表型',
    textClass: 'text-emerald-700',
    surfaceClass: 'bg-emerald-50/70 border-emerald-200',
    activeBtnClass: 'bg-emerald-600 text-white border-emerald-600',
  },
  neutral: {
    label: '基线常规型',
    textClass: 'text-slate-600',
    surfaceClass: 'bg-slate-50/80 border-slate-200',
    activeBtnClass: 'bg-slate-800 text-white border-slate-800',
  },
  elevated: {
    label: '中度易感风险',
    textClass: 'text-amber-700',
    surfaceClass: 'bg-amber-50/70 border-amber-200',
    activeBtnClass: 'bg-amber-600 text-white border-amber-600',
  },
  'high-risk': {
    label: '高风险优先干预',
    textClass: 'text-rose-700',
    surfaceClass: 'bg-rose-50/70 border-rose-200',
    activeBtnClass: 'bg-rose-600 text-white border-rose-600',
  },
};

export const EpigeneticRiskProfiler: React.FC<EpigeneticRiskProfilerProps> = ({
  onSelectHospital,
  onBookHospital,
  onGoToCalculator,
}) => {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(SIMULATED_DNA_PROFILES[0].id);
  const [genotypes, setGenotypes] = useState<Record<string, string>>(
    () => ({ ...SIMULATED_DNA_PROFILES[0].genotypes })
  );
  const [isCustomEdited, setIsCustomEdited] = useState<boolean>(false);
  const [activePathway, setActivePathway] = useState<'all' | PathwayCategory>('all');
  const [showRawImporter, setShowRawImporter] = useState<boolean>(false);
  const [rawInputText, setRawInputText] = useState<string>(() =>
    formatProfileAsRawReport(SIMULATED_DNA_PROFILES[0].genotypes)
  );
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // AI Genomic Protocol Synthesis state
  const [aiProtocol, setAiProtocol] = useState<AiRiskProtocolResponse | null>(null);
  const [aiSource, setAiSource] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeProfile = useMemo(
    () => SIMULATED_DNA_PROFILES.find((p) => p.id === selectedProfileId) || SIMULATED_DNA_PROFILES[0],
    [selectedProfileId]
  );

  const analysis = useMemo(() => analyzeEpigeneticRiskProfile(genotypes), [genotypes]);

  const filteredVariants = useMemo(() => {
    if (activePathway === 'all') return analysis.variants;
    return analysis.variants.filter((v) => v.locus.pathway === activePathway);
  }, [analysis.variants, activePathway]);

  const matchedHospitals = useMemo(() => {
    return analysis.recommendedHospitalIds
      .map((id) => HOSPITALS_DATA.find((h) => h.id === id))
      .filter((h): h is Hospital => Boolean(h));
  }, [analysis.recommendedHospitalIds]);

  const handleSelectProfile = (profileId: string) => {
    const profile = SIMULATED_DNA_PROFILES.find((p) => p.id === profileId);
    if (!profile) return;
    setSelectedProfileId(profileId);
    setGenotypes({ ...profile.genotypes });
    setRawInputText(formatProfileAsRawReport(profile.genotypes));
    setIsCustomEdited(false);
    setImportStatus(null);
    setAiProtocol(null);
    setAiError(null);
  };

  const handleToggleGenotype = (locusId: string, nextGenotype: string) => {
    setGenotypes((prev) => {
      const updated = { ...prev, [locusId]: nextGenotype };
      setRawInputText(formatProfileAsRawReport(updated));
      return updated;
    });
    setIsCustomEdited(true);
    setAiProtocol(null);
    setImportStatus(null);
  };

  const handleParseRawText = (textToParse: string) => {
    const { updatedGenotypes, matchedCount, matchedGenes } = parseSimulatedDnaReportText(
      textToParse,
      genotypes
    );
    if (matchedCount === 0) {
      setImportStatus('未识别到已知长寿 rsID 或基因位点（支持如 rs429358 ε3/ε4、rs1801133 TT、FOXO3 GG 格式）。');
      return;
    }
    setGenotypes(updatedGenotypes);
    setIsCustomEdited(true);
    setAiProtocol(null);
    setImportStatus(`已成功解析 ${matchedCount} 个位点：${matchedGenes.join('、')}`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setRawInputText(content);
      handleParseRawText(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSynthesizeAiProtocol = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const payload = {
        sampleTitle: isCustomEdited
          ? `${activeProfile.title}（自定义基因型修订）`
          : activeProfile.title,
        overallResilienceScore: analysis.overallResilienceScore,
        epigeneticDriftModifier: analysis.epigeneticDriftModifier,
        primaryVulnerabilityAxis: analysis.primaryVulnerabilityAxis,
        variants: analysis.variants.map((v) => ({
          id: v.locus.id,
          gene: v.locus.gene,
          rsId: v.locus.rsId,
          pathwayLabel: v.locus.pathwayLabel,
          genotype: v.selectedOption.genotype,
          impactType: v.selectedOption.impactType,
          effectSize: v.selectedOption.effectSize,
        })),
      };

      const res = await fetch('/api/epigenetic-risk-protocol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      setAiProtocol(data.protocol);
      setAiSource(data.source || 'gemini-4-hydrogen');
    } catch (err) {
      console.error('Failed to synthesize epigenetic risk protocol:', err);
      setAiError('推演请求暂时受限，请稍后重试；下方本地循证基因组方案仍可实时使用。');
    } finally {
      setAiLoading(false);
    }
  };

  const handleExportMarkdownReport = () => {
    const nowStr = new Date().toLocaleString('zh-CN');
    const lines = [
      `# ChronoGene 表观基因风险剖析与预防协议报告`,
      ``,
      `- **生成时间**：${nowStr}`,
      `- **样本方案**：${activeProfile.sampleCode} · ${activeProfile.title}${isCustomEdited ? '（含模拟自定义位点编辑）' : ''}`,
      `- **测序平台**：${activeProfile.chipPlatform}`,
      `- **基因组抗衰韧性总分**：${analysis.overallResilienceScore} / 100`,
      `- **表观遗传时钟漂移修正**：${analysis.epigeneticDriftModifier >= 0 ? '+' : ''}${analysis.epigeneticDriftModifier.toFixed(3)}x / 年`,
      `- **首要表观薄弱轴**：${analysis.primaryVulnerabilityAxis}`,
      `- **风险分层结论**：${analysis.riskLevelLabel}`,
      ``,
      `## 一、核心长寿 SNP 位点与表观甲基化机制`,
      ...analysis.variants.map(
        (v) =>
          `- **${v.locus.gene} (${v.locus.rsId}, Chr ${v.locus.chromosome})** · 基因型：\`${v.selectedOption.genotype}\` · [${IMPACT_META[v.selectedOption.impactType].label}] (${v.selectedOption.effectSize})\n  - 机制：${v.locus.epigeneticMechanism}\n  - 解读：${v.selectedOption.interpretation}`
      ),
      ``,
      `## 二、六维长寿通路韧性评分`,
      ...analysis.radarData.map(
        (d) => `- **${d.pathwayKey}**：${d.resilienceScore} / 100（百岁参考基准 ${d.centenarianBaseline}）`
      ),
      ``,
      `## 三、精准预防与营养干预方案`,
      ...analysis.protocolGroups.flatMap((g) => [`### ${g.title}`, ...g.items.map((i) => `- ${i}`), ``]),
      ...(aiProtocol
        ? [
            `## 四、AI 深度基因组交互推演 (${aiSource || 'ChronoGene'})`,
            `${aiProtocol.executiveSummary}`,
            ``,
            `### 基因-营养素与药物交互警示`,
            ...aiProtocol.drugNutrientCautions.map((c) => `- ${c}`),
            ``,
            `### 三阶段预防路线图`,
            ...aiProtocol.phases.flatMap((p) => [
              `#### ${p.phaseTitle} (${p.window}) — 目标：${p.targetLoci}`,
              ...p.actions.map((a) => `- ${a}`),
            ]),
            ``,
          ]
        : []),
      `> 注：本报告基于模拟 DNA 位点芯片分析与 2026 转化老年科学循证文献生成，仅用于健康管理与临床医生面诊沟通参考。`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ChronoGene-DNA-Risk-Protocol-${activeProfile.sampleCode}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice('已生成并下载 Markdown 基因风险与预防协议报告');
    window.setTimeout(() => setExportNotice(null), 3500);
  };

  const resilienceTone =
    analysis.overallResilienceScore >= 75
      ? 'text-emerald-700'
      : analysis.overallResilienceScore >= 55
      ? 'text-amber-700'
      : 'text-rose-700';

  const aiMatchedHospital = aiProtocol
    ? HOSPITALS_DATA.find((h) => h.id === aiProtocol.matchedHospitalId) || matchedHospitals[0]
    : null;

  return (
    <div className="space-y-6">
      {/* Sample Selector & Raw DNA Report Importer Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono font-semibold text-teal-700 uppercase tracking-wider">
              SNP × EPIGENOME RISK PROFILER · GRCh38 / EPICv2
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              表观基因风险剖析与长寿预防协议引擎
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
              基于全基因组/长寿 SNP 模拟芯片数据，解析 <span className="font-mono">FOXO3 · APOE · MTHFR · KLOTHO · SIRT6 · TERT · IL6</span> 等关键位点与 DNA 甲基化时钟漂移的交互效应，生成可落地的靶向预防方案。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowRawImporter((v) => !v)}
              className={`cursor-pointer px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                showRawImporter
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>导入 / 解析模拟 DNA 报告</span>
            </button>
            <button
              type="button"
              onClick={handleExportMarkdownReport}
              className="cursor-pointer px-3.5 py-2 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-700 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出基因协议 (.md)</span>
            </button>
          </div>
        </div>

        {/* Simulated DNA Sample Presets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {SIMULATED_DNA_PROFILES.map((profile) => {
            const isActive = profile.id === selectedProfileId;
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => handleSelectProfile(profile.id)}
                className={`cursor-pointer text-left p-3.5 rounded-xl border transition-all ${
                  isActive
                    ? 'bg-teal-50/70 border-teal-500 shadow-sm'
                    : 'bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                  <span className={isActive ? 'text-teal-700 font-semibold' : ''}>{profile.sampleCode}</span>
                  <span>{isActive ? (isCustomEdited ? '已微调位点' : '当前样本') : '点击加载'}</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 mt-1 line-clamp-1">
                  {profile.title}
                </div>
                <div className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                  {profile.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Sample Metadata Line (Unboxed Typography) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono">
            <span className="text-slate-800 font-semibold">{activeProfile.sampleCode}</span>
            <span>·</span>
            <span>{activeProfile.demographics}</span>
            <span>·</span>
            <span>{activeProfile.chipPlatform}</span>
            {isCustomEdited && (
              <>
                <span>·</span>
                <span className="text-teal-700 font-semibold">实时自定义模拟模式</span>
              </>
            )}
          </div>
          {isCustomEdited && (
            <button
              type="button"
              onClick={() => handleSelectProfile(selectedProfileId)}
              className="cursor-pointer text-xs font-medium text-slate-600 hover:text-teal-700 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置为预设样本基因型</span>
            </button>
          )}
        </div>

        {/* Inline Simulated Raw DNA / 23andMe / VCF Importer */}
        {showRawImporter && (
          <div className="p-4 rounded-xl bg-slate-900 text-slate-100 space-y-3 border border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  <span>模拟 DNA 原始报告解析器 (支持 23andMe / VCF / 制表符文本)</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  可直接修改下方任意 rsID 基因型（例如将 <span className="font-mono text-slate-200">rs429358</span> 改为 <span className="font-mono text-amber-300">ε4/ε4</span> 或 <span className="font-mono text-slate-200">rs1801133</span> 改为 <span className="font-mono text-rose-300">TT</span>），或上传本地 `.txt/.csv` 模拟报告。
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.csv,.vcf,.tsv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors"
                >
                  上传本地 .txt / .vcf
                </button>
                <button
                  type="button"
                  onClick={() => handleParseRawText(rawInputText)}
                  className="cursor-pointer px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-xs font-semibold text-white transition-colors"
                >
                  立即解析并重算风险
                </button>
              </div>
            </div>
            <textarea
              value={rawInputText}
              onChange={(e) => setRawInputText(e.target.value)}
              rows={6}
              spellCheck={false}
              className="w-full rounded-lg bg-slate-950 border border-slate-800 p-3 font-mono text-xs text-teal-100 focus:outline-none focus:border-teal-500"
            />
            {importStatus && (
              <div className="text-xs font-mono text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{importStatus}</span>
              </div>
            )}
          </div>
        )}

        {exportNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>

      {/* Key Genomic Telemetry Readouts (Tabular Nums) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
            GENOMIC RESILIENCE INDEX
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-mono font-bold tabular-nums ${resilienceTone}`}>
              {analysis.overallResilienceScore}
            </span>
            <span className="text-xs font-mono text-slate-400">/ 100</span>
          </div>
          <div className="text-xs text-slate-600 mt-1">{analysis.riskLevelLabel}</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
            EPIGENETIC PACE MODIFIER
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span
              className={`text-3xl font-mono font-bold tabular-nums ${
                analysis.epigeneticDriftModifier <= 0 ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {analysis.epigeneticDriftModifier >= 0 ? '+' : ''}
              {analysis.epigeneticDriftModifier.toFixed(3)}x
            </span>
            <span className="text-xs font-mono text-slate-400">/ yr</span>
          </div>
          <div className="text-xs text-slate-600 mt-1">先天 SNP 对 DunedinPACE 流速偏移</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
            VARIANT DISTRIBUTION
          </div>
          <div className="mt-2 flex items-baseline gap-3 font-mono tabular-nums">
            <span className="text-2xl font-bold text-emerald-700">{analysis.protectiveCount}</span>
            <span className="text-xs text-slate-400">保护</span>
            <span className="text-slate-300">/</span>
            <span className="text-2xl font-bold text-rose-700">{analysis.elevatedOrHighCount}</span>
            <span className="text-xs text-slate-400">需干预</span>
          </div>
          <div className="text-xs text-slate-600 mt-1">共解析 {analysis.variants.length} 个核心长寿位点</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
            PRIMARY VULNERABILITY AXIS
          </div>
          <div className="mt-2 text-base font-bold text-slate-900 leading-snug">
            {analysis.primaryVulnerabilityAxis}
          </div>
          <div className="text-xs text-slate-600 mt-1">建议优先针对此通路校准生活方式与追踪</div>
        </div>
      </div>

      {/* Main Split Console: 7 Cols SNP Matrix + 5 Cols Radar & Preventive Protocols */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Interactive Longevity SNP & Methylation Loci */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Dna className="w-4 h-4 text-teal-600" />
                <span>长寿关联 SNP 位点与表观遗传机制矩阵</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                点击任意基因型的等位组合按钮，即可实时推演不同基因型对甲基化通路及预防协议的影响
              </p>
            </div>
          </div>

          {/* Pathway Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {PATHWAY_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActivePathway(f.id)}
                className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  activePathway === f.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Variant Cards List */}
          <div className="space-y-3">
            {filteredVariants.map(({ locus, selectedOption }) => {
              const meta = IMPACT_META[selectedOption.impactType];
              return (
                <div
                  key={locus.id}
                  className={`rounded-xl border p-4 transition-colors ${meta.surfaceClass}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-bold text-slate-900">{locus.gene}</span>
                        <span className="text-xs font-mono text-slate-500">{locus.rsId}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs font-mono text-slate-500">Chr {locus.chromosome}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-slate-600">{locus.pathwayLabel}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs">
                        <span className={`font-semibold flex items-center gap-1 ${meta.textClass}`}>
                          {selectedOption.impactType === 'protective' ? (
                            <ShieldCheck className="w-3.5 h-3.5" />
                          ) : selectedOption.impactType === 'neutral' ? (
                            <Activity className="w-3.5 h-3.5" />
                          ) : (
                            <ShieldAlert className="w-3.5 h-3.5" />
                          )}
                          <span>{meta.label}</span>
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="font-mono tabular-nums text-slate-700 font-medium">
                          {selectedOption.effectSize}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="font-mono tabular-nums text-slate-600">
                          流速修正 {selectedOption.paceModifier >= 0 ? '+' : ''}
                          {selectedOption.paceModifier.toFixed(3)}x
                        </span>
                      </div>
                    </div>

                    {/* Interactive Genotype Switcher */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {locus.options.map((opt) => {
                        const isSelected = opt.genotype === selectedOption.genotype;
                        const optMeta = IMPACT_META[opt.impactType];
                        return (
                          <button
                            key={opt.genotype}
                            type="button"
                            onClick={() => handleToggleGenotype(locus.id, opt.genotype)}
                            title={opt.shortLabel}
                            className={`cursor-pointer px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                              isSelected
                                ? optMeta.activeBtnClass
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {opt.genotype.split(' ')[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-200/70 space-y-1.5 text-xs leading-relaxed">
                    <div className="text-slate-700">
                      <span className="font-semibold text-slate-900">基因型解读：</span>
                      {selectedOption.interpretation}
                    </div>
                    <div className="text-slate-600">
                      <span className="font-semibold text-slate-800">表观遗传机制：</span>
                      {locus.epigeneticMechanism}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 Columns: Recharts Radar + Preventive Protocols + AI Synthesis */}
        <div className="lg:col-span-5 space-y-5">
          {/* Dark Obsidian Pathway Radar Panel */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <div className="text-[11px] font-mono text-teal-400 uppercase tracking-wider">
                  6-AXIS PATHWAY RESILIENCE
                </div>
                <h4 className="text-sm font-bold text-white mt-0.5">
                  多通路表观基因抗衰韧性雷达图
                </h4>
              </div>
              <div className="text-right font-mono text-[11px] text-slate-400">
                <div>实线：当前样本</div>
                <div>虚线：百岁参考 (85)</div>
              </div>
            </div>

            <div className="h-64 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="72%" data={analysis.radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis
                    dataKey="axis"
                    tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 500 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    axisLine={false}
                  />
                  <Radar
                    name="百岁保护基准"
                    dataKey="centenarianBaseline"
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    fill="#64748b"
                    fillOpacity={0.1}
                  />
                  <Radar
                    name="当前基因韧性"
                    dataKey="resilienceScore"
                    stroke="#2dd4bf"
                    strokeWidth={2}
                    fill="#14b8a6"
                    fillOpacity={0.32}
                  />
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

            {/* Numeric Pathway Table */}
            <div className="mt-2 pt-3 border-t border-slate-800 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {analysis.radarData.map((d) => (
                <div key={d.pathwayKey} className="flex items-center justify-between">
                  <span className="text-slate-300 truncate">{d.axis}</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      d.resilienceScore >= 75
                        ? 'text-emerald-400'
                        : d.resilienceScore >= 58
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {d.resilienceScore}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Deterministic Evidence-Based Preventive Health Protocols */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900">靶向预防健康协议 (即时生成)</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  随 SNP 基因型实时重算的营养素、生活节律与复查追踪指南
                </p>
              </div>
              {onGoToCalculator && (
                <button
                  type="button"
                  onClick={onGoToCalculator}
                  className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1 shrink-0"
                >
                  <Calculator className="w-3.5 h-3.5 text-teal-600" />
                  <span>测算表观年龄</span>
                </button>
              )}
            </div>

            <div className="space-y-3.5">
              {analysis.protocolGroups.map((group) => (
                <div key={group.category} className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{group.title}</span>
                    <span
                      className={`text-[11px] font-mono font-semibold ${
                        group.priority === 'critical'
                          ? 'text-rose-700'
                          : group.priority === 'recommended'
                          ? 'text-teal-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {group.priority === 'critical'
                        ? '优先执行'
                        : group.priority === 'recommended'
                        ? '核心建议'
                        : '长期追踪'}
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                    {group.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <ChevronRight className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* AI Deep Synthesis Trigger */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <button
                type="button"
                disabled={aiLoading}
                onClick={handleSynthesizeAiProtocol}
                className="cursor-pointer w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>正在推演多基因交互表观方案...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-teal-400" />
                    <span>AI 深度基因组方案推演 (含药物/营养素交互与三阶段路线)</span>
                  </>
                )}
              </button>

              {aiError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}

              {aiProtocol && (
                <div className="rounded-xl bg-teal-50/50 border border-teal-200 p-4 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-teal-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                      <span>个性化多基因交互预防路线图</span>
                    </span>
                    <span className="font-mono text-[11px] text-teal-700">
                      {aiSource === 'gemini-4-hydrogen' ? 'Precision AI Engine' : 'Clinical Evidence Engine'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-800 leading-relaxed">{aiProtocol.executiveSummary}</p>

                  <div className="p-3 rounded-lg bg-white border border-teal-100 text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900">基因-表观环境交互机制：</span>
                    {aiProtocol.geneEnvironmentInteraction}
                  </div>

                  {/* Pharmacogenomic / Nutrient Cautions */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      <span>基因型特异营养素与药物交互注意</span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {aiProtocol.drugNutrientCautions.map((c, idx) => (
                        <li key={idx} className="leading-relaxed">
                          • {c}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 3 Phases */}
                  <div className="space-y-2">
                    {aiProtocol.phases.map((phase, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-white border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900">{phase.phaseTitle}</span>
                          <span className="font-mono text-teal-700">{phase.window}</span>
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">靶向位点：{phase.targetLoci}</div>
                        <ul className="space-y-1 pt-1 text-xs text-slate-700">
                          {phase.actions.map((act, aIdx) => (
                            <li key={aIdx}>• {act}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Screening Schedule */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-slate-900">推荐基因组随访复测时间表</div>
                    <div className="space-y-1.5">
                      {aiProtocol.screeningSchedule.map((item, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs">
                          <div className="flex items-center justify-between font-semibold text-slate-900">
                            <span>{item.assay}</span>
                            <span className="font-mono text-teal-700">{item.cadence}</span>
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">{item.rationale}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {aiMatchedHospital && (
                    <div className="p-3 rounded-lg bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono text-teal-400">MATCHED LONGEVITY CENTER</div>
                        <div className="text-xs font-bold mt-0.5">{aiMatchedHospital.name}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {onSelectHospital && (
                          <button
                            type="button"
                            onClick={() => onSelectHospital(aiMatchedHospital)}
                            className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium"
                          >
                            中心详情
                          </button>
                        )}
                        {onBookHospital && (
                          <button
                            type="button"
                            onClick={() => onBookHospital(aiMatchedHospital)}
                            className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-xs font-semibold"
                          >
                            预约面诊
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="text-[11px] text-slate-500 leading-relaxed">{aiProtocol.disclaimer}</div>
                </div>
              )}
            </div>
          </div>

          {/* Matched ChronoGene Medical Centers */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-teal-600" />
                <span>基于风险等位基因匹配的转化长寿中心</span>
              </div>
            </div>
            <div className="space-y-2.5">
              {matchedHospitals.map((hospital) => (
                <div
                  key={hospital.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{hospital.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {hospital.city} · {hospital.badge}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onSelectHospital && (
                      <button
                        type="button"
                        onClick={() => onSelectHospital(hospital)}
                        className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium transition-colors"
                      >
                        详情
                      </button>
                    )}
                    {onBookHospital && (
                      <button
                        type="button"
                        onClick={() => onBookHospital(hospital)}
                        className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <CalendarCheck className="w-3.5 h-3.5" />
                        <span>预约</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
