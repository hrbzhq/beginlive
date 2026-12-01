import React, { useState, useMemo } from 'react';
import {
  Dna,
  Zap,
  ShieldCheck,
  Flame,
  Heart,
  Sparkles,
  Microscope,
  Crown,
  Trophy,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Award,
  Lock,
  Download,
  X,
  ArrowUpRight,
} from 'lucide-react';
import {
  QUIZ_TRACKS,
  LONGEVITY_QUIZ_QUESTIONS,
  QUIZ_REDEEMABLE_BADGES,
  QuizTrack,
  BadgeRarity,
  QuizRedeemableBadge,
  LongevityQuizState,
  loadQuizState,
  saveQuizState,
} from '../data/longevityQuizData';

interface LongevityKnowledgeQuizProps {
  onGoToCalculator?: () => void;
  onGoToRiskProfiler?: () => void;
  onGoToSandbox?: () => void;
}

const RARITY_STYLES: Record<
  BadgeRarity,
  { accentText: string; cardSurface: string; iconBox: string }
> = {
  explorer: {
    accentText: 'text-teal-700',
    cardSurface: 'bg-teal-50/50 border-teal-200',
    iconBox: 'bg-teal-600 text-white',
  },
  scholar: {
    accentText: 'text-sky-700',
    cardSurface: 'bg-sky-50/50 border-sky-200',
    iconBox: 'bg-sky-600 text-white',
  },
  specialist: {
    accentText: 'text-amber-700',
    cardSurface: 'bg-amber-50/50 border-amber-200',
    iconBox: 'bg-amber-600 text-white',
  },
  laureate: {
    accentText: 'text-indigo-700',
    cardSurface: 'bg-indigo-50/50 border-indigo-200',
    iconBox: 'bg-slate-900 text-amber-300',
  },
};

function renderBadgeIcon(iconKey: QuizRedeemableBadge['iconKey'], className: string) {
  switch (iconKey) {
    case 'dna':
      return <Dna className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'microscope':
      return <Microscope className={className} />;
    case 'crown':
      return <Crown className={className} />;
    default:
      return <Award className={className} />;
  }
}

