export type QuizTrack = 'epigenetics' | 'cellular' | 'metabolic' | 'genomics';

export type QuizDifficulty = '基础' | '进阶' | '前沿临床';

export interface LongevityQuizQuestion {
  id: string;
  track: QuizTrack;
  trackLabel: string;
  difficulty: QuizDifficulty;
  points: number;
  citation: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedLabMode?: 'calculator' | 'risk-profiler' | 'sandbox';
  relatedActionLabel?: string;
}

export type BadgeRarity = 'explorer' | 'scholar' | 'specialist' | 'laureate';

export interface QuizRedeemableBadge {
  id: string;
  title: string;
  titleEn: string;
  rarity: BadgeRarity;
  rarityLabel: string;
  pointCost: number;
  iconKey: 'dna' | 'zap' | 'shield' | 'flame' | 'heart' | 'sparkles' | 'microscope' | 'crown';
  summary: string;
  credentialLore: string;
}

export interface QuizAnsweredRecord {
  selectedIndex: number;
  isCorrect: boolean;
  pointsAwarded: number;
  answeredAt: string;
}

export interface LongevityQuizState {
  availablePoints: number;
  lifetimePoints: number;
  currentStreak: number;
  bestStreak: number;
  answeredMap: Record<string, QuizAnsweredRecord>;
  masteredQuestionIds: string[];
  redeemedBadgeIds: string[];
  equippedBadgeId: string | null;
}

export const STORAGE_KEY_QUIZ_STATE = 'chronogene_longevity_quiz_state_v1';

export const QUIZ_TRACKS: { id: 'all' | QuizTrack; label: string }[] = [
  { id: 'all', label: '全部赛道 (16)' },
  { id: 'epigenetics', label: '表观遗传时钟 (4)' },
  { id: 'cellular', label: '细胞衰老与线粒体 (4)' },
  { id: 'metabolic', label: '代谢与血管重编程 (4)' },
  { id: 'genomics', label: '长寿基因与端粒 (4)' },
];

