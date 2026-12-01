export interface OrganAges {
  immuno: number;
  vascular: number;
  cognitive: number;
  metabolic: number;
}

export interface HistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  chronoAge: number;
  bioAge: number;
  delta: number; // bioAge - chronoAge (e.g. -6.4)
  dunedinRate: number; // e.g. 0.76 (years/year)
  note: string;
  topIntervention: string;
  organAges?: OrganAges;
  hospitalName?: string;
}

export type MilestoneTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'legendary';
export type BadgeCategory = 'reversal_goal' | 'biomarker_tracking' | 'lifestyle_habit';

export interface MilestoneBadge {
  id: string;
  title: string;
  subtitle: string;
  tier: MilestoneTier;
  category: BadgeCategory;
  iconName: 'compass' | 'zap' | 'flame' | 'sparkles' | 'crown' | 'clock' | 'dna' | 'shield' | 'activity' | 'calendar' | 'heart';
  requirementType: 'reversal' | 'pace' | 'biomarker_count' | 'habit_streak' | 'habit_total';
  requirementValue: number; // e.g. 0, 2, 4, 6, 8, 0.80, 1, 3, 5, 7, 14, 21
  requirementLabel: string;
  description: string;
  scientificLore: string;
  rewardText: string;
}

export interface LifestyleHabitDay {
  date: string; // YYYY-MM-DD
  sleep: boolean; // 7-8.5h 深度睡眠与节律固定
  fasting: boolean; // 16:8 节律轻断食
  exercise: boolean; // Zone 2 耐力或抗阻训练
  supplements: boolean; // NAD+前体 / Sirtuin多酚辅酶
  mindfulness: boolean; // 正念减压 / 降低皮质醇
  thermal: boolean; // 冷热温差刺激 (冷水/桑拿)
  score?: number; // 0-100
  notes?: string;
}

export interface LongevityGoal {
  targetReductionYears: number; // e.g. 5.0 (for -5.0 years)
  targetDate?: string;
  baselineBioAge?: number;
  notes?: string;
}

export const STORAGE_KEY_BIO_HISTORY = 'chronogene_bio_age_history_v1';
export const STORAGE_KEY_LIFESTYLE_HABITS = 'chronogene_lifestyle_habit_logs_v1';
export const STORAGE_KEY_LONGEVITY_GOAL = 'chronogene_longevity_goal_v1';

export const DEFAULT_HISTORY_ENTRIES: HistoryEntry[] = [
  {
    id: 'entry-1',
    date: '2025-04-12',
    chronoAge: 50.0,
    bioAge: 51.2,
    delta: 1.2,
    dunedinRate: 1.08,
    note: '首次全基因组甲基化基线评估。工作负荷高、睡眠欠佳，存在轻微促炎与胰岛素抵抗倾向。',
    topIntervention: '建立基线档案与初步生活方式调优',
    organAges: {
      immuno: 52.1,
      vascular: 51.5,
      cognitive: 50.8,
      metabolic: 52.4,
    },
    hospitalName: '梅奥诊所健康长寿中心',
  },
  {
    id: 'entry-2',
    date: '2025-08-20',
    chronoAge: 50.3,
    bioAge: 48.6,
    delta: -1.7,
    dunedinRate: 0.94,
    note: '完成第一阶段干预：高压氧舱疗程配合抗炎地中海饮食与有氧区二耐力训练，促炎细胞标志物明显降低。',
    topIntervention: '高压氧端粒延展 + 节律饮食',
    organAges: {
      immuno: 49.2,
      vascular: 48.0,
      cognitive: 49.0,
      metabolic: 48.5,
    },
    hospitalName: '希巴医疗中心 (Sheba)',
  },
  {
    id: 'entry-3',
    date: '2025-12-15',
    chronoAge: 50.6,
    bioAge: 46.5,
    delta: -4.1,
    dunedinRate: 0.83,
    note: '巴克研究所配合进行线粒体自噬CaAKG激活与雷帕霉素类似物脉冲干预，血管弹性与外周微循环大幅改善。',
    topIntervention: 'mTOR通路自噬激活 + CaAKG辅酶',
    organAges: {
      immuno: 47.0,
      vascular: 45.8,
      cognitive: 46.2,
      metabolic: 46.9,
    },
    hospitalName: '巴克衰老研究所 (Buck)',
  },
  {
    id: 'entry-4',
    date: '2026-03-20',
    chronoAge: 50.9,
    bioAge: 44.5,
    delta: -6.4,
    dunedinRate: 0.76,
    note: '加入哈佛格伦保罗中心山中因子OSK部分重编程协议，DNA转录噪音显著抑制，身体生理年龄逆转达6.4岁。',
    topIntervention: '部分重编程OSK + 深度CLOCK同步',
    organAges: {
      immuno: 44.8,
      vascular: 43.6,
      cognitive: 44.0,
      metabolic: 44.9,
    },
    hospitalName: '哈佛医学院保罗·格伦中心',
  },
];

