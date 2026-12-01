import React, { useState, useMemo } from 'react';
import {
  Award,
  Compass,
  Zap,
  Flame,
  Sparkles,
  Crown,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  TrendingDown,
  Share2,
  Download,
  X,
  FileCheck,
  Calendar,
  AlertCircle,
  Dna,
  Activity,
  Heart,
  Target,
  CheckSquare,
  Square,
  PlusCircle,
  Sliders,
  ChevronRight,
  ChevronLeft,
  Moon,
  Utensils,
  Dumbbell,
  Pill,
  Smile,
  Thermometer,
} from 'lucide-react';
import {
  MilestoneBadge,
  LONGEVITY_MILESTONES,
  HistoryEntry,
  getBestReversal,
  getBestPace,
  MilestoneTier,
  BadgeCategory,
  LifestyleHabitDay,
  LongevityGoal,
  loadHabitLogs,
  saveHabitLogs,
  calculateHabitStreak,
  loadLongevityGoal,
  saveLongevityGoal,
} from '../data/longevityHistory';
import { LongevityRechartsVisualizer } from './LongevityRechartsVisualizer';

interface LongevityMilestonesProps {
  entries: HistoryEntry[];
  currentCalculatorResult?: {
    estimatedBioAge: number;
    delta: number;
    dunedinRate: number;
  };
  onGoToCalculator?: () => void;
  onGoToHistory?: () => void;
}