export const LONGEVITY_QUIZ_QUESTIONS: LongevityQuizQuestion[] = [
  // ==================== TRACK 1: EPIGENETICS ====================
  {
    id: 'epi-1',
    track: 'epigenetics',
    trackLabel: '表观遗传时钟',
    difficulty: '进阶',
    points: 50,
    citation: 'Harvard Gladyshev Lab · 因果时钟',
    question: '相比第一代 Horvath 表观遗传时钟，哈佛大学提出的新一代 DamAge 与 AdaptAge 时钟核心突破在于什么？',
    options: [
      '仅检测唾液样本而不是血液白细胞',
      '通过孟德尔随机化拆分出“致损伤性甲基化 (DamAge)”与“保护性代偿甲基化 (AdaptAge)”',
      '不再关注 CpG 位点，完全改用端粒长度推算年龄',
      '只适用于 70 岁以上的神经退行性患者',
    ],
    correctIndex: 1,
    explanation:
      '并非所有随年龄变化的甲基化都是有害的。因果时钟将驱动器官退化的 DamAge 位点与机体对抗衰老而做出的适应性代偿 AdaptAge 位点分离，理想抗衰干预应精准降低 DamAge 并保留 AdaptAge。',
    relatedLabMode: 'calculator',
    relatedActionLabel: '前往测算 DamAge/AdaptAge',
  },
  {
    id: 'epi-2',
    track: 'epigenetics',
    trackLabel: '表观遗传时钟',
    difficulty: '基础',
    points: 30,
    citation: 'DunedinPACE 衰老流速计',
    question: '某受试者的 DunedinPACE 测得为 0.78，这项数值在临床老年科学中代表什么含义？',
    options: [
      '受试者比同龄人生物年龄老 0.78 岁',
      '受试者当前的衰老速度仅为标准自然时间的 78%（每过 12 个月生理仅衰老约 9.4 个月）',
      '受试者的 DNA 甲基化芯片覆盖率为 78%',
      '受试者的静息心率处于 78 次/分钟的理想区间',
    ],
    correctIndex: 1,
    explanation:
      'DunedinPACE 是“衰老速率表（Pace of Aging）”而非静态年龄。1.00 代表每年衰老 1 个生物学年；< 0.85 通常表明当前营养、运动与表观干预已显著放慢衰老流速。',
    relatedLabMode: 'calculator',
    relatedActionLabel: '模拟 DunedinPACE 测算',
  },
  {
    id: 'epi-3',
    track: 'epigenetics',
    trackLabel: '表观遗传时钟',
    difficulty: '前沿临床',
    points: 80,
    citation: 'OSK 部分重编程 (ER-100)',
    question: '为什么在体细胞表观重编程研究（如哈佛 OSK 方案）中要刻意剔除 c-Myc（仅保留 Oct4、Sox2、Klf4）并严格控制表达周期？',
    options: [
      '因为 c-Myc 无法进入细胞核',
      '避免细胞彻底去分化失去原有组织身份并防止畸胎瘤/成瘤风险',
      '因为剔除 c-Myc 可以完全替代膳食营养需求',
      '为了将重编程时间缩短至 15 分钟内完成',
    ],
    correctIndex: 1,
    explanation:
      '完整山中四因子 (OSKM) 持续表达会把体细胞推回诱导多能干细胞 (iPSC) 并引发成瘤隐患；采用可控脉冲式 OSK 部分重编程，旨在重置表观遗传信息噪声的同时完整保留细胞原有分化身份。',
    relatedLabMode: 'sandbox',
    relatedActionLabel: '打开分子重编程沙盘',
  },
  {
    id: 'epi-4',
    track: 'epigenetics',
    trackLabel: '表观遗传时钟',
    difficulty: '进阶',
    points: 50,
    citation: 'SystemsAge 多系统表观时钟',
    question: 'SystemsAge 等第三代多系统时钟相比单一“全身生物年龄”分数最大的临床决策价值是什么？',
    options: [
      '能单凭一管外周血同步量化免疫、血管、认知、代谢等 11 大生理系统的独立衰老偏移',
      '能够直接改写受试者的先天 SNP 碱基序列',
      '完全免除了常规血脂与影像学随访的必要',
      '只用于评估皮肤胶原蛋白的厚度',
    ],
    correctIndex: 0,
    explanation:
      '人体不同器官衰老并不同步（如代谢年龄领先而免疫年龄加速）。SystemsAge 允许医生识别最脆弱的特定系统，从而精准匹配 Senolytics、降 ApoB 或免疫自噬方案。',
  },

  // ==================== TRACK 2: CELLULAR & MITOCHONDRIA ====================
  {
    id: 'cell-1',
    track: 'cellular',
    trackLabel: '细胞衰老与线粒体',
    difficulty: '进阶',
    points: 50,
    citation: 'Nature Aging · 线粒体自噬 RCT',
    question: '随机双盲临床试验显示，每日补充尿石素 A (Urolithin A, 1000 mg) 对人体衰老免疫系统的最突出改善是什么？',
    options: [
      '直接将红细胞寿命延长至 3 年',
      '激活 PINK1/Parkin 线粒体自噬，提升年轻幼稚 CD8+ T 细胞比例并逆转免疫耗竭',
      '完全阻断人体内所有胰岛素信号通路',
      '使头发毛囊黑色素在 7 天内完全再生',
    ],
    correctIndex: 1,
    explanation:
      '尿石素 A 虽源于石榴鞣花单宁肠道代谢，但仅靠自然饮食多数人转化率极低。临床 RCT 证实直接补充纯化尿石素 A 可清除功能障碍线粒体并显著重塑中老年人的 CD8+ T 细胞线粒体生物发生能力。',
  },
  {
    id: 'cell-2',
    track: 'cellular',
    trackLabel: '细胞衰老与线粒体',
    difficulty: '基础',
    points: 30,
    citation: 'Mayo Clinic Kogod Center',
    question: '被称为“僵尸细胞”的衰老细胞主要通过哪种机制持续破坏周围健康组织并加速表观遗传老化？',
    options: [
      '过度高速分裂并消耗全部氧气',
      '拒绝凋亡并持续旁分泌 SASP（衰老相关分泌表型）促炎因子、趋化因子与基质金属蛋白酶',
      '向血液释放大量高密度脂蛋白',
      '自发转化为心肌收缩细胞',
    ],
    correctIndex: 1,
    explanation:
      '衰老细胞虽已永久退出细胞周期，却高表达抗凋亡通路 (SCAPs) 并通过 SASP 慢性促炎风暴把周围健康邻近细胞也诱导进入衰老态，是 Inflammaging 的核心驱动力。',
  },
  {
    id: 'cell-3',
    track: 'cellular',
    trackLabel: '细胞衰老与线粒体',
    difficulty: '进阶',
    points: 50,
    citation: 'Senolytics vs Senomorphics',
    question: '梅奥诊所等机构在制定间歇性衰老细胞裂解 (Senolytics) 方案时，为何多采用“短期脉冲给药 + 停药恢复期”而非每天连续高剂量服用？',
    options: [
      '因为药物在体内会立即转化为维生素 C',
      '因为衰老细胞清除是“Hit-and-Run”脉冲凋亡机制，间歇给药既能清剿僵尸细胞又可减少对正常干细胞与免疫的脱靶影响',
      '为了节约饮用水消耗',
      '因为人体只在每月农历初一产生衰老细胞',
    ],
    correctIndex: 1,
    explanation:
      'Senolytics 只需短暂抑制衰老细胞的抗凋亡生存网络即可触发其程序性凋亡，而新的衰老细胞累积通常需要数周，因此“脉冲式清理 (Hit-and-Run)”在安全性与药效窗口上显著优于每日持续抑制。',
  },
  {
    id: 'cell-4',
    track: 'cellular',
    trackLabel: '细胞衰老与线粒体',
    difficulty: '前沿临床',
    points: 80,
    citation: 'NAD+ 稳态与 CD38 轴',
    question: '随年龄增长细胞内 NAD+ 水平下降约 40–50%，除合成减少外，以下哪一项是导致慢性炎症期 NAD+ 急速消耗的核心“黑洞”？',
    options: [
      '巨噬细胞等免疫细胞上高表达的 NAD+ 水解酶 CD38（受 SASP 诱导上调）',
      '骨骼肌在深度睡眠中的正常合成代谢',
      '视网膜对蓝光的正常感光过程',
      '肾脏排泄多余的膳食纤维',
    ],
    correctIndex: 0,
    explanation:
      'SASP 炎性因子会诱导组织浸润巨噬细胞大量表达 CD38，后者会疯狂降解细胞外 NMN 与细胞内 NAD+。因此联合降低慢性炎症或温和抑制 CD38（如芹菜素等研究方向）与补充 NR/NMN 同样关键。',
  },

  // ==================== TRACK 3: METABOLIC & VASCULAR ====================
  {
    id: 'met-1',
    track: 'metabolic',
    trackLabel: '代谢与血管重编程',
    difficulty: '基础',
    points: 30,
    citation: 'Peter Attia · 心血管长寿预防',
    question: '在现代长寿医学的心血管一线筛查中，为何专家高度推崇以 ApoB（载脂蛋白 B）而非单纯 LDL-C 作为斑块风险核心指标？',
    options: [
      '因为 ApoB 检测无需抽血',
      '每一个致动脉粥样硬化脂蛋白颗粒（LDL、VLDL、IDL、Lp(a)）表面都恰好有且仅有 1 个 ApoB 分子，能精确反映致病颗粒总数',
      '因为 ApoB 越高代表血管弹性越好',
      '因为 LDL-C 只存在于肝脏，不进入血液',
    ],
    correctIndex: 1,
    explanation:
      '当患者存在高甘油三酯或胰岛素抵抗时，常出现大量“小而致密”的 LDL 颗粒（胆固醇含量低但颗粒数量极高），此时 LDL-C 会低估真实风险，而 ApoB 能 1:1 精准定量侵入动脉壁的颗粒数量。',
  },
  {
    id: 'met-2',
    track: 'metabolic',
    trackLabel: '代谢与血管重编程',
    difficulty: '前沿临床',
    points: 80,
    citation: 'Buck Institute · TPE Multi-Omics',
    question: '巴克衰老研究所多中心临床试验证实，治疗性血浆置换（TPE + 白蛋白/IVIG）能使多种表观时钟平均逆转 1.3–2.6 岁，其核心生物学逻辑是？',
    options: [
      '向人体输入新生儿的造血干细胞',
      '物理性清除稀释血浆中积聚的 SASP 促炎蛋白、游离损伤 DNA 与衰老信号因子，打破老年血液对器官干细胞的“负向抑制”',
      '永久替代肝脏合成白蛋白的功能',
      '利用超声波直接粉碎骨骼肌细胞',
    ],
    correctIndex: 1,
    explanation:
      '异体共生研究揭示，老年血液中的“促衰因子稀释”比输入年轻血清本身更具重塑效应。TPE 通过移除血浆中的炎性碎片与自身抗体，为内源性干细胞创造类似年轻时期的低噪微环境。',
  },
  {
    id: 'met-3',
    track: 'metabolic',
    trackLabel: '代谢与血管重编程',
    difficulty: '进阶',
    points: 50,
    citation: 'TET 去甲基化酶与 CaAKG',
    question: 'α-酮戊二酸钙 (CaAKG) 作为三羧酸循环核心中间代谢物，与 DNA 甲基化稳态之间的直接分子桥梁是什么？',
    options: [
      '它是 TET 家族 DNA 去甲基化酶及 Jumonji 组蛋白去甲基化酶的必需辅助因子',
      '它能够直接剪切双链端粒 DNA',
      '它能替代血红蛋白向大脑输送氧气',
      '它是合成反式脂肪酸的主要原料',
    ],
    correctIndex: 0,
    explanation:
      'TET 酶负责清除异常的 DNA 过甲基化标记（维持表观可塑性），而 TET 酶的催化活性严格依赖于 α-酮戊二酸 (AKG) 作为共底物；中年后内源性 AKG 下降会导致表观去甲基化修复效率滑坡。',
  },
  {
    id: 'met-4',
    track: 'metabolic',
    trackLabel: '代谢与血管重编程',
    difficulty: '进阶',
    points: 50,
    citation: 'VITAL-H · GLP-1RA / SGLT2i 探索',
    question: '除常规降糖外，为何 SGLT2 抑制剂与 GLP-1 受体激动剂正在成为 VITAL-H 等多中心临床研究关注的“代谢抗衰候选通路”？',
    options: [
      '它们能模拟温和热量限制信号（激活 AMPK/SIRT1、抑制过度 mTORC1），并显著降低心肾及系统性炎症终点风险',
      '它们能在 48 小时内使骨密度翻倍',
      '它们可使人体不再需要任何蛋白质摄入',
      '它们能够直接改变人的血型基因',
    ],
    correctIndex: 0,
    explanation:
      '在严格医学指征下评估时，这类代谢调控药物除减轻内脏脂肪炎性负荷外，还能模拟热量限制的营养感应开关（AMPK↑ / mTOR↓），对血管内皮与肾小球滤过储备具有显著保护作用。',
  },

  // ==================== TRACK 4: GENOMICS & TELOMERES ====================
  {
    id: 'gen-1',
    track: 'genomics',
    trackLabel: '长寿基因与端粒',
    difficulty: '进阶',
    points: 50,
    citation: '一碳循环与 MTHFR C677T',
    question: '携带 MTHFR C677T 纯合 TT 基因型（酶活性仅约 30%）的个体，为何一般不建议大量摄入普通合成叶酸 (Folic Acid) 而更推荐活性 L-5-甲基四氢叶酸与 TMG？',
    options: [
      '因为合成叶酸味道较苦',
      '合成叶酸需经 MTHFR 逐步还原才能供给 SAMe 甲基池；酶活性障碍会导致未代谢合成叶酸堆积并诱发低甲基化与高同型半胱氨酸',
      '因为 L-5-甲基四氢叶酸可以替代所有维生素 D',
      '因为 TMG 能够直接溶解胆结石',
    ],
    correctIndex: 1,
    explanation:
      'MTHFR TT 携带者体内叶酸转化通道受阻，补充绕过该限速酶的活性 L-甲基叶酸并联合甜菜碱 (TMG) 激活肝肾 BHMT 旁路，才能稳定供给 DNA 甲基转移酶所需的 SAMe，避免表观时钟漂移。',
    relatedLabMode: 'risk-profiler',
    relatedActionLabel: '在基因剖析仪模拟 MTHFR TT',
  },
  {
    id: 'gen-2',
    track: 'genomics',
    trackLabel: '长寿基因与端粒',
    difficulty: '前沿临床',
    points: 80,
    citation: 'APOE ε4 精准神经预防',
    question: '对于携带 APOE ε3/ε4 等位基因的人群，以下哪项精准预防组合在神经长寿与血脑屏障保护上最具循证优先级？',
    options: [
      '长期生酮高饱和脂肪饮食 + 每日通宵工作',
      '严格控制 ApoB < 55 mg/dL、保证 ≥7.5 小时深睡促进胶淋巴清除，并优先采用磷脂型 DHA',
      '彻底戒除所有体育锻炼以节省脑能量',
      '大剂量口服合成铁剂补充',
    ],
    correctIndex: 1,
    explanation:
      'APOE ε4 影响脑内脂滴转运、血脑屏障完整性与普通游离型 DHA 摄取。严格压低致病脂蛋白 ApoB、限制饱和脂肪、保护夜间深度慢波睡眠激活胶淋巴冲刷 β-淀粉样蛋白是核心破局策略。',
    relatedLabMode: 'risk-profiler',
    relatedActionLabel: '模拟 APOE ε3/ε4 预防方案',
  },
  {
    id: 'gen-3',
    track: 'genomics',
    trackLabel: '长寿基因与端粒',
    difficulty: '基础',
    points: 30,
    citation: 'Sheba Medical Center · HBOT RCT',
    question: '以色列希巴医学中心 (Sheba) 在《Aging》发表的临床研究中，采用 60 次特定方案高压氧治疗 (2.0 ATA HBOT) 观测到了何种细胞级逆龄现象？',
    options: [
      '受试者外周血 T 细胞端粒长度显著延长（平均 >20%）且衰老 T 细胞比例下降',
      '红细胞数量减少 50%',
      '所有受试者的眼瞳颜色发生变化',
      '体内所有脂溶性维生素被氧化消耗殆尽',
    ],
    correctIndex: 0,
    explanation:
      '间歇性高氧波动（Hyperoxic-Hypoxic Paradox）诱导 HIF-1α 与抗氧化防御上调，从而在不引入病毒载体的前提下促发免疫细胞端粒延伸并清除了部分衰老 T 淋巴细胞。',
  },
  {
    id: 'gen-4',
    track: 'genomics',
    trackLabel: '长寿基因与端粒',
    difficulty: '进阶',
    points: 50,
    citation: '百岁队列 GWAS · FOXO3 & KL-VS',
    question: '在全球跨人种百岁老人基因组研究中，FOXO3A (rs2802292 G 等位基因) 与 KLOTHO KL-VS 杂合型通常通过何种协同机制守护长寿？',
    options: [
      '提升机体对氧化应激与代谢波动的转录耐受力，同时抑制过度 IGF-1/Wnt 促衰信号并维持高水平可溶性 α-Klotho',
      '完全停止肠道对碳水化合物与氨基酸的吸收',
      '让静态心率长期保持在 120 次/分以上',
      '永久关闭大脑前额叶皮层的神经连接',
    ],
    correctIndex: 0,
    explanation:
      'FOXO3 转录因子被称为“细胞应激总开关”，在轻断食、有氧运动或热应激时入核启动修复与自噬程序；而杂合 KL-VS 提高的 α-Klotho 蛋白则强效保护肾血管轴与海马突触可塑性。',
  },
];

