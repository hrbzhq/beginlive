import React, { useState, useMemo } from 'react';
import {
  SUCCESS_STORIES,
  SuccessStory,
  THERAPY_FILTER_OPTIONS,
} from '../data/successStories';
import { Hospital } from '../data/hospitals';
import { StarshipStoryTheater } from './StarshipStoryTheater';
import {
  Sparkles,
  TrendingDown,
  Award,
  Dna,
  ShieldCheck,
  Building2,
  Activity,
  ArrowRight,
  Filter,
  MessageSquareHeart,
  RefreshCw,
  Zap,
  Search,
  Download,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface SuccessStoriesSectionProps {
  hospitals: Hospital[];
  onSelectHospital: (hospital: Hospital) => void;
  onBookHospital: (hospital: Hospital) => void;
  onOpenConsultWithTopic?: (topic: string) => void;
}

export const SuccessStoriesSection: React.FC<SuccessStoriesSectionProps> = ({
  hospitals,
  onSelectHospital,
  onBookHospital,
  onOpenConsultWithTopic,
}) => {
  const [stories, setStories] = useState<SuccessStory[]>(SUCCESS_STORIES);
  const [selectedTherapy, setSelectedTherapy] = useState<string>('all');
  const [selectedAgeBracket, setSelectedAgeBracket] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'reversal' | 'pace' | 'duration'>('reversal');
  const [showCohortChart, setShowCohortChart] = useState<boolean>(true);
  const [showStarshipStory, setShowStarshipStory] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [showGeneratorModal, setShowGeneratorModal] = useState<boolean>(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Generator form state
  const [genTherapy, setGenTherapy] = useState<string>('senolytics');
  const [genAge, setGenAge] = useState<number>(55);
  const [genGender, setGenGender] = useState<string>('男');
  const [genHospital, setGenHospital] = useState<string>('梅奥医学中心 (Mayo Clinic)');

  // Filter & Sort logic
  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = stories.filter((story) => {
      const matchesTherapy = selectedTherapy === 'all' || story.therapyCategory === selectedTherapy;
      const matchesAge =
        selectedAgeBracket === 'all' ||
        (selectedAgeBracket === 'under50' && story.age < 50) ||
        (selectedAgeBracket === '50to60' && story.age >= 50 && story.age < 60) ||
        (selectedAgeBracket === 'over60' && story.age >= 60);
      const matchesQuery =
        !q ||
        story.name.toLowerCase().includes(q) ||
        story.hospitalName.toLowerCase().includes(q) ||
        story.therapyProtocol.toLowerCase().includes(q) ||
        story.headline.toLowerCase().includes(q) ||
        story.epigeneticClock.toLowerCase().includes(q);

      return matchesTherapy && matchesAge && matchesQuery;
    });

    return list.sort((a, b) => {
      if (sortBy === 'pace') {
        const dropA = (a.dunedinPaceBefore - a.dunedinPaceAfter) / a.dunedinPaceBefore;
        const dropB = (b.dunedinPaceBefore - b.dunedinPaceAfter) / b.dunedinPaceBefore;
        return dropB - dropA;
      }
      if (sortBy === 'duration') return a.durationMonths - b.durationMonths;
      return a.deltaYears - b.deltaYears; // more negative = stronger reversal
    });
  }, [stories, selectedTherapy, selectedAgeBracket, searchQuery, sortBy]);

  const cohortChartData = useMemo(
    () =>
      filteredStories.slice(0, 8).map((s) => ({
        subject: `${s.name} (${s.therapyCategoryLabel.slice(0, 4)})`,
        干预前表观年龄: s.preBioAge,
        干预后表观年龄: s.postBioAge,
      })),
    [filteredStories]
  );

  const handleExportStoryBrief = (story: SuccessStory) => {
    const content = [
      `# ChronoGene 逆龄实证病例档案 · ${story.name}`,
      ``,
      `- **就诊中心**：${story.hospitalName} (${story.hospitalCountry})`,
      `- **干预方案**：${story.therapyProtocol} (${story.durationMonths} 个月)`,
      `- **表观时钟测定**：${story.epigeneticClock}`,
      `- **身份证年龄 / 干预前 / 干预后**：${story.chronologicalAge} 岁 / ${story.preBioAge} 岁 / ${story.postBioAge} 岁（净逆转 ${story.deltaYears} 岁）`,
      `- **DunedinPACE 流速变化**：${story.dunedinPaceBefore}x ➔ ${story.dunedinPaceAfter}x / 年`,
      ``,
      `## 核心生物标志物改善`,
      ...story.keyBiomarkers.map((b) => `- **${b.name}**：${b.before} ➔ ${b.after} (${b.improvement})`),
      ``,
      `## 专家临床小结`,
      `${story.clinicalNotes}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChronoGene-Case-${story.id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Calculate summary metrics from current dataset
  const avgDelta = (
    stories.reduce((acc, s) => acc + s.deltaYears, 0) / stories.length
  ).toFixed(1);
  const avgPaceDeceleration = (
    stories.reduce((acc, s) => acc + (1 - s.dunedinPaceAfter / s.dunedinPaceBefore), 0) /
    stories.length *
    100
  ).toFixed(1);
  const maxDelta = Math.min(...stories.map((s) => s.deltaYears)).toFixed(1);

  // AI Generation trigger
  const handleGenerateStory = async () => {
    setIsGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          therapyCategory: genTherapy,
          userAge: genAge,
          gender: genGender,
          preferredHospital: genHospital,
        }),
      });

      if (!res.ok) throw new Error('Generation failed');
      const data = await res.json();
      if (data.story) {
        setStories((prev) => [data.story, ...prev]);
        setShowGeneratorModal(false);
      }
    } catch (err) {
      console.error('Error generating story:', err);
      setGenError('生成案例时连接服务器失败，请稍后重试。');
    } finally {
      setIsGenerating(false);
    }
  };

  const findHospital = (hospitalId: string) => {
    return hospitals.find((h) => h.id === hospitalId) || hospitals[0];
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hero Telemetry Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-teal-900/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-1/3 w-80 h-80 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>多中心人体临床实证 · 生物学表观年龄逆转档案</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans">
              全球长寿医学中心 · 逆龄实证案例库
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              遵循哈佛、梅奥、巴克及瑞士 CLP 等顶尖医学中心 2026 多维度表观时钟标准：结合 DamAge/AdaptAge 因果时钟、SystemsAge 11大器官系统评分、GrimAge 3.0 与 DunedinPACE 随访测定，呈现真实细胞重塑蜕变。
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => {
                setGenError(null);
                setShowGeneratorModal(true);
              }}
              className="cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white text-xs font-bold shadow-md border border-teal-300/30 transition-all duration-200 transform hover:scale-[1.02]"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>AI 模拟生成专属逆龄实证</span>
            </button>
          </div>
        </div>

        {/* Aggregate Reversal Stats Cards */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10 pt-6 border-t border-teal-900/60">
          <div className="bg-slate-800/60 backdrop-blur-xs rounded-2xl p-4 border border-teal-800/40">
            <div className="text-slate-400 text-xs flex items-center gap-1.5 font-medium">
              <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
              <span>平均表观年龄逆转</span>
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1 font-mono tabular-nums">
              {avgDelta} <span className="text-xs font-normal text-slate-300">岁 (Years)</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">DamAge + GrimAge 3.0 校准</div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-xs rounded-2xl p-4 border border-teal-800/40">
            <div className="text-slate-400 text-xs flex items-center gap-1.5 font-medium">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>DunedinPACE 减速率</span>
            </div>
            <div className="text-2xl font-black text-cyan-400 mt-1 font-mono tabular-nums">
              -{avgPaceDeceleration}%
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">生理时钟流速减缓</div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-xs rounded-2xl p-4 border border-teal-800/40">
            <div className="text-slate-400 text-xs flex items-center gap-1.5 font-medium">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>最高单例逆龄突破</span>
            </div>
            <div className="text-2xl font-black text-amber-400 mt-1 font-mono tabular-nums">
              {maxDelta} <span className="text-xs font-normal text-slate-300">岁</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">瑞士 CLP 细胞活化</div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-xs rounded-2xl p-4 border border-teal-800/40">
            <div className="text-slate-400 text-xs flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-300" />
              <span>临床多组学校验率</span>
            </div>
            <div className="text-2xl font-black text-teal-300 mt-1 font-mono tabular-nums">
              100%
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">同行评议算法验证</div>
          </div>
        </div>
      </div>

      {/* Interactive Starship Chronicle Theater (Okinawa Naha · Andromeda Chrysalis) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="text-xs font-semibold text-slate-700">
            特约虚构长篇纪实：德克萨斯爱尔兰人赴冲绳那霸「仙女座克莉丝号」飞船年轻化医疗全录
          </div>
          <button
            type="button"
            onClick={() => setShowStarshipStory((v) => !v)}
            className="cursor-pointer px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
          >
            {showStarshipStory ? '收起七章互动故事剧场' : '展开七章互动故事剧场'}
          </button>
        </div>

        {showStarshipStory && (
          <StarshipStoryTheater onOpenConsultWithTopic={onOpenConsultWithTopic} />
        )}
      </div>

      {/* Therapy Filter Selector */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-teal-600" />
            <span className="text-xs font-bold text-slate-900">按抗衰疗法筛选 (Filter by Therapy):</span>
          </div>

          {/* Age Bracket Selector */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500 mr-1 hidden sm:inline">受试者年龄段:</span>
            {[
              { id: 'all', label: '全部年龄' },
              { id: 'under50', label: '< 50 岁' },
              { id: '50to60', label: '50 - 59 岁' },
              { id: 'over60', label: '60+ 岁' },
            ].map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedAgeBracket(b.id)}
                className={`cursor-pointer px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  selectedAgeBracket === b.id
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Therapy Options Horizontal Chips + Search & Sort */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {THERAPY_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setSelectedTherapy(opt.id)}
                className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  selectedTherapy === opt.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                <span>{opt.label}</span>
                {opt.id !== 'all' && (
                  <span className="font-mono text-[10px] opacity-80">
                    ({stories.filter((s) => s.therapyCategory === opt.category).length})
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="检索中心/时钟/疗法..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-500 w-44"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium"
            >
              <option value="reversal">按净逆龄年数排序</option>
              <option value="pace">按 DunedinPACE 降幅排序</option>
              <option value="duration">按疗程周期最短排序</option>
            </select>
            <button
              type="button"
              onClick={() => setShowCohortChart((v) => !v)}
              className={`cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-colors ${
                showCohortChart
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>队列对照图</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Recharts Cohort Pre/Post BioAge Comparison */}
      {showCohortChart && cohortChartData.length > 0 && (
        <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="text-[11px] font-mono text-teal-400 uppercase tracking-wider">
                PRE VS POST EPIGENETIC AGE COHORT DELTA
              </div>
              <h3 className="text-sm font-bold text-white mt-0.5">
                入组实证受试者干预前后表观生物年龄对比图 ({cohortChartData.length} 例)
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">SystemsAge / GrimAge 3.0 (Years)</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cohortChartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="subject" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} domain={['dataMin - 4', 'dataMax + 2']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="干预前表观年龄" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="干预后表观年龄" fill="#14b8a6" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Stories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredStories.map((story) => {
          const hosp = findHospital(story.hospitalId);
          const paceDelta = Math.round(
            ((story.dunedinPaceAfter - story.dunedinPaceBefore) / story.dunedinPaceBefore) * 100
          );

          return (
            <div
              key={story.id}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between hover:border-teal-300 relative group"
            >
              <div className="space-y-5">
                {/* Header: Patient Bio, Location, Therapy Badge */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-600 to-cyan-500 text-white flex items-center justify-center font-bold text-base shadow-sm ring-2 ring-teal-100 shrink-0">
                      {story.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900 leading-tight">
                          {story.name}
                        </h3>
                        <span className="text-xs text-slate-500 font-medium">
                          {story.age}岁 ({story.gender})
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <span>{story.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-400">{story.occupation}</span>
                      </div>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200/60 shrink-0">
                    {story.therapyCategoryLabel}
                  </span>
                </div>

                {/* Biological Age Reversal Metric Card */}
                <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white p-4 sm:p-5 rounded-2xl relative overflow-hidden shadow-inner">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-xs text-teal-300 font-semibold">
                      <Dna className="w-3.5 h-3.5 text-teal-400" />
                      <span>{story.epigeneticClock} 测定对比</span>
                    </div>
                    <span className="text-[11px] text-slate-300 bg-teal-500/20 px-2 py-0.5 rounded-md border border-teal-400/30">
                      疗程周期: {story.durationMonths} 个月
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center py-1 bg-white/5 rounded-xl border border-white/10">
                    <div>
                      <div className="text-[11px] text-slate-400">身份证生理年龄</div>
                      <div className="text-lg font-bold text-slate-200 font-mono tabular-nums mt-0.5">
                        {story.chronologicalAge} 岁
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-amber-300">干预前表观年龄</div>
                      <div className="text-lg font-bold text-amber-400 font-mono tabular-nums mt-0.5">
                        {story.preBioAge} 岁
                      </div>
                    </div>

                    <div className="bg-emerald-500/20 rounded-lg p-0.5 border border-emerald-400/30">
                      <div className="text-[11px] text-emerald-300 font-semibold">干预后表观年龄</div>
                      <div className="text-lg font-black text-emerald-400 font-mono tabular-nums mt-0.5">
                        {story.postBioAge} 岁
                      </div>
                    </div>
                  </div>

                  {/* Highlight Reversal Pill */}
                  <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-300 text-[11px]">净表观年龄逆转:</span>
                      <span className="text-base font-extrabold text-emerald-400 font-mono tabular-nums">
                        {story.deltaYears} 岁
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-cyan-300 tabular-nums">
                      <span>DunedinPACE: {story.dunedinPaceBefore} ➔ {story.dunedinPaceAfter}</span>
                      <span className="text-emerald-400 font-bold">({paceDelta}%)</span>
                    </div>
                  </div>
                </div>

                {/* Headline & Testimonial Quote */}
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-900 leading-snug group-hover:text-teal-700 transition-colors">
                    “{story.headline}”
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                    "{story.testimonial}"
                  </p>
                </div>

                {/* Key Biomarkers Table */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-teal-600" />
                    <span>核心生物标志物改善矩阵 (Biomarker Delta):</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {story.keyBiomarkers.map((bm, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between"
                      >
                        <span className="text-[11px] font-semibold text-slate-700 truncate">
                          {bm.name}
                        </span>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="text-[10px] text-slate-400 font-mono">
                            {bm.before} ➔ {bm.after}
                          </span>
                          <span
                            className={`text-[11px] font-bold font-mono ${
                              bm.improvement.includes('+')
                                ? 'text-teal-600'
                                : 'text-emerald-600'
                            }`}
                          >
                            {bm.improvement}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hospital and Doctor Clinical Notes */}
                <div className="bg-teal-50/60 p-3 rounded-xl border border-teal-100 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-teal-900 font-semibold">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-teal-700" />
                      <span>{story.hospitalName}</span>
                    </span>
                    <span className="text-teal-700">{story.hospitalCountry}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    <strong className="text-teal-900">主任专家科研小结：</strong>
                    {story.clinicalNotes}
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <button
                  onClick={() => onOpenConsultWithTopic?.(`${story.name}在${story.hospitalName}接受的【${story.therapyCategoryLabel}】逆龄${Math.abs(story.deltaYears)}岁案例`)}
                  className="cursor-pointer inline-flex items-center gap-1.5 font-bold text-teal-700 hover:text-teal-800 transition-colors"
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                  <span>咨询此案疗法详情</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportStoryBrief(story)}
                    className="cursor-pointer px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg font-medium inline-flex items-center gap-1 transition-colors"
                    title="导出此案例档案 (.md)"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>导出档案</span>
                  </button>

                  <button
                    onClick={() => onSelectHospital(hosp)}
                    className="cursor-pointer px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold transition-colors"
                  >
                    医院详情
                  </button>

                  <button
                    onClick={() => onBookHospital(hosp)}
                    className="cursor-pointer px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white rounded-lg font-bold shadow-xs transition-colors inline-flex items-center gap-1"
                  >
                    <span>预约同款方案</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Story Generator Modal */}
      {showGeneratorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 space-y-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  AI 临床表观逆龄实证生成器
                </h3>
              </div>
              <button
                onClick={() => setShowGeneratorModal(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              输入您的目标疗法、期望年龄段与关注的国际医学中心，Gemini AI 将基于 2026 同行评议临床试验（ER-100、TPE+IVIG、Urolithin A、SystemsAge 等）与因果表观时钟模型，生成结构化案例与生物标志物前后对照。
            </p>

            {genError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {genError}
              </div>
            )}

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  1. 选择抗衰干预疗法：
                </label>
                <select
                  value={genTherapy}
                  onChange={(e) => setGenTherapy(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium"
                >
                  <option value="senolytics">Senolytics 靶向清除 (梅奥 D+Q / TPE 血浆置换方案)</option>
                  <option value="reprogramming">山中因子局部重编程 (哈佛 / ER-100 OSK 临床方案)</option>
                  <option value="hbot">高压氧反常再生 (以色列沙巴中心 2.0 ATA 方案)</option>
                  <option value="stemcell">干细胞与外泌体 (协和与中科院 SIRT6 方案)</option>
                  <option value="nmn">临床级静脉 NMN / NAD+ (东京大学医院方案)</option>
                  <option value="caakg">CaAKG / Urolithin A 线粒体自噬与代谢调控 (巴克研究所方案)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">
                    2. 受试者生理年龄：
                  </label>
                  <input
                    type="number"
                    min="30"
                    max="85"
                    value={genAge}
                    onChange={(e) => setGenAge(parseInt(e.target.value, 10) || 50)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1.5">
                    3. 受试者性别：
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setGenGender('男')}
                      className={`cursor-pointer flex-1 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        genGender === '男'
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      男
                    </button>
                    <button
                      type="button"
                      onClick={() => setGenGender('女')}
                      className={`cursor-pointer flex-1 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        genGender === '女'
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      女
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  4. 首选开展医院：
                </label>
                <select
                  value={genHospital}
                  onChange={(e) => setGenHospital(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium"
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={`${h.name} (${h.country})`}>
                      {h.name} · {h.country}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowGeneratorModal(false)}
                disabled={isGenerating}
                className="cursor-pointer px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                取消
              </button>

              <button
                type="button"
                onClick={handleGenerateStory}
                disabled={isGenerating}
                className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs font-bold shadow-md transition-colors disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>AI 演算甲基化与标志物中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>即刻生成实证案例</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