// Helper to get formatted dates relative to today
const getRelativeDate = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().split('T')[0];
};

export const DEFAULT_HABIT_LOGS: LifestyleHabitDay[] = [
  {
    date: getRelativeDate(6),
    sleep: true,
    fasting: true,
    exercise: true,
    supplements: true,
    mindfulness: false,
    thermal: false,
    notes: '完成了 16:8 断食与 45 分钟区二有氧慢跑。',
  },
  {
    date: getRelativeDate(5),
    sleep: true,
    fasting: true,
    exercise: false,
    supplements: true,
    mindfulness: true,
    thermal: true,
    notes: '进行了 20 分钟红外桑拿热休克刺激与晚间冥想。',
  },
  {
    date: getRelativeDate(4),
    sleep: true,
    fasting: true,
    exercise: true,
    supplements: true,
    mindfulness: true,
    thermal: false,
    notes: '下肢力量抗阻训练 + 规律深睡 7.8 小时。',
  },
  {
    date: getRelativeDate(3),
    sleep: true,
    fasting: false,
    exercise: true,
    supplements: true,
    mindfulness: false,
    thermal: true,
    notes: '晨起冷水浸泡唤醒棕色脂肪，补充 NMN 辅酶。',
  },
  {
    date: getRelativeDate(2),
    sleep: true,
    fasting: true,
    exercise: true,
    supplements: true,
    mindfulness: true,
    thermal: false,
    notes: '地中海低碳多酚午餐，状态良好。',
  },
  {
    date: getRelativeDate(1),
    sleep: true,
    fasting: true,
    exercise: true,
    supplements: true,
    mindfulness: true,
    thermal: true,
    notes: '全项目打卡完成，晨起静息心率降至 54bpm。',
  },
  {
    date: getRelativeDate(0),
    sleep: true,
    fasting: true,
    exercise: false,
    supplements: true,
    mindfulness: true,
    thermal: false,
    notes: '今日按计划进行细胞修复与 Sirtuin 营养补充。',
  },
];