export const QUIZ_REDEEMABLE_BADGES: QuizRedeemableBadge[] = [
  {
    id: 'quiz-badge-methyl-apprentice',
    title: '甲基化解码学徒',
    titleEn: 'Methylation Decoder Apprentice',
    rarity: 'explorer',
    rarityLabel: '探索者级',
    pointCost: 60,
    iconKey: 'dna',
    summary: '解锁表观遗传时钟、CpG 位点与 DunedinPACE 衰老流速核心概念。',
    credentialLore: '授予完成初阶长寿科学测验并精准辨识静态年龄与衰老流速差异的探索者。',
  },
  {
    id: 'quiz-badge-mitophagy-vanguard',
    title: '线粒体自噬先锋',
    titleEn: 'Mitophagy & Urolithin Vanguard',
    rarity: 'explorer',
    rarityLabel: '探索者级',
    pointCost: 90,
    iconKey: 'zap',
    summary: '精通 PINK1/Parkin 线粒体更新与幼稚 CD8+ T 细胞免疫活力维持机制。',
    credentialLore: '认可您在细胞能量代谢更新与 2026《Nature Aging》免疫抗衰文献领域的知识储备。',
  },
  {
    id: 'quiz-badge-sasp-guardian',
    title: 'SASP 微环境净卫士',
    titleEn: 'Senolytic Microenvironment Guardian',
    rarity: 'scholar',
    rarityLabel: '学者进阶',
    pointCost: 120,
    iconKey: 'shield',
    summary: '掌握 Hit-and-Run 脉冲式 Senolytics 裂解衰老细胞与抗炎阻断逻辑。',
    credentialLore: '纪念在梅奥诊所 Senolytics 衰老细胞清除专题取得优异表现的科学学者。',
  },
  {
    id: 'quiz-badge-onecarbon-calibrator',
    title: '一碳供体校准师',
    titleEn: 'One-Carbon Cycle Calibrator',
    rarity: 'scholar',
    rarityLabel: '学者进阶',
    pointCost: 150,
    iconKey: 'microscope',
    summary: '洞察 MTHFR C677T 酶活障碍、SAMe 甲基池与 L-甲基叶酸/TMG 精准代偿。',
    credentialLore: '象征已跨越营养基因组学门槛，能够依据基因型优化表观遗传甲基化供体。',
  },
  {
    id: 'quiz-badge-apob-sentinel',
    title: 'ApoB 血管守望者',
    titleEn: 'ApoB & Metabolic Sentinel',
    rarity: 'specialist',
    rarityLabel: '专科大师',
    pointCost: 180,
    iconKey: 'heart',
    summary: '精通 ApoB 颗粒定量、CaAKG TET 辅因子与 AMPK/mTOR 代谢长寿平衡。',
    credentialLore: '颁发给深度理解血管斑块负荷、胰岛素敏感性及代谢重编程协同效应的专家。',
  },
  {
    id: 'quiz-badge-reprogram-fellow',
    title: '部分重编程研究员',
    titleEn: 'Epigenetic Reprogramming Fellow',
    rarity: 'specialist',
    rarityLabel: '专科大师',
    pointCost: 240,
    iconKey: 'sparkles',
    summary: '透彻掌握 OSK 去分化边界、DamAge 擦除与 AdaptAge 适应性保留原则。',
    credentialLore: '表彰在哈佛保罗·格伦表观因果解耦与细胞年轻化前沿课题中的卓越洞察力。',
  },
  {
    id: 'quiz-badge-tpe-architect',
    title: '血浆重塑架构师',
    titleEn: 'Plasma & Telomere Architect',
    rarity: 'laureate',
    rarityLabel: '院士荣誉',
    pointCost: 280,
    iconKey: 'flame',
    summary: '贯通 TPE 促衰因子稀释与 2.0 ATA 高压氧端粒延展临床转化机理。',
    credentialLore: '代表您已站在血浆微环境净化与免疫端粒激活交叉转化医学的前沿阵地。',
  },
  {
    id: 'quiz-badge-geroscience-laureate',
    title: '2026 转化老年科学家',
    titleEn: 'Translational Geroscience Laureate',
    rarity: 'laureate',
    rarityLabel: '院士至臻',
    pointCost: 350,
    iconKey: 'crown',
    summary: 'ChronoGene 表观遗传学实验室最高知识荣誉，象征全谱系抗衰科学大师认证。',
    credentialLore: '全四大赛道（表观时钟、细胞线粒体、代谢血管、长寿基因组）综合积分兑换的最高学术徽章。',
  },
];

export function loadQuizState(): LongevityQuizState {
  const fallback: LongevityQuizState = {
    availablePoints: 0,
    lifetimePoints: 0,
    currentStreak: 0,
    bestStreak: 0,
    answeredMap: {},
    masteredQuestionIds: [],
    redeemedBadgeIds: [],
    equippedBadgeId: null,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUIZ_STATE);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        availablePoints: typeof parsed.availablePoints === 'number' ? parsed.availablePoints : 0,
        lifetimePoints: typeof parsed.lifetimePoints === 'number' ? parsed.lifetimePoints : 0,
        currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
        bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
        answeredMap: parsed.answeredMap && typeof parsed.answeredMap === 'object' ? parsed.answeredMap : {},
        masteredQuestionIds: Array.isArray(parsed.masteredQuestionIds) ? parsed.masteredQuestionIds : [],
        redeemedBadgeIds: Array.isArray(parsed.redeemedBadgeIds) ? parsed.redeemedBadgeIds : [],
        equippedBadgeId: typeof parsed.equippedBadgeId === 'string' ? parsed.equippedBadgeId : null,
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveQuizState(state: LongevityQuizState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_QUIZ_STATE, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