export const LongevityMilestones: React.FC<LongevityMilestonesProps> = ({
  entries,
  currentCalculatorResult,
  onGoToCalculator,
  onGoToHistory,
}) => {
  const [selectedBadge, setSelectedBadge] = useState<MilestoneBadge | null>(null);
  const [isCertificateOpen, setIsCertificateOpen] = useState<boolean>(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'all' | BadgeCategory>('all');

  // Longevity Goal State
  const [goal, setGoal] = useState<LongevityGoal>(() => loadLongevityGoal());
  const [isEditingGoal, setIsEditingGoal] = useState<boolean>(false);
  const [customGoalYears, setCustomGoalYears] = useState<number>(goal.targetReductionYears);

  // Lifestyle Habit Logs State
  const [habitLogs, setHabitLogs] = useState<LifestyleHabitDay[]>(() => loadHabitLogs());
  const [selectedHabitDate, setSelectedHabitDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [habitFeedbackToast, setHabitFeedbackToast] = useState<string | null>(null);

  // Determine maximum reversal achieved across both history entries and current calculator test
  const maxReversal = useMemo(() => {
    let best = getBestReversal(entries);
    if (currentCalculatorResult && currentCalculatorResult.delta < 0) {
      best = Math.max(best, -currentCalculatorResult.delta);
    }
    return Number(best.toFixed(1));
  }, [entries, currentCalculatorResult]);

  // Determine best pace achieved
  const bestPace = useMemo(() => {
    let best = getBestPace(entries);
    if (currentCalculatorResult && currentCalculatorResult.dunedinRate) {
      best = Math.min(best, currentCalculatorResult.dunedinRate);
    }
    return Number(best.toFixed(2));
  }, [entries, currentCalculatorResult]);

  // Biomarker tracking count
  const biomarkerTrackingCount = useMemo(() => {
    let count = entries.length;
    if (currentCalculatorResult && !entries.some((e) => e.bioAge === currentCalculatorResult.estimatedBioAge)) {
      count += 1;
    }
    return Math.max(1, count);
  }, [entries, currentCalculatorResult]);

  // Habit Streak & Total Days
  const habitStreak = useMemo(() => calculateHabitStreak(habitLogs), [habitLogs]);
  const totalHabitDays = useMemo(() => habitLogs.length, [habitLogs]);

  // Goal Progress Calculation
  const goalProgress = useMemo(() => {
    const target = goal.targetReductionYears || 5.0;
    const progressPct = Math.min(100, Math.max(0, Math.round((maxReversal / target) * 100)));
    const remainingYears = Math.max(0, Number((target - maxReversal).toFixed(1)));
    
    // Estimated time based on DunedinPACE (lower pace = faster relative reversal)
    // A pace of 0.75 reverses ~0.25 years per year plus lifestyle gains (~1.2 years per year of active intervention)
    const annualNetReversalRate = Math.max(0.6, (1.2 - bestPace) * 2.5 + 0.8);
    const monthsNeeded = remainingYears > 0 ? Math.ceil((remainingYears / annualNetReversalRate) * 12) : 0;

    return {
      target,
      progressPct,
      remainingYears,
      monthsNeeded,
      isAchieved: maxReversal >= target,
    };
  }, [goal, maxReversal, bestPace]);

  // Calculate unlock status and progress for each badge
  const badgeStatuses = useMemo(() => {
    return LONGEVITY_MILESTONES.map((badge) => {
      let isUnlocked = false;
      let progressPercent = 0;
      let progressText = '';

      if (badge.requirementType === 'reversal') {
        if (badge.requirementValue === 0) {
          isUnlocked = entries.length > 0 || !!currentCalculatorResult;
          progressPercent = 100;
          progressText = '已完成基线测定';
        } else {
          isUnlocked = maxReversal >= badge.requirementValue;
          progressPercent = Math.min(
            100,
            Math.round((maxReversal / badge.requirementValue) * 100)
          );
          progressText = isUnlocked
            ? `已达成 (${maxReversal} 岁 ≥ ${badge.requirementValue} 岁)`
            : `当前 ${maxReversal} 岁 / 目标 ${badge.requirementValue} 岁 (差 ${(
                badge.requirementValue - maxReversal
              ).toFixed(1)} 岁)`;
        }
      } else if (badge.requirementType === 'pace') {
        isUnlocked = bestPace <= badge.requirementValue;
        if (isUnlocked) {
          progressPercent = 100;
          progressText = `已达成 (${bestPace}x ≤ ${badge.requirementValue}x)`;
        } else {
          const pct = Math.max(
            0,
            Math.min(99, Math.round(((1.2 - bestPace) / (1.2 - badge.requirementValue)) * 100))
          );
          progressPercent = pct;
          progressText = `当前流速 ${bestPace}x / 目标 ≤ ${badge.requirementValue}x`;
        }
      } else if (badge.requirementType === 'biomarker_count') {
        isUnlocked = biomarkerTrackingCount >= badge.requirementValue;
        progressPercent = Math.min(
          100,
          Math.round((biomarkerTrackingCount / badge.requirementValue) * 100)
        );
        progressText = isUnlocked
          ? `已达成 (已追踪 ${biomarkerTrackingCount} 次 ≥ ${badge.requirementValue} 次)`
          : `当前追踪 ${biomarkerTrackingCount} 次 / 目标 ${badge.requirementValue} 次`;
      } else if (badge.requirementType === 'habit_streak') {
        isUnlocked = habitStreak >= badge.requirementValue;
        progressPercent = Math.min(
          100,
          Math.round((habitStreak / badge.requirementValue) * 100)
        );
        progressText = isUnlocked
          ? `已达成 (连续 ${habitStreak} 天 ≥ ${badge.requirementValue} 天)`
          : `当前连续 ${habitStreak} 天 / 目标 ${badge.requirementValue} 天`;
      } else if (badge.requirementType === 'habit_total') {
        isUnlocked = totalHabitDays >= badge.requirementValue;
        progressPercent = Math.min(
          100,
          Math.round((totalHabitDays / badge.requirementValue) * 100)
        );
        progressText = isUnlocked
          ? `已达成 (累计 ${totalHabitDays} 天 ≥ ${badge.requirementValue} 天)`
          : `当前累计 ${totalHabitDays} 天 / 目标 ${badge.requirementValue} 天`;
      }

      // Unlock date
      let unlockDate = '';
      if (isUnlocked && entries.length > 0) {
        if (badge.requirementType === 'reversal') {
          const match = entries.find((e) => -e.delta >= badge.requirementValue);
          if (match) unlockDate = match.date;
        } else if (badge.requirementType === 'pace') {
          const match = entries.find((e) => e.dunedinRate <= badge.requirementValue);
          if (match) unlockDate = match.date;
        } else if (badge.requirementType === 'biomarker_count') {
          unlockDate = entries[Math.min(entries.length - 1, badge.requirementValue - 1)]?.date || '';
        } else {
          unlockDate = habitLogs[habitLogs.length - 1]?.date || '';
        }
        if (!unlockDate) {
          unlockDate = entries[entries.length - 1]?.date || '已认证通过';
        }
      }

      return {
        ...badge,
        isUnlocked,
        progressPercent,
        progressText,
        unlockDate,
      };
    });
  }, [entries, currentCalculatorResult, maxReversal, bestPace, biomarkerTrackingCount, habitStreak, totalHabitDays, habitLogs]);

  const unlockedCount = useMemo(() => {
    return badgeStatuses.filter((b) => b.isUnlocked).length;
  }, [badgeStatuses]);

  // Filtered badges
  const filteredBadges = useMemo(() => {
    if (activeCategoryFilter === 'all') return badgeStatuses;
    return badgeStatuses.filter((b) => b.category === activeCategoryFilter);
  }, [badgeStatuses, activeCategoryFilter]);

  // Next locked milestone
  const nextMilestone = useMemo(() => {
    return badgeStatuses.find((b) => !b.isUnlocked);
  }, [badgeStatuses]);

  // Active Habit Day for selected date
  const currentHabitDay = useMemo<LifestyleHabitDay>(() => {
    const existing = habitLogs.find((l) => l.date === selectedHabitDate);
    if (existing) return existing;
    return {
      date: selectedHabitDate,
      sleep: false,
      fasting: false,
      exercise: false,
      supplements: false,
      mindfulness: false,
      thermal: false,
      notes: '',
    };
  }, [habitLogs, selectedHabitDate]);

  // Toggle habit checkbox
  const handleToggleHabit = (habitKey: keyof Omit<LifestyleHabitDay, 'date' | 'notes' | 'score'>) => {
    const updatedLogs = [...habitLogs];
    const index = updatedLogs.findIndex((l) => l.date === selectedHabitDate);

    if (index >= 0) {
      updatedLogs[index] = {
        ...updatedLogs[index],
        [habitKey]: !updatedLogs[index][habitKey],
      };
    } else {
      updatedLogs.push({
        ...currentHabitDay,
        [habitKey]: true,
      });
    }

    setHabitLogs(updatedLogs);
    saveHabitLogs(updatedLogs);

    setHabitFeedbackToast('已更新今日长寿健康习惯打卡！保持连续打卡可解锁成就勋章。');
    setTimeout(() => setHabitFeedbackToast(null), 3000);
  };

  // Save Goal
  const handleSaveGoal = (targetYears: number) => {
    const updated: LongevityGoal = {
      ...goal,
      targetReductionYears: targetYears,
    };
    setGoal(updated);
    saveLongevityGoal(updated);
    setIsEditingGoal(false);
  };

  // Overall Tier Name
  const currentTier = useMemo<{ name: string; color: string; badge: string }>(() => {
    if (unlockedCount >= 10) {
      return { name: '传奇时光掌控者 (Legendary Tier)', color: 'from-purple-600 to-indigo-600', badge: '紫曜至尊' };
    }
    if (unlockedCount >= 8) {
      return { name: '世纪长寿大师 (Diamond Tier)', color: 'from-cyan-600 to-blue-600', badge: '钻石领航' };
    }
    if (unlockedCount >= 6) {
      return { name: '深度表观重塑者 (Platinum Tier)', color: 'from-teal-600 to-emerald-600', badge: '铂金先锋' };
    }
    if (unlockedCount >= 4) {
      return { name: '线粒体能量跃迁者 (Gold Tier)', color: 'from-amber-500 to-yellow-600', badge: '黄金级' };
    }
    if (unlockedCount >= 2) {
      return { name: '长寿自律探索者 (Silver Tier)', color: 'from-slate-500 to-slate-700', badge: '白银级' };
    }
    return { name: '表观启航学员 (Bronze Tier)', color: 'from-amber-700 to-yellow-800', badge: '青铜级' };
  }, [unlockedCount]);

  // Icon component helper
  const renderIcon = (iconName: string, className: string) => {
    switch (iconName) {
      case 'compass':
        return <Compass className={className} />;
      case 'zap':
        return <Zap className={className} />;
      case 'flame':
        return <Flame className={className} />;
      case 'sparkles':
        return <Sparkles className={className} />;
      case 'crown':
        return <Crown className={className} />;
      case 'clock':
        return <Clock className={className} />;
      case 'dna':
        return <Dna className={className} />;
      case 'shield':
        return <ShieldCheck className={className} />;
      case 'activity':
        return <Activity className={className} />;
      case 'calendar':
        return <Calendar className={className} />;
      case 'heart':
        return <Heart className={className} />;
      default:
        return <Award className={className} />;
    }
  };

  const getTierColorClass = (tier: MilestoneTier) => {
    switch (tier) {
      case 'bronze':
        return {
          bg: 'bg-amber-50',
          border: 'border-amber-200',
          text: 'text-amber-800',
          glow: 'shadow-amber-500/10',
          badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
        };
      case 'silver':
        return {
          bg: 'bg-slate-50',
          border: 'border-slate-300',
          text: 'text-slate-800',
          glow: 'shadow-slate-500/10',
          badgeBg: 'bg-slate-200 text-slate-800 border-slate-300',
        };
      case 'gold':
        return {
          bg: 'bg-yellow-50/70',
          border: 'border-yellow-300',
          text: 'text-yellow-900',
          glow: 'shadow-yellow-500/20',
          badgeBg: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        };
      case 'platinum':
        return {
          bg: 'bg-teal-50/70',
          border: 'border-teal-300',
          text: 'text-teal-900',
          glow: 'shadow-teal-500/20',
          badgeBg: 'bg-teal-100 text-teal-800 border-teal-300',
        };
      case 'diamond':
        return {
          bg: 'bg-cyan-50/70',
          border: 'border-cyan-300',
          text: 'text-cyan-900',
          glow: 'shadow-cyan-500/25',
          badgeBg: 'bg-cyan-100 text-cyan-800 border-cyan-300',
        };
      case 'legendary':
        return {
          bg: 'bg-purple-50/70',
          border: 'border-purple-300',
          text: 'text-purple-900',
          glow: 'shadow-purple-500/30',
          badgeBg: 'bg-purple-100 text-purple-800 border-purple-300',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {habitFeedbackToast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{habitFeedbackToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setHabitFeedbackToast(null)}
            className="text-emerald-700 hover:text-emerald-900 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Banner & Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>长寿医学成就系统 · 逆龄目标与习惯打卡</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
              长寿里程碑与目标追踪殿堂
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
              设定个人表观逆龄目标，通过连续监测生物标志物与健康生活方式日志打卡，解锁国际医学认证的抗衰里程碑勋章。
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCertificateOpen(true)}
              className="cursor-pointer px-4 py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white hover:from-teal-700 hover:to-emerald-700 shadow-xs transition-all flex items-center gap-2"
            >
              <FileCheck className="w-4 h-4" />
              <span>生成长寿认证证书</span>
            </button>
            {onGoToHistory && (
              <button
                type="button"
                onClick={onGoToHistory}
                className="cursor-pointer px-3.5 py-2.5 text-xs font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
              >
                <TrendingDown className="w-4 h-4 text-emerald-600" />
                <span>趋势折线图</span>
              </button>
            )}
          </div>
        </div>

        {/* 1. BIOLOGICAL AGE REDUCTION GOAL TRACKER */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white border border-slate-700 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/80 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center font-black shadow-md shrink-0">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                    生理逆龄目标达成追踪 (Age Reduction Goal)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                    {goalProgress.isAchieved ? '目标已圆满达成' : '进行中'}
                  </span>
                </div>
                <div className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2 mt-0.5">
                  <span>目标逆龄：-{goalProgress.target.toFixed(1)} 岁</span>
                  <button
                    type="button"
                    onClick={() => setIsEditingGoal(!isEditingGoal)}
                    className="cursor-pointer text-[11px] text-teal-300 hover:text-teal-200 underline flex items-center gap-0.5 font-normal"
                  >
                    <Sliders className="w-3 h-3" />
                    <span>{isEditingGoal ? '收起' : '调整目标'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-4 text-right">
              <div>
                <div className="text-[10px] text-slate-400">当前最佳逆龄</div>
                <div className="text-lg font-black font-mono text-emerald-400">
                  -{maxReversal.toFixed(1)} 岁
                </div>
              </div>
              <div className="h-8 w-px bg-slate-700"></div>
              <div>
                <div className="text-[10px] text-slate-400">距目标还差</div>
                <div className="text-lg font-black font-mono text-amber-400">
                  {goalProgress.remainingYears > 0 ? `-${goalProgress.remainingYears} 岁` : '已达成 🎉'}
                </div>
              </div>
              <div className="h-8 w-px bg-slate-700"></div>
              <div>
                <div className="text-[10px] text-slate-400">预计达成周期</div>
                <div className="text-lg font-black font-mono text-cyan-300">
                  {goalProgress.remainingYears > 0 ? `约 ${goalProgress.monthsNeeded} 个月` : '已在稳态'}
                </div>
              </div>
            </div>
          </div>

          {/* Goal Edit Panel */}
          {isEditingGoal && (
            <div className="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700 space-y-2.5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold text-slate-200">
                  自定义设定您的表观生理逆龄奋斗目标：
                </span>
                <span className="text-[11px] text-slate-400">
                  基于 Horvath / GrimAge 预期模型
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {[3.0, 5.0, 7.0, 8.5, 10.0].map((val) => (
                  <button
                    key={`goal-preset-${val}`}
                    type="button"
                    onClick={() => {
                      setCustomGoalYears(val);
                      handleSaveGoal(val);
                    }}
                    className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      goal.targetReductionYears === val
                        ? 'bg-emerald-500 text-slate-950 shadow-xs'
                        : 'bg-slate-700/80 hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    -{val} 岁目标
                  </button>
                ))}
                <div className="flex items-center gap-1.5 ml-auto">
                  <span className="text-xs text-slate-400">自定义：</span>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="15"
                    value={customGoalYears}
                    onChange={(e) => setCustomGoalYears(parseFloat(e.target.value) || 5.0)}
                    className="w-16 px-2 py-1 text-xs rounded bg-slate-900 border border-slate-600 text-emerald-400 font-mono font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveGoal(customGoalYears)}
                    className="cursor-pointer px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded"
                  >
                    保存目标
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Milestone Checkpoints Progress Bar */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {goalProgress.isAchieved
                    ? `太棒了！已完全超越既定逆龄目标，身体状态较自然年龄年轻 ${maxReversal} 岁！`
                    : `逆龄目标进度完成度：已实现 ${goalProgress.progressPct}%，持续保持良好干预节奏！`}
                </span>
              </span>
              <span className="font-mono text-emerald-400 font-bold text-sm">
                {goalProgress.progressPct}%
              </span>
            </div>

            {/* Custom Visual Progress Bar with Milestone Pins */}
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden relative border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-teal-400 via-emerald-400 to-amber-300 transition-all duration-500 rounded-full"
                style={{ width: `${goalProgress.progressPct}%` }}
              ></div>
            </div>

            {/* 4 Checkpoint Milestones */}
            <div className="grid grid-cols-4 gap-2 pt-2 text-center text-[10px]">
              <div className={`p-1.5 rounded-lg border ${goalProgress.progressPct >= 25 ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300' : 'bg-slate-800/40 border-slate-700 text-slate-500'}`}>
                <div className="font-bold flex items-center justify-center gap-1">
                  {goalProgress.progressPct >= 25 ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Lock className="w-3 h-3" />}
                  <span>25% 阶段</span>
                </div>
                <div className="text-[9px] mt-0.5 text-slate-400">表观转向启动</div>
              </div>
              <div className={`p-1.5 rounded-lg border ${goalProgress.progressPct >= 50 ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300' : 'bg-slate-800/40 border-slate-700 text-slate-500'}`}>
                <div className="font-bold flex items-center justify-center gap-1">
                  {goalProgress.progressPct >= 50 ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Lock className="w-3 h-3" />}
                  <span>50% 半程</span>
                </div>
                <div className="text-[9px] mt-0.5 text-slate-400">线粒体深度自噬</div>
              </div>
              <div className={`p-1.5 rounded-lg border ${goalProgress.progressPct >= 75 ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300' : 'bg-slate-800/40 border-slate-700 text-slate-500'}`}>
                <div className="font-bold flex items-center justify-center gap-1">
                  {goalProgress.progressPct >= 75 ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Lock className="w-3 h-3" />}
                  <span>75% 跃迁</span>
                </div>
                <div className="text-[9px] mt-0.5 text-slate-400">表观时钟显著回拨</div>
              </div>
              <div className={`p-1.5 rounded-lg border ${goalProgress.progressPct >= 100 ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300' : 'bg-slate-800/40 border-slate-700 text-slate-500'}`}>
                <div className="font-bold flex items-center justify-center gap-1">
                  {goalProgress.progressPct >= 100 ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Lock className="w-3 h-3" />}
                  <span>100% 圆满</span>
                </div>
                <div className="text-[9px] mt-0.5 text-slate-400">逆龄目标达成</div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. RECHARTS LONGEVITY PROGRESS VISUALIZATION */}
        <LongevityRechartsVisualizer
          entries={entries}
          targetReductionGoal={goal.targetReductionYears}
          onGoToMilestones={() => {}}
        />

        {/* 3. HEALTHY LIFESTYLE HABIT LOGS CARD (Daily Check-in Tracker) */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    健康长寿生活习惯打卡日志 (Healthy Lifestyle Logs)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800">
                    连续打卡 {habitStreak} 天
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  每日记录 6 项前沿长寿日常习惯，培养细胞抗老微环境，解锁生活习惯专属勋章
                </p>
              </div>
            </div>

            {/* Habit Stats */}
            <div className="flex items-center gap-3 text-xs">
              <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 block">打卡连续天数</span>
                <span className="font-mono font-bold text-teal-700 text-sm">
                  {habitStreak} 天
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 block">累计记录总天数</span>
                <span className="font-mono font-bold text-slate-800 text-sm">
                  {totalHabitDays} 天
                </span>
              </div>
            </div>
          </div>

          {/* Habit Date Selector: Past 7 days */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-slate-400 text-[11px] shrink-0 font-medium">选择日志日期:</span>
            {habitLogs.slice(-7).map((log) => {
              const isSelected = log.date === selectedHabitDate;
              const completedCount = [
                log.sleep,
                log.fasting,
                log.exercise,
                log.supplements,
                log.mindfulness,
                log.thermal,
              ].filter(Boolean).length;

              return (
                <button
                  key={`day-btn-${log.date}`}
                  type="button"
                  onClick={() => setSelectedHabitDate(log.date)}
                  className={`cursor-pointer px-3 py-1.5 rounded-xl border text-center transition-all shrink-0 ${
                    isSelected
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="font-mono font-bold text-[11px]">
                    {log.date.slice(5)}
                  </div>
                  <div className={`text-[9px] mt-0.5 ${isSelected ? 'text-teal-100' : 'text-slate-400'}`}>
                    {completedCount}/6 项
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Checkbox Grid (6 Core Scientific Habits) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
            {/* 1. Deep Sleep */}
            <div
              onClick={() => handleToggleHabit('sleep')}
              className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                currentHabitDay.sleep
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="mt-0.5">
                {currentHabitDay.sleep ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-bold flex items-center gap-1">
                  <Moon className="w-3.5 h-3.5 text-indigo-500" />
                  <span>7-8.5h 深度节律睡眠</span>
                </div>
                <div className="text-[10px] text-slate-500 leading-normal">
                  固定就寝与起床时间，激活脑脊液类淋巴排毒与CLOCK基因修复。
                </div>
              </div>
            </div>

            {/* 2. Fasting */}
            <div
              onClick={() => handleToggleHabit('fasting')}
              className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                currentHabitDay.fasting
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="mt-0.5">
                {currentHabitDay.fasting ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-bold flex items-center gap-1">
                  <Utensils className="w-3.5 h-3.5 text-amber-500" />
                  <span>16:8 间歇节律轻断食</span>
                </div>
                <div className="text-[10px] text-slate-500 leading-normal">
                  禁食空窗期抑制过度活跃的mTOR，触发全身细胞自噬与胰岛素敏感性重置。
                </div>
              </div>
            </div>

            {/* 3. Exercise */}
            <div
              onClick={() => handleToggleHabit('exercise')}
              className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                currentHabitDay.exercise
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="mt-0.5">
                {currentHabitDay.exercise ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-bold flex items-center gap-1">
                  <Dumbbell className="w-3.5 h-3.5 text-teal-600" />
                  <span>Zone 2耐力与抗阻训练</span>
                </div>
                <div className="text-[10px] text-slate-500 leading-normal">
                  刺激骨骼肌外泌体释放，加速乳酸清除与线粒体生物发生。
                </div>
              </div>
            </div>

            {/* 4. Supplements */}
            <div
              onClick={() => handleToggleHabit('supplements')}
              className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                currentHabitDay.supplements
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="mt-0.5">
                {currentHabitDay.supplements ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-bold flex items-center gap-1">
                  <Pill className="w-3.5 h-3.5 text-rose-500" />
                  <span>NAD+辅酶与Sirtuin多酚</span>
                </div>
                <div className="text-[10px] text-slate-500 leading-normal">
                  补充高纯NMN/NR前体、白藜芦醇与Omega-3，维持长寿蛋白活性。
                </div>
              </div>
            </div>

            {/* 5. Mindfulness */}
            <div
              onClick={() => handleToggleHabit('mindfulness')}
              className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                currentHabitDay.mindfulness
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="mt-0.5">
                {currentHabitDay.mindfulness ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-bold flex items-center gap-1">
                  <Smile className="w-3.5 h-3.5 text-cyan-600" />
                  <span>正念冥想与皮质醇减压</span>
                </div>
                <div className="text-[10px] text-slate-500 leading-normal">
                  15分钟深呼吸或正念练习，提升迷走神经张力，延缓端粒磨损。
                </div>
              </div>
            </div>

            {/* 6. Thermal Shock */}
            <div
              onClick={() => handleToggleHabit('thermal')}
              className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                currentHabitDay.thermal
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="mt-0.5">
                {currentHabitDay.thermal ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-bold flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-purple-600" />
                  <span>冷热水温差刺激 (桑拿/冷浴)</span>
                </div>
                <div className="text-[10px] text-slate-500 leading-normal">
                  诱导热休克蛋白(HSP70)表达，刺激棕色脂肪组织无害化代谢。
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. MILESTONE BADGES FILTER & OVERVIEW */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600" />
                <span>长寿医学成就勋章荣誉库 ({unlockedCount}/{badgeStatuses.length} 已点亮)</span>
              </h3>
              <p className="text-[11px] text-slate-500">
                涵盖生理逆龄目标、标志物连续追踪与生活方式打卡三大维度的系统性勋章
              </p>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs shrink-0">
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('all')}
                className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  activeCategoryFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                全部勋章 ({badgeStatuses.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('reversal_goal')}
                className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  activeCategoryFilter === 'reversal_goal'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                逆龄目标 (6)
              </button>
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('biomarker_tracking')}
                className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  activeCategoryFilter === 'biomarker_tracking'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                标志物追踪 (3)
              </button>
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('lifestyle_habit')}
                className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  activeCategoryFilter === 'lifestyle_habit'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                习惯打卡 (4)
              </button>
            </div>
          </div>

          {/* Badges Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBadges.map((badge) => {
              const colors = getTierColorClass(badge.tier);

              return (
                <div
                  key={badge.id}
                  onClick={() => setSelectedBadge(badge)}
                  className={`cursor-pointer rounded-2xl p-5 border transition-all relative flex flex-col justify-between ${
                    badge.isUnlocked
                      ? `${colors.bg} ${colors.border} shadow-sm hover:shadow-md hover:-translate-y-0.5`
                      : 'bg-slate-50/80 border-slate-200/90 opacity-80 hover:opacity-100 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm border ${
                            badge.isUnlocked
                              ? 'bg-white border-slate-200/80 text-teal-700'
                              : 'bg-slate-200/60 border-slate-300 text-slate-400'
                          }`}
                        >
                          {renderIcon(badge.iconName, 'w-6 h-6')}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${
                                badge.isUnlocked
                                  ? colors.badgeBg
                                  : 'bg-slate-200 text-slate-600 border-slate-300'
                              }`}
                            >
                              {badge.tier}
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
                              {badge.category === 'reversal_goal'
                                ? '逆龄目标'
                                : badge.category === 'biomarker_tracking'
                                ? '标志物追踪'
                                : '习惯打卡'}
                            </span>
                          </div>
                          <h4
                            className={`text-base font-bold mt-1 ${
                              badge.isUnlocked ? 'text-slate-900' : 'text-slate-600'
                            }`}
                          >
                            {badge.title}
                          </h4>
                        </div>
                      </div>

                      {/* Lock / Check Icon */}
                      <div>
                        {badge.isUnlocked ? (
                          <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center">
                            <Lock className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 text-xs text-slate-600 leading-relaxed font-medium">
                      {badge.description}
                    </div>

                    {/* Scientific Lore */}
                    <div className="mt-3 p-2.5 rounded-lg bg-white/70 border border-slate-200/60 text-[11px] text-slate-500 leading-normal">
                      <div className="font-semibold text-slate-700 mb-0.5 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        <span>医学依据：</span>
                      </div>
                      {badge.scientificLore}
                    </div>
                  </div>

                  {/* Bottom Progress */}
                  <div className="mt-4 pt-3 border-t border-slate-200/60">
                    {badge.isUnlocked ? (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{badge.unlockDate || '已认证通过'} 达成</span>
                        </span>
                        <span className="text-teal-700 font-bold hover:underline flex items-center gap-0.5 text-[11px]">
                          <span>勋章详情</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>要求: {badge.requirementLabel}</span>
                          <span className="font-mono font-bold text-slate-700">
                            {badge.progressPercent}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-teal-500 rounded-full"
                            style={{ width: `${badge.progressPercent}%` }}
                          ></div>
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {badge.progressText}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
                  {renderIcon(selectedBadge.iconName, 'w-6 h-6')}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700 border border-slate-200">
                      {selectedBadge.tier} 级勋章
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      {selectedBadge.subtitle}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                    {selectedBadge.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBadge(null)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-600">
              <div>
                <h4 className="font-bold text-slate-900 mb-1">勋章概览与达成标准</h4>
                <p className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700 font-medium">
                  {selectedBadge.description}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1 flex items-center gap-1.5 text-teal-800">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>科学文献背景与长寿机能跃迁</span>
                </h4>
                <p className="p-3 rounded-xl bg-teal-50/60 border border-teal-200/60 text-slate-700">
                  {selectedBadge.scientificLore}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-1 flex items-center gap-1.5 text-amber-800">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span>医学权益与荣誉回馈</span>
                </h4>
                <p className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/60 text-slate-700">
                  {selectedBadge.rewardText}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-500 font-mono">
                标准测定编码: {selectedBadge.id}
              </span>
              <button
                type="button"
                onClick={() => setSelectedBadge(null)}
                className="cursor-pointer px-4 py-2 rounded-lg bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Longevity Certificate Modal */}
      {isCertificateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border-4 border-amber-300/80 space-y-6 relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-amber-100/40 pointer-events-none blur-xl"></div>
            <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-teal-100/40 pointer-events-none blur-xl"></div>

            <div className="flex items-start justify-between relative z-10">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold tracking-widest uppercase">
                  Official Epigenetic Longevity Credential
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2 font-serif">
                  国际表观遗传学逆龄认证证书
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chronogene International Epigenetic & Longevity Alliance
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCertificateOpen(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 p-1.5 rounded-lg bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Certificate Body */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-50/50 via-white to-teal-50/50 border border-amber-200 shadow-inner space-y-5 text-center relative z-10">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-amber-400 to-yellow-500 text-slate-950 flex items-center justify-center shadow-lg border-2 border-white">
                <Crown className="w-8 h-8" />
              </div>

              <div>
                <div className="text-xs text-slate-500">兹证明先锋长寿实践者</div>
                <div className="text-xl font-black text-slate-900 mt-1">
                  ChronoGene 注册用户
                </div>
                <div className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                  基于哈佛保罗·格伦中心 DamAge/AdaptAge 因果表观时钟与杜克大学 DunedinPACE
                  多器官量化监测，已实现持续且显著的系统性生理抗衰逆转成果。
                </div>
              </div>

              {/* Certificate Core Stats */}
              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-white/90 border border-slate-200 tabular-nums">
                <div>
                  <div className="text-[10px] text-slate-500">表观生理逆龄</div>
                  <div className="text-lg sm:text-xl font-black font-mono text-emerald-600">
                    -{maxReversal.toFixed(1)} 岁
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">衰老流速 PACE</div>
                  <div className="text-lg sm:text-xl font-black font-mono text-teal-600">
                    {bestPace.toFixed(2)}x
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">解锁勋章总数</div>
                  <div className="text-lg sm:text-xl font-black font-mono text-amber-600">
                    {unlockedCount} / {badgeStatuses.length}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-3 border-t border-slate-200/80">
                <div className="text-left font-mono tabular-nums">
                  <div>认证编号: CG-{Date.now().toString().slice(-8)}</div>
                  <div>颁发日期: {new Date().toISOString().split('T')[0]}</div>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>已完成防伪校验</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 relative z-10">
              <button
                type="button"
                onClick={() => {
                  const content = [
                    '# ChronoGene 国际表观遗传学逆龄认证证书',
                    `颁发日期: ${new Date().toISOString().split('T')[0]}`,
                    `表观生理逆龄: -${maxReversal.toFixed(1)} 岁`,
                    `衰老流速 DunedinPACE: ${bestPace.toFixed(2)}x`,
                    `解锁里程碑勋章: ${unlockedCount} / ${badgeStatuses.length}`,
                  ].join('\n');
                  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `ChronoGene_Certificate_${new Date().toISOString().split('T')[0]}.md`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  setIsCertificateOpen(false);
                }}
                className="cursor-pointer px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4 text-slate-600" />
                <span>保存证书副本</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCertificateOpen(false)}
                className="cursor-pointer px-5 py-2.5 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-xs font-bold shadow-xs transition-colors"
              >
                完成查看
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
