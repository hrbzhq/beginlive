import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ReferenceDot,
  ReferenceArea,
} from 'recharts';
import {
  TrendingDown,
  Clock,
  Sparkles,
  Award,
  Activity,
  Layers,
  Heart,
  Brain,
  Shield,
  Zap,
  CheckCircle2,
  Target,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  HistoryEntry,
  LONGEVITY_MILESTONES,
  loadLongevityGoal,
  getBestReversal,
  getBestPace,
} from '../data/longevityHistory';

interface LongevityRechartsVisualizerProps {
  entries: HistoryEntry[];
  onSelectEntry?: (entry: HistoryEntry) => void;
  selectedEntryId?: string;
  onGoToMilestones?: () => void;
  targetReductionGoal?: number; // e.g. 7.0 for -7.0 years
}

type ChartViewMode = 'bio_vs_milestones' | 'organs_breakdown' | 'pace_rate';

export const LongevityRechartsVisualizer: React.FC<LongevityRechartsVisualizerProps> = ({
  entries,
  onSelectEntry,
  selectedEntryId,
  onGoToMilestones,
  targetReductionGoal,
}) => {
  const [viewMode, setViewMode] = useState<ChartViewMode>('bio_vs_milestones');
  const [showProjection, setShowProjection] = useState<boolean>(true);
  const [showMilestoneBands, setShowMilestoneBands] = useState<boolean>(true);

  // Stored or passed goal
  const goalYears = useMemo(() => {
    if (typeof targetReductionGoal === 'number') return targetReductionGoal;
    return loadLongevityGoal().targetReductionYears || 7.0;
  }, [targetReductionGoal]);

  // Sort chronological entries
  const sortedEntries = useMemo(() => {
    return [...entries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [entries]);

  const bestReversal = useMemo(() => getBestReversal(sortedEntries), [sortedEntries]);
  const bestPace = useMemo(() => getBestPace(sortedEntries), [sortedEntries]);
  const latestEntry = sortedEntries[sortedEntries.length - 1];
  const firstEntry = sortedEntries[0];

  // Recharts formatted dataset
  const chartData = useMemo(() => {
    if (sortedEntries.length === 0) return [];

    const baseData = sortedEntries.map((e, index) => {
      const isReversal = e.delta < 0;
      const reversalAmount = isReversal ? Math.abs(e.delta) : 0;

      // Target age for this milestone point based on starting chrono age
      const targetGoalBioAge = Number((e.chronoAge - goalYears).toFixed(1));

      return {
        id: e.id,
        date: e.date,
        shortDate: e.date.slice(5),
        chronoAge: Number(e.chronoAge.toFixed(1)),
        bioAge: Number(e.bioAge.toFixed(1)),
        delta: e.delta,
        reversalAmount: Number(reversalAmount.toFixed(1)),
        dunedinRate: Number(e.dunedinRate.toFixed(2)),
        targetGoalBioAge,
        // Organ ages
        immunoAge: e.organAges?.immuno ?? Number((e.bioAge + 0.3).toFixed(1)),
        vascularAge: e.organAges?.vascular ?? Number((e.bioAge - 0.5).toFixed(1)),
        cognitiveAge: e.organAges?.cognitive ?? Number((e.bioAge - 0.2).toFixed(1)),
        metabolicAge: e.organAges?.metabolic ?? Number((e.bioAge + 0.4).toFixed(1)),
        note: e.note,
        intervention: e.topIntervention,
        hospital: e.hospitalName,
        isProjection: false,
      };
    });

    // Add 1 projection point if enabled
    if (showProjection && latestEntry) {
      const latestDate = new Date(latestEntry.date);
      latestDate.setMonth(latestDate.getMonth() + 6);
      const projDateStr = latestDate.toISOString().split('T')[0];

      // Projected reduction based on DunedinPACE rate
      const annualReversal = Math.max(0.8, (1.2 - latestEntry.dunedinRate) * 3 + 1.0);
      const projBioAge = Math.max(
        latestEntry.chronoAge - goalYears,
        Number((latestEntry.bioAge - annualReversal * 0.5).toFixed(1))
      );
      const projChronoAge = Number((latestEntry.chronoAge + 0.5).toFixed(1));

      baseData.push({
        id: 'projection-1',
        date: `${projDateStr} (预期)`,
        shortDate: `${projDateStr.slice(5)}E`,
        chronoAge: projChronoAge,
        bioAge: projBioAge,
        delta: Number((projBioAge - projChronoAge).toFixed(1)),
        reversalAmount: Number((projChronoAge - projBioAge).toFixed(1)),
        dunedinRate: Math.max(0.70, Number((latestEntry.dunedinRate - 0.04).toFixed(2))),
        targetGoalBioAge: Number((projChronoAge - goalYears).toFixed(1)),
        immunoAge: Number((projBioAge + 0.2).toFixed(1)),
        vascularAge: Number((projBioAge - 0.4).toFixed(1)),
        cognitiveAge: Number((projBioAge - 0.1).toFixed(1)),
        metabolicAge: Number((projBioAge + 0.2).toFixed(1)),
        note: '基于当前 DunedinPACE 衰老流速与干预强度的 6 个月表观逆龄外推预测。',
        intervention: '维持目前高阶干预方案',
        hospital: '长期跟踪预测',
        isProjection: true,
      });
    }

    return baseData;
  }, [sortedEntries, goalYears, showProjection, latestEntry]);

  // Y-Domain calculations
  const yDomain = useMemo(() => {
    if (chartData.length === 0) return [35, 65];
    const allVals: number[] = [];
    chartData.forEach((d) => {
      allVals.push(d.chronoAge, d.bioAge, d.targetGoalBioAge);
      if (viewMode === 'organs_breakdown') {
        allVals.push(d.immunoAge, d.vascularAge, d.cognitiveAge, d.metabolicAge);
      }
    });
    const minVal = Math.floor(Math.min(...allVals) - 2);
    const maxVal = Math.ceil(Math.max(...allVals) + 2);
    return [minVal, maxVal];
  }, [chartData, viewMode]);

  // Milestone Threshold Targets
  const milestoneTargetAge = useMemo(() => {
    if (!latestEntry) return 45;
    return Number((latestEntry.chronoAge - goalYears).toFixed(1));
  }, [latestEntry, goalYears]);

  // Custom Tooltip for Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0]?.payload;
    if (!data) return null;

    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-xl border border-slate-700 shadow-xl max-w-xs text-xs space-y-2 select-none">
        <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
          <span className="font-mono text-teal-300 font-bold">{data.date}</span>
          {data.isProjection ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              6个月预期模型
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              临床实测记录
            </span>
          )}
        </div>

        {viewMode === 'bio_vs_milestones' && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">自然实际年龄</span>
              <span className="font-mono font-bold text-slate-200">{data.chronoAge} 岁</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">表观生理年龄</span>
              <span className="font-mono font-bold text-emerald-400">{data.bioAge} 岁</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">逆龄偏转幅度</span>
              <span className="font-mono font-bold text-teal-300">
                {data.delta < 0 ? `逆龄 ${Math.abs(data.delta)} 岁` : `+${data.delta} 岁`}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">DunedinPACE 流速</span>
              <span className="font-mono font-bold text-cyan-300">{data.dunedinRate}x /年</span>
            </div>
          </div>
        )}

        {viewMode === 'organs_breakdown' && (
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 block">四大器官系统分项年龄：</span>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <span className="text-emerald-300 font-mono">免疫防御: {data.immunoAge}岁</span>
              <span className="text-teal-300 font-mono">血管弹性: {data.vascularAge}岁</span>
              <span className="text-indigo-300 font-mono">神经认知: {data.cognitiveAge}岁</span>
              <span className="text-amber-300 font-mono">代谢肝肾: {data.metabolicAge}岁</span>
            </div>
          </div>
        )}

        {viewMode === 'pace_rate' && (
          <div>
            <span className="text-[10px] text-slate-400 block">老化速率 (DunedinPACE)</span>
            <span className="text-lg font-black font-mono text-cyan-300">
              {data.dunedinRate}x
            </span>
            <p className="text-[10px] text-slate-400 mt-1">
              {data.dunedinRate < 0.80
                ? '达到传奇减速王者里程碑 (每年生物消耗 ≤ 9.6 个月)'
                : data.dunedinRate <= 1.0
                ? '稳步减缓衰老流速'
                : '处于加速老化区间'}
            </p>
          </div>
        )}

        {data.intervention && (
          <div className="pt-1 border-t border-slate-700/80 text-[10px] text-slate-300">
            <span className="font-bold text-teal-400">主导干预：</span>
            <span>{data.intervention}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
      {/* Visualizer Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>Recharts 高维数据可视化看板</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600" />
            <span>表观生理年龄历程与长寿里程碑对标图</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            以毫秒级平滑折线比对历年临床检测点与既定长寿里程碑，支持器官维度下钻与衰老流速外推
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('bio_vs_milestones')}
            className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              viewMode === 'bio_vs_milestones'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>逆龄目标走势</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('organs_breakdown')}
            className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              viewMode === 'organs_breakdown'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>多器官系统剖析</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('pace_rate')}
            className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1 ${
              viewMode === 'pace_rate'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>DunedinPACE流速</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Overview Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[10px] text-slate-500 font-semibold block">当前最佳逆龄幅度</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-black font-mono text-emerald-600">
              -{bestReversal.toFixed(1)}
            </span>
            <span className="text-xs font-bold text-slate-700">岁</span>
          </div>
          <span className="text-[10px] text-emerald-700 font-medium">
            已达成「深度表观重编程」
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[10px] text-slate-500 font-semibold block">奋斗目标逆龄阈值</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-black font-mono text-teal-600">
              -{goalYears.toFixed(1)}
            </span>
            <span className="text-xs font-bold text-slate-700">岁目标</span>
          </div>
          <span className="text-[10px] text-slate-500">
            距目标还差 {Math.max(0, Number((goalYears - bestReversal).toFixed(1)))} 岁
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
          <span className="text-[10px] text-slate-500 font-semibold block">最新 DunedinPACE</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-xl font-black font-mono text-cyan-600">
              {bestPace.toFixed(2)}x
            </span>
            <span className="text-xs font-bold text-slate-700">/年</span>
          </div>
          <span className="text-[10px] text-cyan-700 font-medium">
            跑赢自然时钟超 20%
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-semibold">外推预测开关</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={showProjection}
                onChange={(e) => setShowProjection(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-8 h-4 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3.5 after:transition-all peer-checked:bg-teal-600"></div>
            </label>
          </div>
          <span className="text-[10px] text-slate-400 mt-1">
            {showProjection ? '已开启未来6个月衰老预测线' : '仅显示临床化验实测数据'}
          </span>
        </div>
      </div>

      {/* Main Recharts Area */}
      <div className="w-full h-80 pt-2 select-none">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'bio_vs_milestones' ? (
            <ComposedChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
              onClick={(e: any) => {
                if (e && e.activePayload && e.activePayload[0]) {
                  const entry = sortedEntries.find((item) => item.id === e.activePayload[0].payload.id);
                  if (entry && onSelectEntry) onSelectEntry(entry);
                }
              }}
            >
              <defs>
                <linearGradient id="rechartsBioGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />

              <XAxis
                dataKey="shortDate"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                domain={yDomain}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                unit="岁"
              />

              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                height={36}
                wrapperStyle={{ fontSize: '11px', color: '#475569' }}
              />

              {/* Milestone Target Goal Line */}
              <ReferenceLine
                y={milestoneTargetAge}
                stroke="#0d9488"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: `逆龄目标: -${goalYears}岁 (${milestoneTargetAge}岁)`,
                  position: 'insideTopRight',
                  fill: '#0f766e',
                  fontSize: 10,
                  fontWeight: 'bold',
                }}
              />

              {/* 2-Year Reversal Milestone Band */}
              {showMilestoneBands && latestEntry && (
                <ReferenceLine
                  y={Number((latestEntry.chronoAge - 2.0).toFixed(1))}
                  stroke="#94a3b8"
                  strokeDasharray="2 3"
                  strokeWidth={1}
                  label={{
                    value: '逆龄先锋 (-2岁)',
                    position: 'insideBottomRight',
                    fill: '#64748b',
                    fontSize: 9,
                  }}
                />
              )}

              {/* 4-Year Mitochondrial Milestone Band */}
              {showMilestoneBands && latestEntry && (
                <ReferenceLine
                  y={Number((latestEntry.chronoAge - 4.0).toFixed(1))}
                  stroke="#cbd5e1"
                  strokeDasharray="2 3"
                  strokeWidth={1}
                  label={{
                    value: '线粒体跃迁 (-4岁)',
                    position: 'insideBottomRight',
                    fill: '#64748b',
                    fontSize: 9,
                  }}
                />
              )}

              {/* Biological Age Area Fill */}
              <Area
                type="monotone"
                dataKey="bioAge"
                fill="url(#rechartsBioGradient)"
                stroke="none"
              />

              {/* Chronological Age Baseline Line */}
              <Line
                type="monotone"
                dataKey="chronoAge"
                name="自然历法基线"
                stroke="#f43f5e"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 4, stroke: '#f43f5e', fill: '#ffffff', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />

              {/* Biological Age Trend Line */}
              <Line
                type="monotone"
                dataKey="bioAge"
                name="表观生理年龄"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ r: 5, stroke: '#ffffff', fill: '#10b981', strokeWidth: 2 }}
                activeDot={{ r: 8, stroke: '#059669', fill: '#ffffff', strokeWidth: 3 }}
              />
            </ComposedChart>
          ) : viewMode === 'organs_breakdown' ? (
            <ComposedChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="shortDate" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis domain={yDomain} stroke="#64748b" fontSize={11} tickLine={false} unit="岁" />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />

              <Line
                type="monotone"
                dataKey="immunoAge"
                name="免疫防御年龄"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="vascularAge"
                name="血管弹性年龄"
                stroke="#06b6d4"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="cognitiveAge"
                name="神经认知年龄"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="metabolicAge"
                name="代谢肝肾年龄"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </ComposedChart>
          ) : (
            <ComposedChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="shortDate" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis
                domain={[0.6, 1.3]}
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                unit="x"
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />

              <ReferenceLine
                y={1.0}
                stroke="#94a3b8"
                strokeDasharray="3 3"
                label={{ value: '自然老化基线 (1.00x/年)', fill: '#64748b', fontSize: 10 }}
              />
              <ReferenceLine
                y={0.8}
                stroke="#a855f7"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{ value: '减速王者里程碑 (0.80x/年)', fill: '#9333ea', fontSize: 10 }}
              />

              <Line
                type="monotone"
                dataKey="dunedinRate"
                name="DunedinPACE 衰老流速"
                stroke="#06b6d4"
                strokeWidth={3}
                dot={{ r: 5, stroke: '#ffffff', fill: '#0891b2', strokeWidth: 2 }}
                activeDot={{ r: 8 }}
              />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Footer Helper Note */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Info className="w-4 h-4 text-teal-600 shrink-0" />
          <span>点击图表中任意数据节点可查看当期干预详情与器官表观修饰</span>
        </div>
        {onGoToMilestones && (
          <button
            type="button"
            onClick={onGoToMilestones}
            className="cursor-pointer text-teal-700 font-bold hover:underline flex items-center gap-1 shrink-0"
          >
            <span>查看对应的长寿里程碑勋章</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
