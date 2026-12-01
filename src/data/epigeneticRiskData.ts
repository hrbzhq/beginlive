export type PathwayCategory =
  | 'cellular-defense'
  | 'neuro-longevity'
  | 'methylation-cycle'
  | 'cardiometabolic'
  | 'inflammation-sasp'
  | 'telomere-repair';

export type VariantImpactType = 'protective' | 'neutral' | 'elevated' | 'high-risk';

export interface SnpGenotypeOption {
  genotype: string;
  shortLabel: string;
  impactType: VariantImpactType;
  resilienceDelta: number; // -26 to +22 contribution to pathway score
  paceModifier: number; // modifier to DunedinPACE e.g. -0.025 or +0.035
  effectSize: string; // e.g. "百岁概率 +1.7×" or "ApoE4 载脂蛋白风险 +2.8×"
  interpretation: string;
  preventiveActions: string[];
  biomarkersToTrack: string[];
  matchedHospitalId: string;
}

export interface LongevitySnpLocus {
  id: string;
  gene: string;
  rsId: string;
  chromosome: string;
  pathway: PathwayCategory;
  pathwayLabel: string;
  pathwayAxis: string; // 5-axis radar mapping
  epigeneticMechanism: string;
  clinicalSignificance: string;
  options: SnpGenotypeOption[];
}

export interface SimulatedDnaProfile {
  id: string;
  sampleCode: string;
  title: string;
  subtitle: string;
  demographics: string;
  chipPlatform: string;
  summaryNote: string;
  genotypes: Record<string, string>; // locus.id -> selected genotype string
}

export interface AnalyzedVariantResult {
  locus: LongevitySnpLocus;
  selectedOption: SnpGenotypeOption;
}

export interface PathwayRadarDatum {
  axis: string;
  pathwayKey: string;
  resilienceScore: number; // 0 - 100 (higher = healthier resilience)
  centenarianBaseline: number; // 85 benchmark
  riskFlagCount: number;
}

export interface SynthesizedProtocolGroup {
  category: 'nutraceutical' | 'lifestyle' | 'screening' | 'clinical';
  title: string;
  priority: 'critical' | 'recommended' | 'maintenance';
  items: string[];
}

export interface EpigeneticRiskAnalysis {
  overallResilienceScore: number; // 0 - 100
  epigeneticDriftModifier: number; // e.g. -0.07 to +0.15 yr/yr
  riskLevelLabel: '保护型低风险 (Protective Phenotype)' | '中度表观易感 (Targeted Prevention)' | '高表观风险负担 (Priority Clinical Action)';
  protectiveCount: number;
  elevatedOrHighCount: number;
  primaryVulnerabilityAxis: string;
  variants: AnalyzedVariantResult[];
  radarData: PathwayRadarDatum[];
  protocolGroups: SynthesizedProtocolGroup[];
  recommendedHospitalIds: string[];
  recommendedBiomarkers: string[];
}