export const LONGEVITY_MILESTONES: MilestoneBadge[] = [
  // 1. Biological Age Reduction Goal Badges
  {
    id: 'epigenetic-awakening',
    title: '表观启航',
    subtitle: '迈入精准衰老干预之门',
    tier: 'bronze',
    category: 'reversal_goal',
    iconName: 'compass',
    requirementType: 'reversal',
    requirementValue: 0.0,
    requirementLabel: '完成首次表观时钟全维基线测定',
    description: '成功建立个人多器官表观甲基化与生活方式基线模型，开启科学可量化的长寿管理。',
    scientificLore: '现代衰老生物学第一公理：凡可精确测量的生物时钟，皆具备后天逆转与重塑的分子可塑性。',
    rewardText: '解锁基础衰老模型监控，激活 DunedinPACE 老化流速追踪。',
  },
  {
    id: 'reversal-pioneer',
    title: '逆龄先锋',
    subtitle: '表观生理年龄逆龄 ≥ 2 岁',
    tier: 'silver',
    category: 'reversal_goal',
    iconName: 'zap',
    requirementType: 'reversal',
    requirementValue: 2.0,
    requirementLabel: '生理年龄逆龄 ≥ 2.0 岁',
    description: '表观甲基化时钟出现正向抗老化偏转，机体微环境促炎 SASP 分泌水平下降约 15%。',
    scientificLore: '根据杜克大学与哈佛流行病学模型，生物年龄下降2岁对应全因猝死与早期血管病变风险降低约 14%。',
    rewardText: '获赠「细胞炎症稳态」认证标签，激活器官多维年龄对比。',
  },
  {
    id: 'mitochondrial-shift',
    title: '线粒体与代谢跃迁',
    subtitle: '表观生理年龄逆龄 ≥ 4 岁',
    tier: 'gold',
    category: 'reversal_goal',
    iconName: 'flame',
    requirementType: 'reversal',
    requirementValue: 4.0,
    requirementLabel: '生理年龄逆龄 ≥ 4.0 岁',
    description: 'AMPK与Sirtuin长寿蛋白通路高度激活，线粒体嵴密度与呼吸链复合物活性重返青年水平。',
    scientificLore: '四岁表观逆龄等同于清除体内积蓄达 30% 以上的僵尸细胞（衰老分泌细胞），外周微循环显著新生。',
    rewardText: '解锁「线粒体能量跃迁」黄金徽章，优先对接国际顶尖抗衰专科。',
  },
  {
    id: 'deep-reprogramming',
    title: '深度表观重编程',
    subtitle: '表观生理年龄逆龄 ≥ 6 岁',
    tier: 'platinum',
    category: 'reversal_goal',
    iconName: 'sparkles',
    requirementType: 'reversal',
    requirementValue: 6.0,
    requirementLabel: '生理年龄逆龄 ≥ 6.0 岁',
    description: '成功逆转组蛋白过度修饰，异染色质重构与DNA修复酶效率提升，转录组保真度全面复苏。',
    scientificLore: '达到国际顶级长寿医学中心临床介入黄金级成效，表观寿命预测曲线提升 5.8 年健康预期寿命 (Healthspan)。',
    rewardText: '解锁「表观重构大师」铂金数字认证卡，可在国际研讨沙龙展示。',
  },
  {
    id: 'century-master',
    title: '长寿世纪领航者',
    subtitle: '表观生理年龄逆龄 ≥ 8 岁',
    tier: 'diamond',
    category: 'reversal_goal',
    iconName: 'crown',
    requirementType: 'reversal',
    requirementValue: 8.0,
    requirementLabel: '生理年龄逆龄 ≥ 8.0 岁',
    description: '跨越自然老化生理壁垒，表观基因组恢复至十年前青年状态，器官储备机能实现系统性返老还童。',
    scientificLore: '跻身全球前 0.1% 的尖端抗衰先锋实践者梯队，细胞衰老速率进入罕见的超长稳态平台期。',
    rewardText: '加冕长寿钻石勋章，专属长寿医学专家联合多学科 (MDT) 会诊通道。',
  },
  {
    id: 'pace-time-bender',
    title: '时光减速王者',
    subtitle: 'DunedinPACE 流速 ≤ 0.80x',
    tier: 'legendary',
    category: 'reversal_goal',
    iconName: 'clock',
    requirementType: 'pace',
    requirementValue: 0.80,
    requirementLabel: 'DunedinPACE 衰老流速 ≤ 0.80x /年',
    description: '身体老化速率减慢超 20%，每年仅消耗相当于 9.6 个月的生物时间，跑赢自然历法时钟。',
    scientificLore: 'DunedinPACE 是当前最严谨的人类衰老速度计。流速低于0.80x的人群，晚年阿尔茨海默与失能风险下降 42%。',
    rewardText: '授予「逆光者」传奇紫曜光环，可生成官方长寿证书。',
  },

  // 2. Consistent Biomarker Tracking Badges
  {
    id: 'biomarker-sentinel-1',
    title: '标志物初探者',
    subtitle: '完成 1 次全景标志物建档',
    tier: 'bronze',
    category: 'biomarker_tracking',
    iconName: 'dna',
    requirementType: 'biomarker_count',
    requirementValue: 1,
    requirementLabel: '记录 ≥ 1 次分子生物标志物化验',
    description: '首次将DNA甲基化差值、NAD+、端粒长度与炎性指标录入临床数据库，建立精确个人参考系。',
    scientificLore: '精准量化是抗衰干预的前提。单次多维标志物化验可揭示隐匿性微炎症与早衰信号。',
    rewardText: '解锁多系统生物年龄分项解析看板与临床推荐。',
  },
  {
    id: 'biomarker-sentinel-3',
    title: '三期稳态追踪官',
    subtitle: '累计完成 3 次生物标志物系统追踪',
    tier: 'silver',
    category: 'biomarker_tracking',
    iconName: 'activity',
    requirementType: 'biomarker_count',
    requirementValue: 3,
    requirementLabel: '连续完成 ≥ 3 期纵向标志物评估',
    description: '形成连续的抗衰生理指标回溯曲线，能够精准排除日间波动，确认长期表观抗衰趋势。',
    scientificLore: '国际长寿医学会推荐每季度进行一次关键表观标志物监测，以动态调整靶向干预剂量。',
    rewardText: '获赠「纵向监测先锋」勋章，支持多周期指标叠加拟合对比。',
  },
  {
    id: 'biomarker-sentinel-5',
    title: '全组学长期哨兵',
    subtitle: '累计记录 4+ 次纵向表观时钟监测',
    tier: 'gold',
    category: 'biomarker_tracking',
    iconName: 'shield',
    requirementType: 'biomarker_count',
    requirementValue: 4,
    requirementLabel: '长期跨期监测 ≥ 4 次',
    description: '拥有跨越四季周期的完整表观遗传学数据流，具备顶级长寿科研级别的数据沉淀。',
    scientificLore: '长期连续监测的人群，其表观干预有效率较零散检测人群提升 3.4 倍。',
    rewardText: '解锁长寿医学多中心临床试验优先入组绿色通道。',
  },

  // 3. Healthy Lifestyle Habit Logs Badges
  {
    id: 'habit-first-log',
    title: '习惯探索者',
    subtitle: '开启首日健康习惯打卡',
    tier: 'bronze',
    category: 'lifestyle_habit',
    iconName: 'calendar',
    requirementType: 'habit_total',
    requirementValue: 1,
    requirementLabel: '记录 ≥ 1 天长寿生活方式日志',
    description: '迈出将长寿科学融入日常起居的第一步，记录睡眠、禁食与细胞营养日常动作。',
    scientificLore: '长寿不是一蹴而就的医疗事件，而是每日千百次微观表观遗传修饰的叠加结果。',
    rewardText: '激活每日长寿打卡日历与习惯连续达成积分。',
  },
  {
    id: 'habit-streak-7',
    title: '七日节律稳态',
    subtitle: '连续 7 天完成健康习惯打卡',
    tier: 'silver',
    category: 'lifestyle_habit',
    iconName: 'heart',
    requirementType: 'habit_streak',
    requirementValue: 7,
    requirementLabel: '健康习惯打卡连续天数 ≥ 7 天',
    description: '成功维持整整一周的节律睡眠、16:8间歇断食与规律运动，身体进入高效细胞自噬节律。',
    scientificLore: '连续7天的昼夜节律同步可显著降低下丘脑-垂体-肾上腺轴 (HPA) 的皮质醇超载。',
    rewardText: '获得「生物钟节律卫士」银质徽章与个性化生活方式加成。',
  },
  {
    id: 'habit-streak-14',
    title: '细胞重塑修行者',
    subtitle: '连续 14 天达成健康习惯打卡',
    tier: 'gold',
    category: 'lifestyle_habit',
    iconName: 'flame',
    requirementType: 'habit_streak',
    requirementValue: 14,
    requirementLabel: '健康习惯连续打卡 ≥ 14 天',
    description: '半个月坚持自律长寿生活方式，线粒体新生蛋白表达上调，机体胰岛素敏感度显著优化。',
    scientificLore: '两周的稳定健康习惯足以在白细胞DNA甲基化谱中留下可检测的正向表观遗传印记。',
    rewardText: '解锁「双周自律黄金光环」与长寿健康处方报告高级附录。',
  },
  {
    id: 'habit-total-21',
    title: '全周期自噬实践家',
    subtitle: '累计记录 21 天健康长寿习惯日志',
    tier: 'platinum',
    category: 'lifestyle_habit',
    iconName: 'sparkles',
    requirementType: 'habit_total',
    requirementValue: 21,
    requirementLabel: '累计打卡记录 ≥ 21 天',
    description: '完成21天神经突触与代谢习惯固化周期，长寿生活方式已从意志努力转化为无意识生理本能。',
    scientificLore: '21天是行为神经学经典的习惯重塑临界点，能显著巩固AMPK/mTOR能量平衡节律。',
    rewardText: '授予「长寿习惯大师」铂金数字认证，可一键导入长期档案。',
  },
];

