import React, { useState, useMemo } from 'react';
import {
  TrendingDown,
  Clock,
  Calendar,
  Sparkles,
  PlusCircle,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Award,
  ArrowDownRight,
  Info,
  X,
  Dna,
  ShieldCheck,
  ChevronRight,
  Activity,
} from 'lucide-react';
import {
  HistoryEntry,
  DEFAULT_HISTORY_ENTRIES,
  saveHistoryEntries,
  getBestReversal,
  getBestPace,
} from '../data/longevityHistory';
import { LongevityRechartsVisualizer } from './LongevityRechartsVisualizer';

interface BiologicalAgeHistoryProps {
  entries: HistoryEntry[];
  onUpdateEntries: (entries: HistoryEntry[]) => void;
  onGoToMilestones?: () => void;
  onGoToCalculator?: () => void;
}

export const BiologicalAgeHistory: React.FC<BiologicalAgeHistoryProps> = ({
  entries,
  onUpdateEntries,
  onGoToMilestones,
  onGoToCalculator,
}) => {
  const [selectedEntryId, setSelectedEntryId] = useState<string>(
    entries.length > 0 ? entries[entries.length - 1].id : ''
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [historyFeedback, setHistoryFeedback] = useState<string | null>(null);

  // Form state for adding manual record
  const [formDate, setFormDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [formChronoAge, setFormChronoAge] = useState<number>(51);
  const [formBioAge, setFormBioAge] = useState<number>(44);
  const [formDunedin, setFormDunedin] = useState<number>(0.75);
  const [formTopIntervention, setFormTopIntervention] = useState<string>('高压氧舱 + 尿石素A线粒体自噬');
  const [formHospital, setFormHospital] = useState<string>('哈佛医学院保罗·格伦中心');
  const [formNote, setFormNote] = useState<string>('复查 DamAge/SystemsAge 表观遗传时钟，持续巩固逆龄指标。');

  // Sorted entries chronologically
  const sortedEntries = useMemo(() => {
    return [...entries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [entries]);

  // Selected entry object
  const selectedEntry = useMemo(() => {
    return sortedEntries.find((e) => e.id === selectedEntryId) || sortedEntries[sortedEntries.length - 1];
  }, [sortedEntries, selectedEntryId]);

  // Overall statistics
  const bestReversal = useMemo(() => getBestReversal(sortedEntries), [sortedEntries]);
  const bestPace = useMemo(() => getBestPace(sortedEntries), [sortedEntries]);
  const latestEntry = sortedEntries[sortedEntries.length - 1];
  const firstEntry = sortedEntries[0];

  const overallImprovement = useMemo(() => {
    if (!firstEntry || !latestEntry || sortedEntries.length < 2) return 0;
    return Number((firstEntry.delta - latestEntry.delta).toFixed(1));
  }, [firstEntry, latestEntry, sortedEntries]);

  // Handlers (no window.confirm / window.alert)
  const handleResetDefault = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 5000);
      return;
    }
    onUpdateEntries(DEFAULT_HISTORY_ENTRIES);
    saveHistoryEntries(DEFAULT_HISTORY_ENTRIES);
    setSelectedEntryId(DEFAULT_HISTORY_ENTRIES[DEFAULT_HISTORY_ENTRIES.length - 1].id);
    setConfirmReset(false);
    setHistoryFeedback('已恢复 2025–2026 标杆示范纵向轨迹数据。');
    setTimeout(() => setHistoryFeedback(null), 3500);
  };

  const handleDeleteEntry = (idToDelete: string) => {
    if (sortedEntries.length <= 1) {
      setHistoryFeedback('请至少保留一条测定历史记录以维持趋势图基线。');
      setTimeout(() => setHistoryFeedback(null), 3500);
      return;
    }
    const updated = sortedEntries.filter((e) => e.id !== idToDelete);
    onUpdateEntries(updated);
    saveHistoryEntries(updated);
    if (selectedEntryId === idToDelete) {
      setSelectedEntryId(updated[updated.length - 1].id);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const delta = Number((formBioAge - formChronoAge).toFixed(1));
    const newEntry: HistoryEntry = {
      id: `entry-${Date.now()}`,
      date: formDate,
      chronoAge: Number(formChronoAge),
      bioAge: Number(formBioAge),
      delta,
      dunedinRate: Number(formDunedin),
      topIntervention: formTopIntervention.trim() || '综合生活方式与表观干预',
      hospitalName: formHospital.trim() || '定制长寿医学中心',
      note: formNote.trim() || '自主测定并记录至表观年龄历史档案。',
      organAges: {
        immuno: Math.max(20, Number((formBioAge + 0.4).toFixed(1))),
        vascular: Math.max(20, Number((formBioAge - 0.6).toFixed(1))),
        cognitive: Math.max(20, Number((formBioAge - 0.2).toFixed(1))),
        metabolic: Math.max(20, Number((formBioAge + 0.3).toFixed(1))),
      },
    };

    const updated = [...sortedEntries, newEntry];
    onUpdateEntries(updated);
    saveHistoryEntries(updated);
    setSelectedEntryId(newEntry.id);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner and Summary */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        {historyFeedback && (
          <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-medium flex items-center justify-between">
            <span>{historyFeedback}</span>
            <button type="button" onClick={() => setHistoryFeedback(null)} className="cursor-pointer text-teal-700 hover:text-teal-900">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono font-semibold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
              <span>生物年龄纵向追踪与长期改善模型</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              表观遗传年龄历史趋势看板
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
              实时比对「自然历法实际年龄」与「表观生理测定年龄」的动态走势，科学记录高压氧、TPE血浆稀释与尿石素A调控带来的长期逆龄成果。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-xl bg-teal-600 text-white hover:bg-teal-700 transition-colors flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>录入新测定</span>
            </button>
            <button
              type="button"
              onClick={handleResetDefault}
              className={`cursor-pointer px-3 py-2 text-xs font-medium rounded-xl border transition-colors flex items-center gap-1.5 ${
                confirmReset
                  ? 'border-amber-400 bg-amber-50 text-amber-900 font-bold'
                  : 'border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              title="恢复系统预设的标准抗衰轨迹数据"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{confirmReset ? '再次点击确认重置' : '标杆示范数据'}</span>
            </button>
            {onGoToMilestones && (
              <button
                type="button"
                onClick={onGoToMilestones}
                className="cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors flex items-center gap-1.5"
              >
                <Award className="w-4 h-4 text-amber-600" />
                <span>查看成就勋章</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 KPI Highlight Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-200/80">
            <div className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />
              <span>历史最大逆龄幅度</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black font-mono text-emerald-700">
                -{bestReversal.toFixed(1)}
              </span>
              <span className="text-xs font-bold text-emerald-800">岁</span>
            </div>
            <div className="text-[10px] text-emerald-700/80 mt-1">
              相较自然历法年龄年轻化
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gradient-to-br from-teal-500/10 via-teal-500/5 to-transparent border border-teal-200/80">
            <div className="text-[11px] font-semibold text-teal-800 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-teal-600" />
              <span>最新衰老流速 (PACE)</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black font-mono text-teal-700">
                {bestPace.toFixed(2)}x
              </span>
              <span className="text-xs font-bold text-teal-800">/年</span>
            </div>
            <div className="text-[10px] text-teal-700/80 mt-1">
              {bestPace < 0.85
                ? '显著减缓 (每年仅老化约9个月)'
                : bestPace <= 1.0
                ? '正常衰老流速'
                : '加速老化风险'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gradient-to-br from-cyan-500/10 via-cyan-500/5 to-transparent border border-cyan-200/80">
            <div className="text-[11px] font-semibold text-cyan-800 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-cyan-600" />
              <span>纵向测定记录点</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black font-mono text-cyan-700">
                {sortedEntries.length}
              </span>
              <span className="text-xs font-bold text-cyan-800">个检测期</span>
            </div>
            <div className="text-[10px] text-cyan-700/80 mt-1">
              跨度 {firstEntry && latestEntry ? `${firstEntry.date.slice(0, 7)} 至 ${latestEntry.date.slice(0, 7)}` : '持续监控'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gradient-to-br from-indigo-500/10 via-indigo-500/5 to-transparent border border-indigo-200/80">
            <div className="text-[11px] font-semibold text-indigo-800 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>全周期逆龄改善</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black font-mono text-indigo-700">
                {overallImprovement >= 0 ? `+${overallImprovement}` : overallImprovement}
              </span>
              <span className="text-xs font-bold text-indigo-800">岁净改善</span>
            </div>
            <div className="text-[10px] text-indigo-700/80 mt-1">
              首期与最新测定偏转差值
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Recharts Visualization Component */}
      <LongevityRechartsVisualizer
        entries={sortedEntries}
        onSelectEntry={(entry) => setSelectedEntryId(entry.id)}
        selectedEntryId={selectedEntry?.id}
        onGoToMilestones={onGoToMilestones}
      />

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-900">
              选定测定节点深度剖析 ({selectedEntry?.date || '最新'})
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            {selectedEntry?.hospitalName || '定制长寿医学中心'}
          </span>
        </div>

        {/* Selected Checkpoint Detailed Card */}
        {selectedEntry && (
          <div className="p-4 rounded-xl bg-slate-900 text-white border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  当前查看测定节点
                </span>
                <span className="font-mono text-xs text-slate-300">
                  {selectedEntry.date}
                </span>
                {selectedEntry.hospitalName && (
                  <span className="text-xs text-slate-400">
                    · {selectedEntry.hospitalName}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDeleteEntry(selectedEntry.id)}
                  className="cursor-pointer text-xs text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1"
                  title="删除该条测定记录"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>删除记录</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                <div className="text-[10px] text-slate-400">自然历法年龄</div>
                <div className="font-mono font-bold text-slate-100 text-sm mt-0.5">
                  {selectedEntry.chronoAge.toFixed(1)} 岁
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                <div className="text-[10px] text-slate-400">表观生理年龄</div>
                <div className="font-mono font-bold text-emerald-300 text-sm mt-0.5">
                  {selectedEntry.bioAge.toFixed(1)} 岁
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                <div className="text-[10px] text-slate-400">逆龄幅度 (Delta)</div>
                <div
                  className={`font-mono font-bold text-sm mt-0.5 ${
                    selectedEntry.delta < 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {selectedEntry.delta < 0
                    ? `逆龄 ${Math.abs(selectedEntry.delta)} 岁`
                    : `偏老 +${selectedEntry.delta} 岁`}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                <div className="text-[10px] text-slate-400">DunedinPACE 老化速度</div>
                <div className="font-mono font-bold text-teal-300 text-sm mt-0.5">
                  {selectedEntry.dunedinRate.toFixed(2)}x /年
                </div>
              </div>
            </div>

            {/* Note & Main Intervention */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <span className="text-[10px] font-semibold text-teal-400 block mb-1">
                  主导临床干预或重点举措
                </span>
                <p className="text-slate-200 text-[11px] leading-relaxed">
                  {selectedEntry.topIntervention || '综合生活方式干预'}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <span className="text-[10px] font-semibold text-slate-400 block mb-1">
                  临床评估与生理机能复查备忘
                </span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {selectedEntry.note}
                </p>
              </div>
            </div>

            {/* Organ Ages row if present */}
            {selectedEntry.organAges && (
              <div className="pt-1">
                <div className="text-[10px] font-semibold text-slate-400 mb-1.5">
                  当期多器官表观细分年龄：
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="p-2 rounded bg-slate-800/80 border border-slate-700">
                    <span className="text-[10px] text-slate-400 block">免疫防御</span>
                    <span className="font-mono text-xs font-bold text-teal-300">
                      {selectedEntry.organAges.immuno} 岁
                    </span>
                  </div>
                  <div className="p-2 rounded bg-slate-800/80 border border-slate-700">
                    <span className="text-[10px] text-slate-400 block">血管弹性</span>
                    <span className="font-mono text-xs font-bold text-teal-300">
                      {selectedEntry.organAges.vascular} 岁
                    </span>
                  </div>
                  <div className="p-2 rounded bg-slate-800/80 border border-slate-700">
                    <span className="text-[10px] text-slate-400 block">神经认知</span>
                    <span className="font-mono text-xs font-bold text-teal-300">
                      {selectedEntry.organAges.cognitive} 岁
                    </span>
                  </div>
                  <div className="p-2 rounded bg-slate-800/80 border border-slate-700">
                    <span className="text-[10px] text-slate-400 block">代谢与肝肾</span>
                    <span className="font-mono text-xs font-bold text-teal-300">
                      {selectedEntry.organAges.metabolic} 岁
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* History Log Table & Actions */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-teal-600" />
            <span>全量表观年龄测定档案列表 ({sortedEntries.length})</span>
          </h3>
          <span className="text-[11px] text-slate-500">
            数据保存在本地浏览器端并自动实时同步
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/70 font-semibold">
                <th className="py-2.5 px-3">测定日期</th>
                <th className="py-2.5 px-3">历法年龄</th>
                <th className="py-2.5 px-3">表观生理年龄</th>
                <th className="py-2.5 px-3">逆龄幅度</th>
                <th className="py-2.5 px-3">DunedinPACE</th>
                <th className="py-2.5 px-3">主导干预举措</th>
                <th className="py-2.5 px-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedEntries.map((entry) => {
                const isSelected = entry.id === selectedEntry?.id;
                const isReversal = entry.delta < 0;

                return (
                  <tr
                    key={entry.id}
                    onClick={() => setSelectedEntryId(entry.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-teal-50/60 font-medium' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-3 font-mono text-slate-900">
                      {entry.date}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">
                      {entry.chronoAge.toFixed(1)} 岁
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-teal-800">
                      {entry.bioAge.toFixed(1)} 岁
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                          isReversal
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isReversal ? <TrendingDown className="w-3 h-3" /> : '+'}
                        {entry.delta > 0 ? `+${entry.delta}` : entry.delta} 岁
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700">
                      {entry.dunedinRate.toFixed(2)}x
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-[200px] truncate">
                      {entry.topIntervention}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteEntry(entry.id);
                        }}
                        className="cursor-pointer text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors"
                        title="删除记录"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manual Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    录入新的表观遗传年龄测定
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    记录医院临床检测或自测模型结果至历史走势图
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    测定日期
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    自然历法实际年龄
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="18"
                    max="100"
                    required
                    value={formChronoAge}
                    onChange={(e) => setFormChronoAge(parseFloat(e.target.value) || 50)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    表观生理测定年龄
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="15"
                    max="100"
                    required
                    value={formBioAge}
                    onChange={(e) => setFormBioAge(parseFloat(e.target.value) || 45)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-teal-600 font-bold text-teal-700"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    DunedinPACE 衰老速率 (x/年)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.5"
                    max="1.8"
                    required
                    value={formDunedin}
                    onChange={(e) => setFormDunedin(parseFloat(e.target.value) || 0.8)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  主导临床干预或重点习惯
                </label>
                <input
                  type="text"
                  placeholder="例如：瑞士La Prairie活细胞疗法 + 极化间歇训练"
                  value={formTopIntervention}
                  onChange={(e) => setFormTopIntervention(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-teal-600"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  测定机构或医学中心 (选填)
                </label>
                <input
                  type="text"
                  placeholder="例如：哈佛保罗·格伦中心 / 梅奥诊所长寿中心"
                  value={formHospital}
                  onChange={(e) => setFormHospital(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-teal-600"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  测定简评与身体状态备注
                </label>
                <textarea
                  rows={2}
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-teal-600"
                  placeholder="例如：睡眠结构优化明显，晨起皮质醇恢复正常，心率变异性提升20ms..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="cursor-pointer px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="cursor-pointer px-5 py-2 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-700 transition-colors shadow-xs"
                >
                  保存至历史档案
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