export const LONGEVITY_SNP_LOCI: LongevitySnpLocus[] = [
  {
    id: 'foxo3',
    gene: 'FOXO3A',
    rsId: 'rs2802292',
    chromosome: '6q21',
    pathway: 'cellular-defense',
    pathwayLabel: '细胞应激与长寿转录',
    pathwayAxis: '细胞防御 / FOXO3',
    epigeneticMechanism: '调控氧化应激响应基因与组蛋白去乙酰化酶招募，维持干细胞池与自噬通量',
    clinicalSignificance: '全球多项百岁老人 GWAS 队列最稳定的长寿保护位点之一',
    options: [
      {
        genotype: 'GG',
        shortLabel: 'GG · 纯合保护型',
        impactType: 'protective',
        resilienceDelta: 22,
        paceModifier: -0.028,
        effectSize: '百岁概率 +1.72×',
        interpretation: '携带双拷贝长寿 G 等位基因，氧化应激抵抗力与血管内皮修复能力显著高于人群均值。',
        preventiveActions: ['维持 14-16 小时节律性轻断食，激活 AMPK-FOXO3 转录轴', '每周 150 分钟 Zone 2 有氧叠加抗阻训练'],
        biomarkersToTrack: ['8-OHdG 氧化损伤', '空腹胰岛素 / HOMA-IR'],
        matchedHospitalId: 'harvard-glenn',
      },
      {
        genotype: 'GT',
        shortLabel: 'GT · 杂合优势型',
        impactType: 'protective',
        resilienceDelta: 12,
        paceModifier: -0.015,
        effectSize: '百岁概率 +1.34×',
        interpretation: '携带单拷贝 G 保护等位基因，具备良好的代谢应激缓冲与炎性凋亡调控优势。',
        preventiveActions: ['规律热应激（桑拿 80℃/15min）或冷暴露协同上调 FOXO3 通路', '补充白藜芦醇/萝卜硫素激活 Nrf2 协同网络'],
        biomarkersToTrack: ['hs-CRP 超敏炎症', 'HOMA-IR 胰岛素敏感度'],
        matchedHospitalId: 'harvard-glenn',
      },
      {
        genotype: 'TT',
        shortLabel: 'TT · 常规基线型',
        impactType: 'neutral',
        resilienceDelta: -4,
        paceModifier: 0.008,
        effectSize: '基线参考 1.00×',
        interpretation: '未携带额外 FOXO3 G 保护等位基因，慢性高血糖或高皮质醇暴露下更容易出现表观年龄加速。',
        preventiveActions: ['严格控制精制碳水峰值，避免餐后高胰岛素抑制 FOXO3 核转位', '优先保证深睡眠与抗阻训练诱发应激适应'],
        biomarkersToTrack: ['CGM 血糖波动幅度', 'DamAge 损伤甲基化'],
        matchedHospitalId: 'buck-institute',
      },
    ],
  },
  {
    id: 'apoe',
    gene: 'APOE',
    rsId: 'rs429358 / rs7412',
    chromosome: '19q13.32',
    pathway: 'neuro-longevity',
    pathwayLabel: '神经突触与脂质转运',
    pathwayAxis: '神经认知 / APOE',
    epigeneticMechanism: '影响脑内胶质细胞脂滴沉积、胶淋巴清除效率及海马体神经元表观可塑性',
    clinicalSignificance: '决定神经退行风险与血浆致动脉粥样硬化 ApoB 颗粒清除效率的核心基因型',
    options: [
      {
        genotype: 'ε2/ε3',
        shortLabel: 'ε2/ε3 · 神经保护型',
        impactType: 'protective',
        resilienceDelta: 20,
        paceModifier: -0.022,
        effectSize: '神经退行风险 -40%',
        interpretation: 'ε2 等位基因具备极强的神经突触保护与较低的神经炎症负荷，需注意少数携带者甘油三酯偏高。',
        preventiveActions: ['保持低单糖、高多酚地中海膳食结构，稳定极低密度脂蛋白', '每年检测空腹血脂谱与 ApoB'],
        biomarkersToTrack: ['ApoB', '甘油三酯 / HDL-C 比值'],
        matchedHospitalId: 'clinique-la-prairie',
      },
      {
        genotype: 'ε3/ε3',
        shortLabel: 'ε3/ε3 · 野生常规型',
        impactType: 'neutral',
        resilienceDelta: 4,
        paceModifier: 0,
        effectSize: '基线参考 1.00×',
        interpretation: '人群最常见野生型，胆固醇转运与神经胶质修复处于标准基线，受后天生活节律与 ApoB 控制影响最大。',
        preventiveActions: ['控制 ApoB < 70 mg/dL，每日补充海洋源 EPA+DHA 1-2g', '每周 3 次认知挑战或双任务有氧运动'],
        biomarkersToTrack: ['ApoB', 'Lp(a)', '脑衍生神经营养因子 BDNF'],
        matchedHospitalId: 'tokyo-u-hospital',
      },
      {
        genotype: 'ε3/ε4',
        shortLabel: 'ε3/ε4 · 神经血管敏感型',
        impactType: 'elevated',
        resilienceDelta: -18,
        paceModifier: 0.032,
        effectSize: '认知衰退风险 ~2.8×',
        interpretation: '单拷贝 ε4 易引起血脑屏障微渗漏及 DHA 转运效率下降，熬夜或高饱和脂肪会放大表观衰老速率。',
        preventiveActions: ['优先选用磷脂型 DHA (如磷虾油/溶血磷脂酰胆碱 DHA) 穿透血脑屏障', '绝对保证每晚 >= 7.5 小时深睡以激活胶淋巴系统清除 β-淀粉样蛋白', '严格限制饱和脂肪酸并追踪 ApoB < 55 mg/dL；避免过量饮酒与头部微震荡'],
        biomarkersToTrack: ['血浆 p-Tau217', 'NfL 神经丝轻链', 'ApoB / LDL-P', '脑部定量 MRI'],
        matchedHospitalId: 'tokyo-u-hospital',
      },
      {
        genotype: 'ε4/ε4',
        shortLabel: 'ε4/ε4 · 高度优先防护型',
        impactType: 'high-risk',
        resilienceDelta: -30,
        paceModifier: 0.055,
        effectSize: '高度神经血管易感',
        interpretation: '双拷贝 ε4 显著增加脂质代谢紊乱与神经突触早期表观磨损风险，需立即执行高强度预防协议。',
        preventiveActions: ['专科医师指导下评估强效 ApoB 降低及血脑屏障保护策略', '实行极低碳水/低饱和脂肪优化饮食，足量磷脂型 Omega-3 与胆碱支持', '每 6 个月评估认知系统年龄 (SystemsAge Cognitive) 与 p-Tau217'],
        biomarkersToTrack: ['血浆 p-Tau217', 'ApoB (<50 mg/dL)', 'hs-CRP', '同型半胱氨酸'],
        matchedHospitalId: 'charite-berlin',
      },
    ],
  },
  {
    id: 'mthfr',
    gene: 'MTHFR C677T',
    rsId: 'rs1801133',
    chromosome: '1p36.22',
    pathway: 'methylation-cycle',
    pathwayLabel: '一碳甲基化供体循环',
    pathwayAxis: '甲基化通量 / MTHFR',
    epigeneticMechanism: '直接决定 S-腺苷甲硫氨酸 (SAMe) 生成效率，主导全基因组 DNA 甲基化稳态与组蛋白修饰供体池',
    clinicalSignificance: '影响同型半胱氨酸清除及甲基化供体不足所致的表观时钟漂移',
    options: [
      {
        genotype: 'CC',
        shortLabel: 'CC · 酶活 100% 正常型',
        impactType: 'protective',
        resilienceDelta: 15,
        paceModifier: -0.012,
        effectSize: '甲基化酶活性 100%',
        interpretation: '亚甲基四氢叶酸还原酶活性完整，一碳循环可稳定供给 DNA 甲基转移酶 (DNMT) 所需甲基。',
        preventiveActions: ['日常膳食摄入深绿叶蔬菜与天然叶酸即可维持稳定 SAMe/SAH 比值'],
        biomarkersToTrack: ['血浆同型半胱氨酸 (<7 umol/L)', '红细胞叶酸'],
        matchedHospitalId: 'pumc-cas',
      },
      {
        genotype: 'CT',
        shortLabel: 'CT · 酶活 ~65% 杂合下降型',
        impactType: 'elevated',
        resilienceDelta: -10,
        paceModifier: 0.018,
        effectSize: '酶活性下降 ~35%',
        interpretation: '单拷贝 T 突变使叶酸还原转化率降低约 35%，在 B 族维生素摄入不足时易诱发同型半胱氨酸轻度升高。',
        preventiveActions: ['避免大剂量普通合成叶酸 (Folic Acid) 堆积，改用活性 L-5-甲基四氢叶酸 (400-800 mcg)', '搭配甲钴胺 B12 与核黄素 B2 (MTHFR 辅酶)'],
        biomarkersToTrack: ['同型半胱氨酸 (目标 5-7 umol/L)', '血清 B12 / 甲基丙二酸 MMA'],
        matchedHospitalId: 'nuhs-singapore',
      },
      {
        genotype: 'TT',
        shortLabel: 'TT · 酶活 ~30% 甲基化障碍型',
        impactType: 'high-risk',
        resilienceDelta: -24,
        paceModifier: 0.038,
        effectSize: '酶活性下降 ~70%',
        interpretation: '纯合 TT 基因型仅保留约 30% 酶活，极易产生高同型半胱氨酸血症与低甲基化损伤，加速表观遗传时钟漂移。',
        preventiveActions: ['立即将所有强化食品/补剂中的合成叶酸替换为 L-5-甲基四氢叶酸 (L-Methylfolate, 800-1000 mcg/d)', '联合甜菜碱 (TMG 500-1000 mg/d) 激活肝肾 BHMT 旁路重甲基化通道', '联合补充核黄素 B2 (25 mg) + 吡哆醛磷酸 P5P (B6) + 甲钴胺 B12'],
        biomarkersToTrack: ['同型半胱氨酸 (每3月复测)', 'SAMe/SAH 甲基化指数', '全血叶酸未代谢残留'],
        matchedHospitalId: 'nuhs-singapore',
      },
    ],
  },
  {
    id: 'klotho',
    gene: 'KLOTHO (KL-VS)',
    rsId: 'rs9536314',
    chromosome: '13q13.1',
    pathway: 'neuro-longevity',
    pathwayLabel: '长寿蛋白与肾脑轴',
    pathwayAxis: '神经认知 / APOE',
    epigeneticMechanism: '调控可溶性 α-Klotho 蛋白水平，抑制 IGF-1/Wnt 过度激活并促进突触可塑性与肾小管再生',
    clinicalSignificance: '杂合 KL-VS 可显著缓冲甚至抵消 APOE ε4 带来的部分脑衰老加速风险',
    options: [
      {
        genotype: 'TG (KL-VS 杂合)',
        shortLabel: 'TG · KL-VS 杂合超长寿型',
        impactType: 'protective',
        resilienceDelta: 20,
        paceModifier: -0.024,
        effectSize: 'α-Klotho 表达提升',
        interpretation: '最理想的 KL-VS 杂合优势基因型，循环 α-Klotho 蛋白更高，赋予更强认知储备与肾血管抗衰壁垒。',
        preventiveActions: ['配合中等强度力量训练进一步放大肌肉源性 Klotho 释放', '保持低磷加工食品饮食以协同 Klotho-FGF23 矿物质稳态'],
        biomarkersToTrack: ['血清可溶性 α-Klotho', 'eGFR 肾小球滤过率 / 胱抑素 C'],
        matchedHospitalId: 'clinique-la-prairie',
      },
      {
        genotype: 'TT (野生常规)',
        shortLabel: 'TT · 野生常规型',
        impactType: 'neutral',
        resilienceDelta: 0,
        paceModifier: 0.004,
        effectSize: '基线参考 1.00×',
        interpretation: '基础 Klotho 表达处于普通人群水平，需依赖高质睡眠与规律抗阻运动刺激内源性 Klotho 分泌。',
        preventiveActions: ['每周 3 次大肌群抗阻训练已被证实可显著提升内源性 α-Klotho 水平', '限制高磷酸盐添加剂加工食品摄入'],
        biomarkersToTrack: ['胱抑素 C', '血清磷与维生素 D (25-OH-D)'],
        matchedHospitalId: 'pumc-cas',
      },
      {
        genotype: 'GG (KL-VS 纯合)',
        shortLabel: 'GG · KL-VS 纯合易感型',
        impactType: 'elevated',
        resilienceDelta: -12,
        paceModifier: 0.02,
        effectSize: '蛋白活性反而下降',
        interpretation: '与杂合优势不同，纯合 GG 可能导致 α-Klotho 二聚化与细胞表面锚定异常，降低血管钙化防护力。',
        preventiveActions: ['重点保护肾血管轴，补充维生素 K2 (MK-7) + 维生素 D3 防范血管微钙化', '每半年追踪尿微量白蛋白与动脉脉搏波传导速度 (PWV)'],
        biomarkersToTrack: ['冠脉钙化积分 CAC / PWV', '尿微量白蛋白/肌酐比值 UACR'],
        matchedHospitalId: 'charite-berlin',
      },
    ],
  },
  {
    id: 'cetp',
    gene: 'CETP I405V',
    rsId: 'rs5882',
    chromosome: '16q13',
    pathway: 'cardiometabolic',
    pathwayLabel: '大颗粒高密度脂蛋白',
    pathwayAxis: '心血管脂质 / CETP',
    epigeneticMechanism: '调节胆固醇酯转运蛋白活性，保护血管内皮免受氧化脂质诱发的 DNA 损伤甲基化漂移',
    clinicalSignificance: '在德系犹太及长寿队列中显著富集的血管与认知双重保护基因位点',
    options: [
      {
        genotype: 'GG (VV)',
        shortLabel: 'GG · 长寿大颗粒脂蛋白型',
        impactType: 'protective',
        resilienceDelta: 18,
        paceModifier: -0.02,
        effectSize: '血管事件风险 -35%',
        interpretation: '纯合 VV 降低了 CETP 活性，带来更大体积的抗炎 HDL 颗粒及更佳的外周微血管灌注。',
        preventiveActions: ['保持富含橄榄油与坚果的单不饱和脂肪酸结构，发挥最佳 HDL 功能性'],
        biomarkersToTrack: ['HDL 颗粒大小 (NMR)', 'ApoA1', '颈动脉内膜中层厚度 IMT'],
        matchedHospitalId: 'charite-berlin',
      },
      {
        genotype: 'AG (IV)',
        shortLabel: 'AG · 杂合轻度保护型',
        impactType: 'protective',
        resilienceDelta: 8,
        paceModifier: -0.008,
        effectSize: '颗粒分布优于均值',
        interpretation: '轻度调节胆固醇逆转运效率，高甘油三酯负荷较低。',
        preventiveActions: ['每周 150 分钟有氧结合地中海饮食维持高胆固醇逆转运通量'],
        biomarkersToTrack: ['ApoB / ApoA1 比值', 'Lp(a)'],
        matchedHospitalId: 'mayo-clinic',
      },
      {
        genotype: 'AA (II)',
        shortLabel: 'AA · 高 CETP 脂蛋白易耗型',
        impactType: 'elevated',
        resilienceDelta: -14,
        paceModifier: 0.022,
        effectSize: '小致密 LDL 倾向升高',
        interpretation: '较高 CETP 活性倾向将胆固醇从 HDL 转移至 ApoB 颗粒，更容易形成致动脉粥样硬化的 sdLDL。',
        preventiveActions: ['严控精制糖与果糖，避免甘油三酯升高进一步驱动小致密 LDL 生成', '增加可溶性膳食纤维与植物甾醇，必要时医师评估降 ApoB 干预'],
        biomarkersToTrack: ['ApoB (<60 mg/dL)', 'oxLDL 氧化低密度脂蛋白', '非 HDL-C'],
        matchedHospitalId: 'mayo-clinic',
      },
    ],
  },
  {
    id: 'sirt6',
    gene: 'SIRT6',
    rsId: 'rs107251',
    chromosome: '19p13.3',
    pathway: 'telomere-repair',
    pathwayLabel: '染色质稳定与 DNA 修复',
    pathwayAxis: '端粒与修复 / SIRT6-TERT',
    epigeneticMechanism: '核心组蛋白 H3K9/H3K56 去乙酰化酶，直接抑制转座子 LINE-1 激活及双链 DNA 断裂修复衰减',
    clinicalSignificance: '哺乳动物寿命决定因子之一，与表观信息保真度 (Epigenetic Noise) 直接挂钩',
    options: [
      {
        genotype: 'CC',
        shortLabel: 'CC · 染色质稳态保护型',
        impactType: 'protective',
        resilienceDelta: 16,
        paceModifier: -0.018,
        effectSize: 'LINE-1 静默稳态佳',
        interpretation: '具备较高的染色质紧致维持能力与 DNA 双链修复效率，表观噪声累积较慢。',
        preventiveActions: ['保持正常细胞内 NAD+ 池以维持 SIRT6 持续催化活性'],
        biomarkersToTrack: ['全血 NAD+/NADH', 'γ-H2AX DNA 损伤焦点'],
        matchedHospitalId: 'crick-london',
      },
      {
        genotype: 'CT',
        shortLabel: 'CT · 杂合中等敏感型',
        impactType: 'neutral',
        resilienceDelta: -5,
        paceModifier: 0.01,
        effectSize: '中等 NAD+ 需求',
        interpretation: '在心理高压、紫外线/辐射或昼夜节律紊乱时更需要充足的 NAD+ 前体保障修复酶活性。',
        preventiveActions: ['补充 NR / NMN 与褐藻糖胶/多酚支持 SIRT6 染色质锚定，减少熬夜节律错配'],
        biomarkersToTrack: ['细胞内 NAD+', 'DunedinPACE 衰老速度'],
        matchedHospitalId: 'harvard-glenn',
      },
      {
        genotype: 'TT',
        shortLabel: 'TT · DNA 修复易损型',
        impactType: 'elevated',
        resilienceDelta: -18,
        paceModifier: 0.028,
        effectSize: '基因组不稳定性 +1.4×',
        interpretation: '端粒异染色质维持及 DNA 断裂修复速率较敏感，伴随更明显的表观遗传信息丢失 (Loss of Epigenetic Information)。',
        preventiveActions: ['优先优化 NAD+ 稳态 (NMN/NR + CD38 抑制剂如芹菜素/槲皮素)', '限制电离辐射暴露并补充富含岩藻多糖与萝卜硫素的核修复膳食营养'],
        biomarkersToTrack: ['全血 NAD+ 浓度 (>38 umol/L)', '彗星实验 DNA 损伤指数', 'DamAge'],
        matchedHospitalId: 'crick-london',
      },
    ],
  },
  {
    id: 'tert',
    gene: 'TERT',
    rsId: 'rs2736100',
    chromosome: '5p15.33',
    pathway: 'telomere-repair',
    pathwayLabel: '端粒酶催化亚基维持',
    pathwayAxis: '端粒与修复 / SIRT6-TERT',
    epigeneticMechanism: '调控端粒酶逆转录酶表达，防止端粒临界缩短触发 p53-p21 细胞周期永久阻滞',
    clinicalSignificance: '跨人种证实与白细胞端粒长度 (LTL) 及肺纤维化/心血管储备密切相关',
    options: [
      {
        genotype: 'CC',
        shortLabel: 'CC · 长端粒维持型',
        impactType: 'protective',
        resilienceDelta: 15,
        paceModifier: -0.014,
        effectSize: '端粒储备充足',
        interpretation: '端粒酶基础活性与细胞分裂代偿极限较佳，但需配合肿瘤早期筛查平衡增殖与抑癌稳态。',
        preventiveActions: ['维持每年规范早筛与规律高强度间歇训练 (HIIT) 激活内皮更新'],
        biomarkersToTrack: ['白细胞端粒 T/S 比值', '常规多癌早筛 ctDNA'],
        matchedHospitalId: 'sheba-tel-aviv',
      },
      {
        genotype: 'AC',
        shortLabel: 'AC · 端粒标准均衡型',
        impactType: 'neutral',
        resilienceDelta: 2,
        paceModifier: 0.004,
        effectSize: '基线平衡型',
        interpretation: '端粒磨损速率受环境慢性炎症与皮质醇水平主导。',
        preventiveActions: ['每日正念或呼吸训练降低慢性皮质醇，每周 2 次 VO2 Max 刺激'],
        biomarkersToTrack: ['白细胞端粒长度百分位'],
        matchedHospitalId: 'sheba-tel-aviv',
      },
      {
        genotype: 'AA',
        shortLabel: 'AA · 端粒加速耗竭型',
        impactType: 'elevated',
        resilienceDelta: -17,
        paceModifier: 0.025,
        effectSize: '短端粒风险升高',
        interpretation: 'AA 基因型在慢性炎症与代谢压力下更易较早触及端粒复制极限并累积衰老细胞。',
        preventiveActions: ['高强度间歇训练 (HIIT 4×4) 或评估高压氧 (2.0 ATA HBOT) 端粒延长协同方案', '足量补充 Omega-3 脂肪酸 (降低端粒氧化剪切速率) 与维生素 D3'],
        biomarkersToTrack: ['单细胞短端粒比例 (<20%)', 'hs-CRP', '肺功能 DLCO'],
        matchedHospitalId: 'sheba-tel-aviv',
      },
    ],
  },
  {
    id: 'il6',
    gene: 'IL6 (-174G>C)',
    rsId: 'rs1800795',
    chromosome: '7p15.3',
    pathway: 'inflammation-sasp',
    pathwayLabel: 'SASP 炎性衰老核心轴',
    pathwayAxis: '炎症稳态 / IL6-SASP',
    epigeneticMechanism: '调控促炎细胞因子白介素-6 基础转录与 NF-κB 驱动的表观炎性记忆',
    clinicalSignificance: '高 IL-6 表达是 SASP 僵尸细胞微环境恶化与肌少症/心血管事件的关键推手',
    options: [
      {
        genotype: 'CC',
        shortLabel: 'CC · 低炎性稳态型',
        impactType: 'protective',
        resilienceDelta: 16,
        paceModifier: -0.016,
        effectSize: '基础 IL-6 水平较低',
        interpretation: '静息状态下 IL-6 转录较低，机体内脏脂肪与慢性感染引发的系统性炎性衰老 (Inflammaging) 较易控制。',
        preventiveActions: ['维持低内脏脂肪占比 (<15% 男性 / <22% 女性) 巩固低炎优势'],
        biomarkersToTrack: ['hs-CRP', 'IL-6 血浆基线'],
        matchedHospitalId: 'mayo-clinic',
      },
      {
        genotype: 'GC',
        shortLabel: 'GC · 杂合中等应激反应型',
        impactType: 'elevated',
        resilienceDelta: -8,
        paceModifier: 0.014,
        effectSize: '应激态 IL-6 易上调',
        interpretation: '面临内脏肥胖或睡眠剥夺时，促炎因子释放较敏感。',
        preventiveActions: ['补充姜黄素 (生物利用度优化型)、高纯度 EPA 及非瑟酮减少 SASP 旁分泌'],
        biomarkersToTrack: ['hs-CRP (<0.8 mg/L)', 'GlycA 糖蛋白乙酰化'],
        matchedHospitalId: 'mayo-clinic',
      },
      {
        genotype: 'GG',
        shortLabel: 'GG · 高 SASP 炎性衰老敏感型',
        impactType: 'high-risk',
        resilienceDelta: -22,
        paceModifier: 0.034,
        effectSize: '慢性炎症负荷 +1.8×',
        interpretation: 'GG 基因型使单核巨噬细胞持续呈高 IL-6 应答倾向，驱动肌肉流失与免疫系统表观老化。',
        preventiveActions: ['针对性执行“抗炎+裂解”策略：天然 Senomorphics (槲皮素/非瑟酮/木犀草素) + 尿石素 A (1000 mg/d) 促进线粒体自噬降炎', '极严格控制内脏脂肪与牙周/肠道屏障隐性炎症来源', '高频监测 hs-CRP 与 GlycA，临床超标可于专科评估间歇 Senolytics 或 TPE'],
        biomarkersToTrack: ['IL-6 血浆水平', 'hs-CRP', 'TNF-α', 'SystemsAge ImmunoAge'],
        matchedHospitalId: 'mayo-clinic',
      },
    ],
  },
  {
    id: 'cdkn2a',
    gene: 'CDKN2A / p16INK4a',
    rsId: 'rs2811712',
    chromosome: '9p21.3',
    pathway: 'inflammation-sasp',
    pathwayLabel: '衰老细胞阻滞阈值',
    pathwayAxis: '炎症稳态 / IL6-SASP',
    epigeneticMechanism: '调控 p16INK4a 细胞周期抑制因子染色质重塑，直接决定组织衰老细胞累积速度',
    clinicalSignificance: '与体能衰弱指数、血管弹性下降及多个器官系统表观时钟加速关联',
    options: [
      {
        genotype: 'AA',
        shortLabel: 'AA · 常规衰老清除稳态型',
        impactType: 'neutral',
        resilienceDelta: 6,
        paceModifier: -0.004,
        effectSize: '基线 p16 稳态',
        interpretation: '正常周期调控与免疫 NK 细胞清除衰老细胞的稳态平衡良好。',
        preventiveActions: ['保持充足抗阻运动维持骨骼肌分泌肌因子协同免疫监视'],
        biomarkersToTrack: ['外周血 T 细胞 p16INK4a mRNA 表达'],
        matchedHospitalId: 'buck-institute',
      },
      {
        genotype: 'AG',
        shortLabel: 'AG · 轻度组织衰老累积倾向',
        impactType: 'elevated',
        resilienceDelta: -10,
        paceModifier: 0.016,
        effectSize: '体能衰弱轻度易感',
        interpretation: '中年后肌肉和结缔组织中 p16 阳性衰老细胞更易滞留。',
        preventiveActions: ['每季度执行天然黄酮类脉冲补充 (非瑟酮/槲皮素) 与间歇禁食', '维持蛋白摄入 >= 1.4g/kg 预防肌少症'],
        biomarkersToTrack: ['握力/步速功能评估', 'SA-β-gal 衰老标记物'],
        matchedHospitalId: 'monash-melbourne',
      },
      {
        genotype: 'GG',
        shortLabel: 'GG · 高 p16 衰老滞留风险型',
        impactType: 'high-risk',
        resilienceDelta: -18,
        paceModifier: 0.026,
        effectSize: '衰老细胞积聚 +1.6×',
        interpretation: '携带双拷贝风险等位基因，9p21 位点表观甲基化沉默倾向升高，血管平滑肌及肌肉干细胞易早期进入休眠衰老态。',
        preventiveActions: ['在专业长寿医师指导下评估脉冲式 Senolytics 干预或血浆置换 (TPE) 清除微环境炎症负荷', '联合尿石素 A + 精氨酸/瓜氨酸改善微循环内皮更新'],
        biomarkersToTrack: ['p16INK4a 衰老指数', '冠脉血管弹性 PWV', 'Grip Strength 握力'],
        matchedHospitalId: 'mayo-clinic',
      },
    ],
  },
];