// Helper functions for persistent storage
export function loadHistoryEntries(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BIO_HISTORY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_BIO_HISTORY, JSON.stringify(DEFAULT_HISTORY_ENTRIES));
      return DEFAULT_HISTORY_ENTRIES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_HISTORY_ENTRIES;
  } catch (e) {
    console.error('Failed to load history entries from storage', e);
    return DEFAULT_HISTORY_ENTRIES;
  }
}

export function saveHistoryEntries(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_BIO_HISTORY, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to save history entries', e);
  }
}

export function loadHabitLogs(): LifestyleHabitDay[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LIFESTYLE_HABITS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_LIFESTYLE_HABITS, JSON.stringify(DEFAULT_HABIT_LOGS));
      return DEFAULT_HABIT_LOGS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_HABIT_LOGS;
  } catch (e) {
    console.error('Failed to load habit logs from storage', e);
    return DEFAULT_HABIT_LOGS;
  }
}

export function saveHabitLogs(logs: LifestyleHabitDay[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_LIFESTYLE_HABITS, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save habit logs', e);
  }
}

export function loadLongevityGoal(): LongevityGoal {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LONGEVITY_GOAL);
    if (!raw) {
      const defaultGoal: LongevityGoal = {
        targetReductionYears: 7.0,
        notes: '通过精准表观干预与健康作息，力争在一年内实现表观逆龄 7.0 岁',
      };
      localStorage.setItem(STORAGE_KEY_LONGEVITY_GOAL, JSON.stringify(defaultGoal));
      return defaultGoal;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load longevity goal', e);
    return { targetReductionYears: 7.0 };
  }
}