export const LongevityKnowledgeQuiz: React.FC<LongevityKnowledgeQuizProps> = ({
  onGoToCalculator,
  onGoToRiskProfiler,
  onGoToSandbox,
}) => {
  const [quizState, setQuizState] = useState<LongevityQuizState>(() => loadQuizState());
  const [activeTrack, setActiveTrack] = useState<'all' | QuizTrack>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'affordable' | 'owned'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [inspectedBadge, setInspectedBadge] = useState<QuizRedeemableBadge | null>(null);

  const trackQuestions = useMemo(() => {
    if (activeTrack === 'all') return LONGEVITY_QUIZ_QUESTIONS;
    return LONGEVITY_QUIZ_QUESTIONS.filter((q) => q.track === activeTrack);
  }, [activeTrack]);

  const safeIndex = Math.min(currentIndex, Math.max(0, trackQuestions.length - 1));
  const currentQuestion = trackQuestions[safeIndex] || LONGEVITY_QUIZ_QUESTIONS[0];
  const currentAnswer = quizState.answeredMap[currentQuestion.id];

  const stats = useMemo(() => {
    const totalCount = LONGEVITY_QUIZ_QUESTIONS.length;
    const answeredEntries = Object.values(quizState.answeredMap);
    const correctCount = answeredEntries.filter((a) => a.isCorrect).length;
    const accuracy = answeredEntries.length > 0 ? Math.round((correctCount / answeredEntries.length) * 100) : 0;
    return {
      totalCount,
      answeredCount: answeredEntries.length,
      correctCount,
      accuracy,
    };
  }, [quizState.answeredMap]);

  const equippedBadge = useMemo(
    () => QUIZ_REDEEMABLE_BADGES.find((b) => b.id === quizState.equippedBadgeId) || null,
    [quizState.equippedBadgeId]
  );

  const filteredBadges = useMemo(() => {
    return QUIZ_REDEEMABLE_BADGES.filter((b) => {
      const owned = quizState.redeemedBadgeIds.includes(b.id);
      if (badgeFilter === 'owned') return owned;
      if (badgeFilter === 'affordable') return !owned && quizState.availablePoints >= b.pointCost;
      return true;
    });
  }, [badgeFilter, quizState.redeemedBadgeIds, quizState.availablePoints]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const updateQuizState = (updater: (prev: LongevityQuizState) => LongevityQuizState) => {
    setQuizState((prev) => {
      const next = updater(prev);
      saveQuizState(next);
      return next;
    });
  };

  const handleSelectTrack = (track: 'all' | QuizTrack) => {
    setActiveTrack(track);
    setCurrentIndex(0);
  };

  const handleAnswerOption = (optionIndex: number) => {
    // Prevent changing already submitted answer on the same run
    if (currentAnswer) return;

    const isCorrect = optionIndex === currentQuestion.correctIndex;
    const alreadyMastered = quizState.masteredQuestionIds.includes(currentQuestion.id);
    const nextStreak = isCorrect ? quizState.currentStreak + 1 : 0;
    const streakBonus = isCorrect && !alreadyMastered && nextStreak >= 2 ? 15 : 0;
    const pointsAwarded = isCorrect && !alreadyMastered ? currentQuestion.points + streakBonus : 0;

    updateQuizState((prev) => ({
      ...prev,
      availablePoints: prev.availablePoints + pointsAwarded,
      lifetimePoints: prev.lifetimePoints + pointsAwarded,
      currentStreak: nextStreak,
      bestStreak: Math.max(prev.bestStreak, nextStreak),
      masteredQuestionIds:
        isCorrect && !prev.masteredQuestionIds.includes(currentQuestion.id)
          ? [...prev.masteredQuestionIds, currentQuestion.id]
          : prev.masteredQuestionIds,
      answeredMap: {
        ...prev.answeredMap,
        [currentQuestion.id]: {
          selectedIndex: optionIndex,
          isCorrect,
          pointsAwarded,
          answeredAt: new Date().toISOString(),
        },
      },
    }));

    if (isCorrect) {
      if (alreadyMastered) {
        triggerToast('复练回答正确！（本题首次积分此前已领取）');
      } else {
        triggerToast(
          streakBonus > 0
            ? `回答正确！获得 +${currentQuestion.points} PT（连胜加成 +${streakBonus} PT）`
            : `回答正确！获得 +${currentQuestion.points} PT 学术积分`
        );
      }
    }
  };

  const handleResetTrackPractice = () => {
    const idsToReset = new Set(trackQuestions.map((q) => q.id));
    updateQuizState((prev) => {
      const nextMap = { ...prev.answeredMap };
      for (const id of idsToReset) {
        delete nextMap[id];
      }
      return {
        ...prev,
        currentStreak: 0,
        answeredMap: nextMap,
      };
    });
    setCurrentIndex(0);
    triggerToast('已重置当前赛道答题进度（已获积分与已兑换徽章完整保留）');
  };

  const handleRedeemBadge = (badge: QuizRedeemableBadge) => {
    if (quizState.redeemedBadgeIds.includes(badge.id)) return;
    if (quizState.availablePoints < badge.pointCost) return;

    updateQuizState((prev) => ({
      ...prev,
      availablePoints: prev.availablePoints - badge.pointCost,
      redeemedBadgeIds: [...prev.redeemedBadgeIds, badge.id],
      equippedBadgeId: badge.id,
    }));
    triggerToast(`成功兑换虚拟徽章「${badge.title}」并已自动佩戴！`);
  };

  const handleToggleEquipBadge = (badgeId: string) => {
    if (!quizState.redeemedBadgeIds.includes(badgeId)) return;
    updateQuizState((prev) => ({
      ...prev,
      equippedBadgeId: prev.equippedBadgeId === badgeId ? null : badgeId,
    }));
  };

  const handleDownloadBadgeCredential = (badge: QuizRedeemableBadge) => {
    const content = [
      `# ChronoGene 转化老年科学虚拟徽章证书`,
      ``,
      `- **徽章名称**：${badge.title} (${badge.titleEn})`,
      `- **荣誉等级**：${badge.rarityLabel}`,
      `- **兑换积分**：${badge.pointCost} PT`,
      `- **累计学术声望**：${quizState.lifetimePoints} XP`,
      `- **最高答对连胜**：${quizState.bestStreak} 题`,
      `- **颁授日期**：${new Date().toLocaleDateString('zh-CN')}`,
      ``,
      `## 科学认证说明`,
      `${badge.credentialLore}`,
      ``,
      `> ${badge.summary}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChronoGene-Badge-${badge.id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast(`已导出「${badge.title}」虚拟学术证书`);
  };

  const handleJumpRelatedLab = () => {
    if (currentQuestion.relatedLabMode === 'calculator' && onGoToCalculator) {
      onGoToCalculator();
    } else if (currentQuestion.relatedLabMode === 'risk-profiler' && onGoToRiskProfiler) {
      onGoToRiskProfiler();
    } else if (currentQuestion.relatedLabMode === 'sandbox' && onGoToSandbox) {
      onGoToSandbox();
    }
  };

  return (
    <div className="space-y-6">
      {/* Gamified Scoreboard Header */}
      <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-teal-400 uppercase tracking-wider">
              GAMIFIED GEROSCIENCE ARENA · POINTS & VIRTUAL BADGE VAULT
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
              <span>抗衰科学知识闯关与虚拟徽章兑换中心</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              挑战 2026 转化老年科学前沿题库，累计答题积分与连胜奖励，自由兑换并佩戴专属虚拟学术徽章。
            </p>
          </div>

          {equippedBadge ? (
            <div className="p-3 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
                {renderBadgeIcon(equippedBadge.iconKey, 'w-5 h-5')}
              </div>
              <div>
                <div className="text-[11px] font-mono text-teal-300">当前佩戴学术头衔</div>
                <div className="text-sm font-bold text-white">{equippedBadge.title}</div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-800 text-xs text-slate-400 shrink-0">
              答题攒够 <span className="font-mono font-bold text-teal-300">60 PT</span> 即可在右侧兑换首枚虚拟徽章
            </div>
          )}
        </div>

        {/* 4 Telemetry Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 uppercase">可用兑换积分</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-teal-300">
              {quizState.availablePoints} <span className="text-xs text-slate-400">PT</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 uppercase">累计科普声望</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-white">
              {quizState.lifetimePoints} <span className="text-xs text-slate-400">XP</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 uppercase">当前连胜 / 最高</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-amber-300">
              {quizState.currentStreak} <span className="text-xs text-slate-400">/ {quizState.bestStreak} 题</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400 uppercase">已兑换徽章 · 正确率</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-emerald-300">
              {quizState.redeemedBadgeIds.length}/{QUIZ_REDEEMABLE_BADGES.length}{' '}
              <span className="text-xs text-slate-400">· {stats.accuracy}%</span>
            </div>
          </div>
        </div>

        {toastMessage && (
          <div className="p-3 rounded-xl bg-teal-950/90 border border-teal-700 text-teal-100 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="font-medium">{toastMessage}</span>
          </div>
        )}
      </div>

      {/* Main Split Console: 7 Cols Quiz Runner + 5 Cols Virtual Badge Vault */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Interactive Quiz Arena */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
          {/* Track Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {QUIZ_TRACKS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTrack(t.id)}
                  className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    activeTrack === t.id
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetTrackPractice}
              className="cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-teal-700 hover:bg-slate-100 flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置当前题组重练</span>
            </button>
          </div>

          {/* Numbered Progress Matrix */}
          <div className="flex flex-wrap items-center gap-1.5">
            {trackQuestions.map((q, idx) => {
              const rec = quizState.answeredMap[q.id];
              const isCurrent = idx === safeIndex;
              let btnStyle = 'bg-slate-100 text-slate-600 border-slate-200 hover:border-slate-400';
              if (rec?.isCorrect) {
                btnStyle = 'bg-emerald-50 text-emerald-700 border-emerald-300';
              } else if (rec && !rec.isCorrect) {
                btnStyle = 'bg-rose-50 text-rose-700 border-rose-300';
              }
              if (isCurrent) {
                btnStyle = `${btnStyle} ring-2 ring-teal-500 font-bold`;
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`cursor-pointer w-8 h-8 rounded-lg border text-xs font-mono tabular-nums transition-all flex items-center justify-center ${btnStyle}`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </button>
              );
            })}
          </div>

          {/* Active Question Box */}
          <div className="space-y-4 pt-1">
            {/* Unboxed Question Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-slate-500">
                <span className="text-slate-900 font-bold">
                  Q {String(safeIndex + 1).padStart(2, '0')} / {String(trackQuestions.length).padStart(2, '0')}
                </span>
                <span>·</span>
                <span className="text-teal-700 font-semibold">{currentQuestion.trackLabel}</span>
                <span>·</span>
                <span>{currentQuestion.difficulty}</span>
                <span>·</span>
                <span>{currentQuestion.citation}</span>
              </div>
              <div className="font-mono font-bold tabular-nums text-amber-700">
                +{currentQuestion.points} PT{quizState.currentStreak >= 1 ? ' (+15连胜)' : ''}
              </div>
            </div>

            <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {currentQuestion.question}
            </h4>

            {/* Answer Options */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const letter = ['A', 'B', 'C', 'D'][idx];
                const isSubmitted = Boolean(currentAnswer);
                const isSelected = currentAnswer?.selectedIndex === idx;
                const isCorrectOpt = currentQuestion.correctIndex === idx;

                let cardStyle =
                  'bg-slate-50/70 border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 text-slate-800';
                if (isSubmitted) {
                  if (isCorrectOpt) {
                    cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                  } else if (isSelected && !isCorrectOpt) {
                    cardStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    cardStyle = 'bg-slate-50/40 border-slate-200/70 text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => handleAnswerOption(idx)}
                    className={`cursor-pointer disabled:cursor-default w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 text-xs sm:text-sm leading-relaxed ${cardStyle}`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 ${
                        isSubmitted && isCorrectOpt
                          ? 'bg-emerald-600 text-white'
                          : isSubmitted && isSelected && !isCorrectOpt
                          ? 'bg-rose-600 text-white'
                          : 'bg-white border border-slate-300 text-slate-700'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {isSubmitted && isCorrectOpt && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    )}
                    {isSubmitted && isSelected && !isCorrectOpt && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-1" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Scientific Deep-Dive Explanation Panel */}
            {currentAnswer && (
              <div
                className={`rounded-xl border p-4 space-y-2.5 ${
                  currentAnswer.isCorrect
                    ? 'bg-emerald-50/60 border-emerald-200'
                    : 'bg-amber-50/60 border-amber-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-bold flex items-center gap-1.5 ${
                      currentAnswer.isCorrect ? 'text-emerald-800' : 'text-amber-900'
                    }`}
                  >
                    {currentAnswer.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>
                          {currentAnswer.pointsAwarded > 0
                            ? `答案正确 · 已入账 +${currentAnswer.pointsAwarded} PT`
                            : '复练回答正确 · 已巩固掌握'}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span>本题答错（连胜已归零）· 请查阅下方科学解析</span>
                      </>
                    )}
                  </span>
                  <span className="font-mono text-slate-500">{currentQuestion.citation}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                  {currentQuestion.explanation}
                </p>

                {currentQuestion.relatedActionLabel && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleJumpRelatedLab}
                      className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-900"
                    >
                      <span>{currentQuestion.relatedActionLabel}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>上一题</span>
              </button>

              <div className="text-xs font-mono tabular-nums text-slate-500">
                全局完成 {stats.answeredCount} / {stats.totalCount} 题
              </div>

              <button
                type="button"
                disabled={safeIndex >= trackQuestions.length - 1}
                onClick={() => setCurrentIndex((i) => Math.min(trackQuestions.length - 1, i + 1))}
                className="cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-xs font-semibold text-white flex items-center gap-1.5"
              >
                <span>下一题</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Virtual Badge Redemption Store */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-teal-600" />
                <span>虚拟学术徽章兑换库</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                当前可用 <span className="font-mono font-bold text-teal-700 tabular-nums">{quizState.availablePoints} PT</span> 兑换并佩戴徽章
              </p>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-start">
              {[
                { id: 'all', label: '全部' },
                { id: 'affordable', label: '可兑换' },
                { id: 'owned', label: '已拥有' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBadgeFilter(tab.id as 'all' | 'affordable' | 'owned')}
                  className={`cursor-pointer px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    badgeFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
            {filteredBadges.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 rounded-xl bg-slate-50 border border-slate-200">
                {badgeFilter === 'owned'
                  ? '尚未兑换任何虚拟徽章，在左侧答题积累 60 PT 即可兑换第一枚徽章。'
                  : '当前暂无满足即时兑换条件的新徽章，继续答题获取积分即可解锁！'}
              </div>
            ) : (
              filteredBadges.map((badge) => {
                const isOwned = quizState.redeemedBadgeIds.includes(badge.id);
                const isEquipped = quizState.equippedBadgeId === badge.id;
                const canAfford = quizState.availablePoints >= badge.pointCost;
                const progressPct = Math.min(
                  100,
                  Math.round((quizState.availablePoints / badge.pointCost) * 100)
                );
                const style = RARITY_STYLES[badge.rarity];

                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl border p-3.5 transition-all ${
                      isOwned ? style.cardSurface : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isOwned ? style.iconBox : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {isOwned ? (
                          renderBadgeIcon(badge.iconKey, 'w-5 h-5')
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {badge.title}
                          </span>
                          <span className="font-mono text-xs font-bold tabular-nums text-slate-700 shrink-0">
                            {badge.pointCost} PT
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 mt-0.5">
                          <span className={style.accentText}>{badge.rarityLabel}</span>
                          <span>·</span>
                          <span className="truncate">{badge.titleEn}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {badge.summary}
                        </p>

                        {/* Action Area */}
                        <div className="mt-3">
                          {isOwned ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleEquipBadge(badge.id)}
                                className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                  isEquipped
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {isEquipped ? '当前佩戴中 (点击卸下)' : '佩戴为学术头衔'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setInspectedBadge(badge)}
                                className="cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-medium text-teal-700 hover:bg-teal-100/60 transition-colors"
                              >
                                查看证书
                              </button>
                            </div>
                          ) : canAfford ? (
                            <button
                              type="button"
                              onClick={() => handleRedeemBadge(badge)}
                              className="cursor-pointer w-full py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
                            >
                              立即兑换徽章 (-{badge.pointCost} PT)
                            </button>
                          ) : (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                                <span>还差 {badge.pointCost - quizState.availablePoints} PT</span>
                                <span>{progressPct}%</span>
                              </div>
                              <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                <div
                                  className="h-full bg-teal-500 rounded-full transition-all duration-300"
                                  style={{ width: `${progressPct}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Virtual Badge Credential Preview Modal */}
      {inspectedBadge && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectedBadge(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="text-[11px] font-mono text-teal-700 uppercase">
                  CHRONOGENE VIRTUAL CREDENTIAL
                </div>
                <h4 className="text-lg font-bold text-slate-900 mt-0.5">{inspectedBadge.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setInspectedBadge(null)}
                className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 rounded-xl bg-slate-900 text-white flex flex-col items-center text-center space-y-2.5">
              <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center">
                {renderBadgeIcon(inspectedBadge.iconKey, 'w-7 h-7')}
              </div>
              <div className="text-xs font-mono text-teal-300">{inspectedBadge.rarityLabel} · {inspectedBadge.titleEn}</div>
              <div className="text-base font-bold">{inspectedBadge.title}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{inspectedBadge.credentialLore}</p>
              <div className="pt-2 border-t border-slate-800 w-full flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                <span>兑换消耗：{inspectedBadge.pointCost} PT</span>
                <span>累计声望：{quizState.lifetimePoints} XP</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setInspectedBadge(null)}
                className="cursor-pointer px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                关闭
              </button>
              <button
                type="button"
                onClick={() => handleDownloadBadgeCredential(inspectedBadge)}
                className="cursor-pointer px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-xs font-semibold text-white flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出证书 (.md)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