export const SIMULATED_DNA_PROFILES: SimulatedDnaProfile[] = [
  {
    id: 'profile-executive-metabolic',
    sampleCode: 'CG-WGS-2026-01',
    title: '高压力高管 · 甲基化障碍与炎症敏感型',
    subtitle: '模拟典型都市高压人群：MTHFR TT + IL6 GG + CETP AA 高负荷',
    demographics: '男性 · 46岁 · 东亚裔 · WGS 30× + EPICv2 甲基化芯片',
    chipPlatform: 'Illumina NovaSeq X + MethylationEPIC v2',
    summaryNote: '一碳甲基化周期严重受限叠加慢性 SASP 炎性倾向，导致在常规生活压力下 DunedinPACE 易偏高 0.09x/年，但对活性甲基供体与抗炎干预极其敏感。',
    genotypes: {
      foxo3: 'GT',
      apoe: 'ε3/ε3',
      mthfr: 'TT',
      klotho: 'TT (野生常规)',
      cetp: 'AA (II)',
      sirt6: 'CT',
      tert: 'AC',
      il6: 'GG',
      cdkn2a: 'AG',
    },
  },
  {
    id: 'profile-apoe4-neuro',
    sampleCode: 'CG-WGS-2026-02',
    title: 'APOE ε3/ε4 · 神经血管与染色质早筛型',
    subtitle: '含单拷贝 APOE ε4 与 SIRT6 TT，需重点布防血脑屏障与胶淋巴稳态',
    demographics: '女性 · 49岁 · 东亚裔 · 长寿全外显子靶向组',
    chipPlatform: 'WES Clinical Panel + Neuro-Epigenetic Array',
    summaryNote: '虽然携带 FOXO3 GT 部分保护基因，但 APOE ε3/ε4 与 SIRT6 TT 提示海马突触与核 DNA 修复在熬夜及高脂负荷下处于脆性窗口，需启动 ApoB < 55 与磷脂型 DHA 协议。',
    genotypes: {
      foxo3: 'GT',
      apoe: 'ε3/ε4',
      mthfr: 'CT',
      klotho: 'TT (野生常规)',
      cetp: 'AG (IV)',
      sirt6: 'TT',
      tert: 'AC',
      il6: 'GC',
      cdkn2a: 'AA',
    },
  },
  {
    id: 'profile-telomere-senescence',
    sampleCode: 'CG-WGS-2026-03',
    title: '端粒耗竭 & 高 p16 衰老滞留型',
    subtitle: 'TERT AA + CDKN2A GG + MTHFR CT，建议联合 HBOT 与 Senolytics',
    demographics: '男性 · 58岁 · 混血裔 · 端粒单细胞定量 + 基因组分析',
    chipPlatform: 'WGS + Single-Cell Telomere Q-FISH',
    summaryNote: '端粒复制代偿上限较低且 p16INK4a 细胞周期阻滞阈值较敏感，是高压氧端粒激活与脉冲衰老清除疗法的高度获益人群。',
    genotypes: {
      foxo3: 'TT',
      apoe: 'ε3/ε3',
      mthfr: 'CT',
      klotho: 'GG (KL-VS 纯合)',
      cetp: 'AA (II)',
      sirt6: 'TT',
      tert: 'AA',
      il6: 'GG',
      cdkn2a: 'GG',
    },
  },
  {
    id: 'profile-centenarian-elite',
    sampleCode: 'CG-WGS-2026-04',
    title: '百年长寿保护表型 · FOXO3+KL-VS 优等型',
    subtitle: '携多重百岁队列保护等位基因，极佳的细胞防御与脂蛋白稳态',
    demographics: '女性 · 52岁 · 东亚裔 · 超长寿基因全景测序',
    chipPlatform: 'Illumina WGS + SystemsAge Reference',
    summaryNote: '罕见聚合 FOXO3 GG、KLOTHO KL-VS 杂合、APOE ε2/ε3 与 CETP GG 多重保护位点，重点在于巩固睡眠、肌肉量保持与常规肿瘤早筛。',
    genotypes: {
      foxo3: 'GG',
      apoe: 'ε2/ε3',
      mthfr: 'CC',
      klotho: 'TG (KL-VS 杂合)',
      cetp: 'GG (VV)',
      sirt6: 'CC',
      tert: 'CC',
      il6: 'CC',
      cdkn2a: 'AA',
    },
  },
];