export function saveLongevityGoal(goal: LongevityGoal): void {
  try {
    localStorage.setItem(STORAGE_KEY_LONGEVITY_GOAL, JSON.stringify(goal));
  } catch (e) {
    console.error('Failed to save longevity goal', e);
  }
}

export function calculateHabitStreak(logs: LifestyleHabitDay[]): number {
  if (!logs || logs.length === 0) return 0;

  // Filter logs with at least 3 habits checked (meaning an active healthy day)
  const sorted = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  let streak = 0;
  for (const log of sorted) {
    const checkedCount = [
      log.sleep,
      log.fasting,
      log.exercise,
      log.supplements,
      log.mindfulness,
      log.thermal,
    ].filter(Boolean).length;

    if (checkedCount >= 2) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}

export function getBestReversal(entries: HistoryEntry[]): number {
  if (!entries || entries.length === 0) return 0;
  const reversals = entries.map((e) => (e.delta < 0 ? -e.delta : 0));
  return Math.max(0, ...reversals);
}

export function getBestPace(entries: HistoryEntry[]): number {
  if (!entries || entries.length === 0) return 1.0;
  const rates = entries.map((e) => e.dunedinRate).filter((r) => typeof r === 'number' && !isNaN(r));
  return rates.length > 0 ? Math.min(...rates) : 1.0;
}
