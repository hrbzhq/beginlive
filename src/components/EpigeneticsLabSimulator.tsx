import React, { useState, useMemo } from 'react';
import {
  Dna,
  RefreshCw,
  Award,
  Calculator,
  CheckCircle2,
  ChevronRight,
  TrendingDown,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { Hospital } from '../data/hospitals';
import {
  HistoryEntry,
  loadHistoryEntries,
  saveHistoryEntries,
} from '../data/longevityHistory';
import { BiologicalAgeHistory } from './BiologicalAgeHistory';
import { LongevityMilestones } from './LongevityMilestones';
import { EpigeneticAgeCalculator } from './EpigeneticAgeCalculator';
import { EpigeneticRiskProfiler } from './EpigeneticRiskProfiler';
import { LongevityKnowledgeQuiz } from './LongevityKnowledgeQuiz';

interface EpigeneticsLabSimulatorProps {
  onSelectHospital?: (hospital: Hospital) => void;
  onBookHospital?: (hospital: Hospital) => void;
}

export const EpigeneticsLabSimulator: React.FC<EpigeneticsLabSimulatorProps> = ({
  onSelectHospital,
  onBookHospital,
}) => {
  const [labMode, setLabMode] = useState<'calculator' | 'risk-profiler' | 'history' | 'milestones' | 'quiz' | 'sandbox'>('calculator');
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>(() => loadHistoryEntries());
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // ==================== SANDBOX STATE (2026 Multi-Target Model) ====================
  const [chronologicalAge, setChronologicalAge] = useState<number>(55);
  const [senolyticsPulse, setSenolyticsPulse] = useState<number>(50); // 0-100
  const [epigeneticReprogramming, setEpigeneticReprogramming] = useState<number>(40); // 0-100
  const [mitophagyTpeSupport, setMitophagyTpeSupport] = useState<number>(55); // 0-100 (Urolithin A + TPE/GLP-1)
  const [nadSirtuinSupport, setNadSirtuinSupport] = useState<number>(60); // 0-100
  const [hbotSessions, setHbotSessions] = useState<number>(30); // 0-60
  const [lifestyleScore, setLifestyleScore] = useState<number>(70); // 0-100
  const [activeConcept, setActiveConcept] = useState<'methylation' | 'causality' | 'acetylation' | 'senolytics'>('causality');

  const simulationResults = useMemo(() => {
    const senolyticGain = (senolyticsPulse / 100) * 1.5;
    const reprogramGain = (epigeneticReprogramming / 100) * 2.0;
    const mitophagyTpeGain = (mitophagyTpeSupport / 100) * 1.6;
    const nadGain = (nadSirtuinSupport / 100) * 1.0;
    const hbotGain = (hbotSessions / 60) * 1.3;
    const lifestyleGain = (lifestyleScore / 100) * 1.4;

    const totalBioAgeDelta = -(senolyticGain + reprogramGain + mitophagyTpeGain + nadGain + hbotGain + lifestyleGain);
    const predictedBioAge = Math.max(25, Number((chronologicalAge + totalBioAgeDelta).toFixed(1)));

    const senescentClearance = Math.min(90, Math.round(senolyticsPulse * 0.55 + mitophagyTpeSupport * 0.25 + hbotSessions * 0.25));
    const telomereScore = Math.min(98, Math.round(50 + hbotSessions * 0.55 + nadSirtuinSupport * 0.2));
    const entropyReduction = Math.min(94, Math.round(epigeneticReprogramming * 0.45 + mitophagyTpeSupport * 0.25 + lifestyleScore * 0.3));

    return {
      bioAgeDelta: Number(totalBioAgeDelta.toFixed(1)),
      predictedBioAge,
      senescentClearance,
      telomereScore,
      entropyReduction,
    };
  }, [
    chronologicalAge,
    senolyticsPulse,
    epigeneticReprogramming,
    mitophagyTpeSupport,
    nadSirtuinSupport,
    hbotSessions,
    lifestyleScore,
  ]);

  const [latestCalculatorSummary, setLatestCalculatorSummary] = useState<{
    estimatedBioAge: number;
    delta: number;
    dunedinRate: number;
  } | undefined>();

  const resetSandbox = () => {
    setChronologicalAge(55);
    setSenolyticsPulse(50);
    setEpigeneticReprogramming(40);
    setMitophagyTpeSupport(55);
    setNadSirtuinSupport(60);
    setHbotSessions(30);
    setLifestyleScore(70);
  };

  const handleSaveCalculatorEntry = (entry: {
    chronoAge: number;
    bioAge: number;
    delta: number;
    dunedinRate: number;
    note: string;
    topIntervention: string;
    hospitalName: string;
    organAges: {
      immuno: number;
      vascular: number;
      cognitive: number;
      metabolic: number;
    };
  }) => {
    const today = new Date().toISOString().split('T')[0];
    const newEntry: HistoryEntry = {
      id: `calc-${Date.now()}`,
      date: today,
      chronoAge: entry.chronoAge,
      bioAge: entry.bioAge,
      delta: entry.delta,
      dunedinRate: entry.dunedinRate,
      note: entry.note,
      topIntervention: entry.topIntervention,
      hospitalName: entry.hospitalName,
      organAges: entry.organAges,
    };
    const updated = [...historyEntries, newEntry];
    setHistoryEntries(updated);
    saveHistoryEntries(updated);
    setLatestCalculatorSummary({
      estimatedBioAge: entry.bioAge,
      delta: entry.delta,
      dunedinRate: entry.dunedinRate,
    });
    setSaveToast(
      `已成功保存本次生物标志物测定 (${newEntry.bioAge}岁 / 逆龄 ${Math.abs(newEntry.delta)}岁) 至历史走势档案！`
    );
    setTimeout(() => setSaveToast(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Mode Switcher */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono font-semibold text-teal-700 uppercase tracking-wider">
              ● 2026 转化老年科学与表观时钟工作站
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              表观遗传学实验室与生理年龄测算中心
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
              整合 DamAge/AdaptAge 因果拆分、SystemsAge 11系统评估与 DunedinPACE 衰老速度计，支持生物标志物测算、长期历史走势追踪与每日习惯打卡。
            </p>
          </div>

          {/* Mode Switcher Tabs (6 Tabs) */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl shrink-0 self-start lg:self-center">
            <button
              onClick={() => setLabMode('calculator')}
              className={`cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                labMode === 'calculator'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>表观年龄测算 (标志物)</span>
            </button>
            <button
              onClick={() => setLabMode('risk-profiler')}
              className={`cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                labMode === 'risk-profiler'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>基因风险剖析 (DNA)</span>
            </button>
            <button
              onClick={() => setLabMode('history')}
              className={`cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                labMode === 'history'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" />
              <span>逆龄历史趋势图</span>
            </button>
            <button
              onClick={() => setLabMode('milestones')}
              className={`cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                labMode === 'milestones'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>长寿里程碑与目标</span>
            </button>
            <button
              onClick={() => setLabMode('quiz')}
              className={`cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                labMode === 'quiz'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>抗衰知识闯关 (兑徽章)</span>
            </button>
            <button
              onClick={() => setLabMode('sandbox')}
              className={`cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                labMode === 'sandbox'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Dna className="w-3.5 h-3.5" />
              <span>前沿分子沙盘</span>
            </button>
          </div>
        </div>

        {/* Global Save Toast Notification */}
        {saveToast && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-medium">{saveToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setLabMode('history')}
              className="cursor-pointer text-emerald-700 font-bold hover:underline flex items-center gap-1 ml-3"
            >
              <span>查看历史趋势</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {labMode === 'calculator' && (
        <EpigeneticAgeCalculator
          onSaveToHistory={handleSaveCalculatorEntry}
          onSelectHospital={onSelectHospital}
          onBookHospital={onBookHospital}
          onGoToHistory={() => setLabMode('history')}
          onGoToMilestones={() => setLabMode('milestones')}
        />
      )}

      {labMode === 'risk-profiler' && (
        <EpigeneticRiskProfiler
          onSelectHospital={onSelectHospital}
          onBookHospital={onBookHospital}
          onGoToCalculator={() => setLabMode('calculator')}
        />
      )}

      {labMode === 'history' && (
        <BiologicalAgeHistory
          entries={historyEntries}
          onUpdateEntries={(newEntries) => setHistoryEntries(newEntries)}
          onGoToMilestones={() => setLabMode('milestones')}
          onGoToCalculator={() => setLabMode('calculator')}
        />
      )}

      {labMode === 'milestones' && (
        <LongevityMilestones
          entries={historyEntries}
          currentCalculatorResult={latestCalculatorSummary}
          onGoToCalculator={() => setLabMode('calculator')}
          onGoToHistory={() => setLabMode('history')}
        />
      )}

      {labMode === 'quiz' && (
        <LongevityKnowledgeQuiz
          onGoToCalculator={() => setLabMode('calculator')}
          onGoToRiskProfiler={() => setLabMode('risk-profiler')}
          onGoToSandbox={() => setLabMode('sandbox')}
        />
      )}

      {labMode === 'sandbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Side: Interactive DNA / Cell Explorer (7 Columns) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Dna className="w-4 h-4 text-teal-600" />
                <span>十四大衰老标志物与分子修饰沙盘</span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  onClick={() => setActiveConcept('causality')}
                  className={`cursor-pointer px-2.5 py-1 text-[11px] rounded-md font-medium transition-colors ${
                    activeConcept === 'causality'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  DamAge 因果时钟
                </button>
                <button
                  onClick={() => setActiveConcept('methylation')}
                  className={`cursor-pointer px-2.5 py-1 text-[11px] rounded-md font-medium transition-colors ${
                    activeConcept === 'methylation'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  DNA甲基化 (关)
                </button>
                <button
                  onClick={() => setActiveConcept('acetylation')}
                  className={`cursor-pointer px-2.5 py-1 text-[11px] rounded-md font-medium transition-colors ${
                    activeConcept === 'acetylation'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  组蛋白乙酰化 (开)
                </button>
                <button
                  onClick={() => setActiveConcept('senolytics')}
                  className={`cursor-pointer px-2.5 py-1 text-[11px] rounded-md font-medium transition-colors ${
                    activeConcept === 'senolytics'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  衰老僵尸细胞 & TPE
                </button>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-slate-50 border border-slate-200 group">
              <img
                src="/src/assets/images/cartoon_epigenetics_dna_cell_1793004322861.jpg"
                alt="表观遗传分子机制卡通图解"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />

              <div className="absolute bottom-3 left-3 right-3 p-3.5 rounded-xl bg-slate-900/90 backdrop-blur-xs text-white text-xs border border-white/10">
                {activeConcept === 'causality' && (
                  <div>
                    <span className="font-bold text-cyan-300">
                      DamAge vs AdaptAge（2026 因果表观时钟解耦）：精准区分损伤与修复
                    </span>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      哈佛 Gladyshev 实验室利用孟德尔随机化将甲基化变化拆分为加速死亡的有害损伤（DamAge）与机体自我保护的适应性重塑（AdaptAge）。ER-100 部分重编程及 TPE 血浆置换仅选择性逆转 DamAge，保留有益的 AdaptAge。
                    </p>
                  </div>
                )}
                {activeConcept === 'methylation' && (
                  <div>
                    <span className="font-bold text-teal-300">
                      DNA甲基化（DNA Methylation）：基因的“关闭开关”
                    </span>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      在胞嘧啶 CpG 位点加上甲基（-CH3）标签会阻止转录因子结合。随年龄增长，关键修复基因被错误锁死，而 ER-100 (AAV2-OSK) 的 Tet-On 脉冲可安全擦除这些错误标签。
                    </p>
                  </div>
                )}
                {activeConcept === 'acetylation' && (
                  <div>
                    <span className="font-bold text-cyan-300">
                      组蛋白乙酰化与线粒体自噬：染色质与细胞质双效焕活
                    </span>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      组蛋白乙酰化使染色质松散展开以恢复年轻基因转录；同时尿石素 A 驱动 PINK1/Parkin 线粒体自噬清除低效线粒体，使细胞能量与幼稚 CD8+ T 细胞重回年轻态。
                    </p>
                  </div>
                )}
                {activeConcept === 'senolytics' && (
                  <div>
                    <span className="font-bold text-rose-300">
                      衰老细胞清除 + 治疗性血浆置换 (TPE)：双通道净化微环境
                    </span>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      梅奥 Senolytics 从细胞层面靶向凋亡持续分泌 SASP 炎性风暴的“僵尸细胞”；巴克研究所 TPE+IVIG 则从循环血浆中物理稀释 SASP 与游离损伤 DNA (cfDNA)，实现平均 2.6 岁表观逆转。
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Dynamic Real-time Calculations Result Bar */}
            <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-teal-300">
                  协同推演预测生物学年龄 (Multi-Target Biological Age)
                </span>
                <button
                  onClick={resetSandbox}
                  className="cursor-pointer text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>重置参数</span>
                </button>
              </div>

              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-slate-400">生理身份证年龄: </span>
                  <span className="font-mono tabular-nums font-bold text-slate-200">{chronologicalAge} 岁</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">实测推演表观生物年龄: </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-teal-300">
                    {simulationResults.predictedBioAge} 岁
                  </span>
                  <span className="text-xs font-mono tabular-nums font-bold text-emerald-400 ml-1.5">
                    ({simulationResults.bioAgeDelta} 岁)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
                <div>
                  <div className="text-[10px] text-slate-400">SASP与损伤细胞清除率</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-cyan-300">
                    {simulationResults.senescentClearance}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">端粒完整度评分</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-teal-300">
                    {simulationResults.telomereScore}/100
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">DamAge 表观熵降幅</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-emerald-300">
                    {simulationResults.entropyReduction}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Interactive Sliders Control Panel (5 Columns) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">2026 多靶点长寿干预协同微调</h3>
              <p className="text-xs text-slate-500">
                模拟细胞重编程、血浆置换、线粒体自噬与生活方式的叠加收益
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">基础生理年龄 (Chronological Age)</span>
                <span className="font-mono tabular-nums font-bold text-slate-900">{chronologicalAge} 岁</span>
              </div>
              <input
                type="range"
                min="30"
                max="85"
                value={chronologicalAge}
                onChange={(e) => setChronologicalAge(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">梅奥 Senolytics 僵尸细胞清除脉冲</span>
                <span className="font-mono tabular-nums font-bold text-teal-700">{senolyticsPulse}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={senolyticsPulse}
                onChange={(e) => setSenolyticsPulse(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 block">
                达沙替尼/槲皮素与漆黄素间歇靶向清除，压制 SASP 微炎症风暴
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">巴克 TPE 血浆稀释 + 尿石素 A 线粒体自噬</span>
                <span className="font-mono tabular-nums font-bold text-teal-700">{mitophagyTpeSupport}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={mitophagyTpeSupport}
                onChange={(e) => setMitophagyTpeSupport(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 block">
                物理清除循环 SASP/cfDNA 并激活线粒体自噬，重塑幼稚 CD8+ T 细胞免疫
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">哈佛 ER-100 (OSK) 可控表观重编程</span>
                <span className="font-mono tabular-nums font-bold text-teal-700">{epigeneticReprogramming}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={epigeneticReprogramming}
                onChange={(e) => setEpigeneticReprogramming(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 block">
                Tet-On 开关短暂诱导 Oct4/Sox2/Klf4，精准擦除有害 DamAge 甲基化
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">东京大学/巴克 NAD+ 前体与 CaAKG 协同</span>
                <span className="font-mono tabular-nums font-bold text-teal-700">{nadSirtuinSupport}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={nadSirtuinSupport}
                onChange={(e) => setNadSirtuinSupport(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 block">
                补充胞内 NAD+ 储备与 TET 去甲基化酶辅因子，修护线粒体呼吸链
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">以色列希巴中心 2.0 ATA 高压氧疗程</span>
                <span className="font-mono tabular-nums font-bold text-teal-700">{hbotSessions} 次</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={hbotSessions}
                onChange={(e) => setHbotSessions(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 block">
                Efrati 高压氧反常波动协议，诱发外周淋巴细胞端粒生理性延展
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">Zone 2/HIIT 运动、节律禁食与 ApoB 控制</span>
                <span className="font-mono tabular-nums font-bold text-teal-700">{lifestyleScore} 分</span>
              </div>
              <input
                type="range"
                min="20"
                max="100"
                value={lifestyleScore}
                onChange={(e) => setLifestyleScore(Number(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 block">
                自然激活 AMPK 自噬通路，与 GLP-1/SGLT2i 代谢保护机制形成同频共振
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