export function formatProfileAsRawReport(genotypes: Record<string, string>): string {
  const header = [
    '# ChronoGene Simulated DNA SNP Raw Report (GRCh38)',
    '# Format: GENE\trsID\tCHROMOSOME\tGENOTYPE',
  ];
  const lines = LONGEVITY_SNP_LOCI.map((locus) => {
    const gt = genotypes[locus.id] || locus.options[0].genotype;
    return `${locus.gene}\t${locus.rsId}\t${locus.chromosome}\t${gt}`;
  });
  return [...header, ...lines].join('\n');
}

/**
 * Parses simulated 23andMe/VCF/tabular SNP text snippets and maps recognized loci/rsIDs/genotypes.
 */
export function parseSimulatedDnaReportText(
  rawText: string,
  baseGenotypes: Record<string, string>
): { updatedGenotypes: Record<string, string>; matchedCount: number; matchedGenes: string[] } {
  const updated = { ...baseGenotypes };
  const matchedGenes: string[] = [];
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  for (const line of lines) {
    const lower = line.toLowerCase();
    for (const locus of LONGEVITY_SNP_LOCI) {
      const rsParts = locus.rsId.toLowerCase().split('/').map((s) => s.trim());
      const geneMatch = lower.includes(locus.gene.toLowerCase().split(' ')[0]);
      const rsMatch = rsParts.some((r) => lower.includes(r));

      if (!geneMatch && !rsMatch) continue;

      // Normalize APOE e2/e3/e4 aliases
      let candidateLine = line.replace(/e2/gi, 'ε2').replace(/e3/gi, 'ε3').replace(/e4/gi, 'ε4');

      // Find exact or prefix genotype token match in line
      let matchedOpt = locus.options.find((opt) => {
        const cleanGt = opt.genotype.toLowerCase();
        const shortToken = opt.genotype.split(' ')[0].toLowerCase();
        return candidateLine.toLowerCase().includes(cleanGt) || new RegExp(`\\b${shortToken.replace('/', '\\/')}\\b`, 'i').test(candidateLine);
      });

      // Fallback single-letter diploid check at end of line (e.g. rs1801133 TT)
      if (!matchedOpt) {
        const tokens = candidateLine.split(/[\s,;\t|]+/);
        const lastToken = tokens[tokens.length - 1]?.toUpperCase();
        matchedOpt = locus.options.find((opt) => opt.genotype.split(' ')[0].toUpperCase() === lastToken);
      }

      if (matchedOpt) {
        updated[locus.id] = matchedOpt.genotype;
        if (!matchedGenes.includes(locus.gene)) {
          matchedGenes.push(locus.gene);
        }
      }
    }
  }

  return {
    updatedGenotypes: updated,
    matchedCount: matchedGenes.length,
    matchedGenes,
  };
}

export function analyzeEpigeneticRiskProfile(genotypes: Record<string, string>): EpigeneticRiskAnalysis {
  const variants: AnalyzedVariantResult[] = LONGEVITY_SNP_LOCI.map((locus) => {
    const chosen = genotypes[locus.id];
    const selectedOption =
      locus.options.find((o) => o.genotype === chosen) ||
      locus.options.find((o) => o.impactType === 'neutral') ||
      locus.options[0];
    return { locus, selectedOption };
  });

  // Sort so high-risk and elevated appear first when scanning risks, while keeping predictable grouping
  const axisMap = new Map<string, { totalDelta: number; count: number; riskCount: number }>();
  const axisOrder = [
    '细胞防御 / FOXO3',
    '神经认知 / APOE',
    '甲基化通量 / MTHFR',
    '心血管脂质 / CETP',
    '端粒与修复 / SIRT6-TERT',
    '炎症稳态 / IL6-SASP',
  ];

  for (const axis of axisOrder) {
    axisMap.set(axis, { totalDelta: 0, count: 0, riskCount: 0 });
  }

  let totalScoreDelta = 0;
  let paceModSum = 0;
  let protectiveCount = 0;
  let elevatedOrHighCount = 0;

  const hospitalCounter = new Map<string, number>();
  const biomarkerSet = new Set<string>();
  const nutraceuticalItems = new Set<string>();
  const lifestyleItems = new Set<string>();
  const screeningItems = new Set<string>();
  const clinicalItems = new Set<string>();

  for (const { locus, selectedOption } of variants) {
    totalScoreDelta += selectedOption.resilienceDelta;
    paceModSum += selectedOption.paceModifier;

    const axisEntry = axisMap.get(locus.pathwayAxis) || { totalDelta: 0, count: 0, riskCount: 0 };
    axisEntry.totalDelta += selectedOption.resilienceDelta;
    axisEntry.count += 1;

    if (selectedOption.impactType === 'protective') {
      protectiveCount += 1;
    } else if (selectedOption.impactType === 'elevated' || selectedOption.impactType === 'high-risk') {
      elevatedOrHighCount += 1;
      axisEntry.riskCount += 1;
      hospitalCounter.set(
        selectedOption.matchedHospitalId,
        (hospitalCounter.get(selectedOption.matchedHospitalId) || 0) +
          (selectedOption.impactType === 'high-risk' ? 3 : 2)
      );
    } else {
      hospitalCounter.set(
        selectedOption.matchedHospitalId,
        (hospitalCounter.get(selectedOption.matchedHospitalId) || 0) + 1
      );
    }

    axisMap.set(locus.pathwayAxis, axisEntry);

    for (const marker of selectedOption.biomarkersToTrack) {
      if (selectedOption.impactType !== 'neutral' || biomarkerSet.size < 6) {
        biomarkerSet.add(marker);
      }
    }

    // Categorize preventive actions cleanly
    for (const action of selectedOption.preventiveActions) {
      if (
        action.includes('叶酸') ||
        action.includes('TMG') ||
        action.includes('DHA') ||
        action.includes('NAD+') ||
        action.includes('NMN') ||
        action.includes('尿石素') ||
        action.includes('非瑟酮') ||
        action.includes('槲皮素') ||
        action.includes('K2') ||
        action.includes('Omega-3')
      ) {
        if (selectedOption.impactType === 'high-risk' || selectedOption.impactType === 'elevated' || nutraceuticalItems.size < 5) {
          nutraceuticalItems.add(`[${locus.gene} ${selectedOption.genotype.split(' ')[0]}] ${action}`);
        }
      } else if (
        action.includes('医师') ||
        action.includes('Senolytics') ||
        action.includes('TPE') ||
        action.includes('高压氧') ||
        action.includes('评估') ||
        action.includes('p-Tau217') ||
        action.includes('复测')
      ) {
        clinicalItems.add(`[${locus.gene}] ${action}`);
      } else {
        lifestyleItems.add(`[${locus.gene}] ${action}`);
      }
    }
  }

  for (const m of biomarkerSet) {
    screeningItems.add(`精准复测目标：${m}`);
  }

  const radarData: PathwayRadarDatum[] = axisOrder.map((axis) => {
    const entry = axisMap.get(axis) || { totalDelta: 0, count: 1, riskCount: 0 };
    const normalized = Math.max(24, Math.min(98, Math.round(68 + entry.totalDelta * 0.95)));
    return {
      axis: axis.split(' / ')[0],
      pathwayKey: axis,
      resilienceScore: normalized,
      centenarianBaseline: 85,
      riskFlagCount: entry.riskCount,
    };
  });

  const overallResilienceScore = Math.max(20, Math.min(99, Math.round(68 + totalScoreDelta * 0.34)));
  const epigeneticDriftModifier = Number(paceModSum.toFixed(3));

  const sortedRadar = [...radarData].sort((a, b) => a.resilienceScore - b.resilienceScore);
  const primaryVulnerabilityAxis =
    sortedRadar[0].resilienceScore < 72
      ? `${sortedRadar[0].axis} (${sortedRadar[0].resilienceScore}分)`
      : '全通路均衡优态 (无显著薄弱短板)';

  let riskLevelLabel: EpigeneticRiskAnalysis['riskLevelLabel'] = '保护型低风险 (Protective Phenotype)';
  if (overallResilienceScore < 55 || elevatedOrHighCount >= 4) {
    riskLevelLabel = '高表观风险负担 (Priority Clinical Action)';
  } else if (overallResilienceScore < 75 || elevatedOrHighCount >= 2) {
    riskLevelLabel = '中度表观易感 (Targeted Prevention)';
  }

  const protocolGroups: SynthesizedProtocolGroup[] = [
    {
      category: 'nutraceutical',
      title: '精准甲基化供体与靶向分子支持',
      priority: elevatedOrHighCount >= 3 ? 'critical' : 'recommended',
      items: Array.from(nutraceuticalItems).slice(0, 5),
    },
    {
      category: 'lifestyle',
      title: '表观节律、运动处方与环境调控',
      priority: 'recommended',
      items: Array.from(lifestyleItems).slice(0, 4),
    },
    {
      category: 'clinical',
      title: '临床前沿干预与专科评估路径',
      priority: elevatedOrHighCount >= 2 ? 'critical' : 'maintenance',
      items:
        clinicalItems.size > 0
          ? Array.from(clinicalItems).slice(0, 4)
          : ['当前无紧急高风险基因负担，建议每 12 个月复测 DunedinPACE 与 DamAge 表观因果时钟'],
    },
    {
      category: 'screening',
      title: '优先血液与多组学追踪指标清单',
      priority: 'maintenance',
      items: Array.from(screeningItems).slice(0, 5),
    },
  ];

  const recommendedHospitalIds = Array.from(hospitalCounter.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => id);

  return {
    overallResilienceScore,
    epigeneticDriftModifier,
    riskLevelLabel,
    protectiveCount,
    elevatedOrHighCount,
    primaryVulnerabilityAxis,
    variants,
    radarData,
    protocolGroups,
    recommendedHospitalIds,
    recommendedBiomarkers: Array.from(biomarkerSet),
  };
}
