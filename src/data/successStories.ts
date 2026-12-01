export type TherapyCategory = 
  | 'senolytics' 
  | 'reprogramming' 
  | 'hbot' 
  | 'stemcell' 
  | 'nmn' 
  | 'caakg';

export interface KeyBiomarker {
  name: string;
  before: string;
  after: string;
  improvement: string;
}

export interface SuccessStory {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  location: string;
  occupation: string;
  avatarSeed: string;
  hospitalId: string;
  hospitalName: string;
  hospitalCity: string;
  hospitalCountry: string;
  therapyCategory: TherapyCategory;
  therapyCategoryLabel: string;
  therapyProtocol: string;
  durationMonths: number;
  chronologicalAge: number;
  preBioAge: number;
  postBioAge: number;
  deltaYears: number; // e.g. -8.4
  epigeneticClock: 'DNAm GrimAge 3.0' | 'Horvath Clock' | 'DunedinPACE' | 'PhenoAge' | 'SG-Clock';
  dunedinPaceBefore: number; // e.g. 1.18
  dunedinPaceAfter: number; // e.g. 0.79
  keyBiomarkers: KeyBiomarker[];
  headline: string;
  testimonial: string;
  clinicalNotes: string;
  verified: boolean;
  date: string;
}

export const THERAPY_FILTER_OPTIONS: { id: string; label: string; category?: TherapyCategory; description: string }[] = [
  { id: 'all', label: '全部逆龄疗法', description: '涵盖全部顶尖临床表观遗传干预方案' },
  { id: 'senolytics', label: 'Senolytics 靶向清除', category: 'senolytics', description: '清除全身衰老僵尸细胞，逆转慢性微炎症 (SASP)' },
  { id: 'reprogramming', label: '山中因子局部重编程', category: 'reprogramming', description: 'OSK脉冲重塑细胞DNA甲基化景观' },
  { id: 'hbot', label: '高压氧反常再生', category: 'hbot', description: '2.0 ATA 波动加压激活端粒酶与脑血流灌注' },
  { id: 'stemcell', label: '干细胞与外泌体', category: 'stemcell', description: 'SIRT6长寿因子赋能间充质干细胞靶向修复' },
  { id: 'nmn', label: '临床 NMN / NAD+ 代谢', category: 'nmn', description: '静脉与靶向提升细胞辅酶NAD+与线粒体呼吸' },
  { id: 'caakg', label: 'CaAKG 与代谢调控', category: 'caakg', description: '抑制mTOR过度活化，重塑表观甲基化平衡' },
];

export const SUCCESS_STORIES: SuccessStory[] = [
  {
    id: 'story-1',
    name: 'Julian V.',
    gender: '男',
    age: 61,
    location: '瑞士 · 日内瓦',
    occupation: '跨国科技投资人',
    avatarSeed: 'Julian',
    hospitalId: 'mayo-clinic',
    hospitalName: '梅奥医学中心 (Mayo Clinic)',
    hospitalCity: '罗切斯特',
    hospitalCountry: '美国',
    therapyCategory: 'senolytics',
    therapyCategoryLabel: 'Senolytics 靶向清除',
    therapyProtocol: '达沙替尼联合槲皮素 (D+Q) 间歇靶向方案 + SASP监控',
    durationMonths: 6,
    chronologicalAge: 61,
    preBioAge: 65.2,
    postBioAge: 56.8,
    deltaYears: -8.4,
    epigeneticClock: 'DNAm GrimAge 3.0',
    dunedinPaceBefore: 1.18,
    dunedinPaceAfter: 0.79,
    keyBiomarkers: [
      { name: 'IL-6 (SASP促炎因子)', before: '4.8 pg/mL', after: '1.9 pg/mL', improvement: '-60.4%' },
      { name: '高敏C反应蛋白 (hs-CRP)', before: '2.4 mg/L', after: '0.7 mg/L', improvement: '-70.8%' },
      { name: '动脉脉搏波速度 (PWV)', before: '10.2 m/s', after: '8.3 m/s', improvement: '-18.6%' },
      { name: '最大摄氧量 (VO2 Max)', before: '32 mL/kg', after: '39 mL/kg', improvement: '+21.8%' },
    ],
    headline: '两轮Senolytics间歇清除后，慢性炎症指标骤降，生物学年龄回退8.4岁！',
    testimonial: '作为长期高压工作的管理者，60岁时明显感觉恢复力迟钝。在梅奥科戈德中心完成了两个疗程的Senolytics靶向清除，晨跑配速重返十年前，体检的炎性风暴因子全线转绿。最震撼的是GrimAge甲基化时钟证实细胞负荷减轻了整整8岁！',
    clinicalNotes: '患者基线存在明显的轻度系统性慢性微炎症(Inflammaging)。经两周期D+Q间歇清除后，循环衰老细胞外泌体标志物显著减少，微血管顺应性大幅回升。',
    verified: true,
    date: '2026年1月',
  },
  {
    id: 'story-2',
    name: 'Elena Rostova',
    gender: '女',
    age: 54,
    location: '英国 · 伦敦',
    occupation: '生物医药科研总监',
    avatarSeed: 'Elena',
    hospitalId: 'harvard-glenn',
    hospitalName: '哈佛大学保罗·格伦衰老中心',
    hospitalCity: '波士顿',
    hospitalCountry: '美国',
    therapyCategory: 'reprogramming',
    therapyCategoryLabel: '山中因子局部重编程',
    therapyProtocol: 'AAV-OSK 脉冲式组织特异性表观重编程干预',
    durationMonths: 9,
    chronologicalAge: 54,
    preBioAge: 58.1,
    postBioAge: 49.3,
    deltaYears: -8.8,
    epigeneticClock: 'Horvath Clock',
    dunedinPaceBefore: 1.12,
    dunedinPaceAfter: 0.76,
    keyBiomarkers: [
      { name: 'TET双加氧酶活性', before: '1.0x 基准', after: '1.42x', improvement: '+42.0%' },
      { name: '视网膜微循环灌注量', before: '68%', after: '89%', improvement: '+30.8%' },
      { name: '皮肤成纤维细胞胶原合成', before: '低水平', after: '高活性', improvement: '+55.0%' },
      { name: '全血DNA甲基化噪音率', before: '0.41', after: '0.27', improvement: '-34.1%' },
    ],
    headline: '视神经与中枢组织活力重置，Horvath表观时钟回拨至49岁！',
    testimonial: '哈佛团队的脉冲式OSK局部重编程方案代表了现代抗衰医学的最高峰。原本疲惫的双眼视敏度和微血管状态完全逆转，表观时钟在治疗9个月后显示退回到了49岁，皮肤弹性与精力达到了前所未有的年轻态。',
    clinicalNotes: '通过严格剂量控制的非整合型表达载体激活Oct4/Sox2/Klf4，重置了CpG岛高甲基化位点，成功解除了组织衰老引起的表观遗传阻遏。',
    verified: true,
    date: '2025年12月',
  },
  {
    id: 'story-3',
    name: 'David Ben-Ami',
    gender: '男',
    age: 67,
    location: '美国 · 迈阿密',
    occupation: '建筑设计合伙人',
    avatarSeed: 'David',
    hospitalId: 'sheba-medical',
    hospitalName: '以色列沙巴医学中心 (Sheba)',
    hospitalCity: '特拉维夫',
    hospitalCountry: '以色列',
    therapyCategory: 'hbot',
    therapyCategoryLabel: '高压氧反常再生',
    therapyProtocol: 'Shai Efrati 60次波动性高压氧舱协议 (2.0 ATA, 90min)',
    durationMonths: 4,
    chronologicalAge: 67,
    preBioAge: 69.4,
    postBioAge: 61.2,
    deltaYears: -8.2,
    epigeneticClock: 'PhenoAge',
    dunedinPaceBefore: 1.22,
    dunedinPaceAfter: 0.83,
    keyBiomarkers: [
      { name: 'B细胞与T细胞端粒长度', before: '5.8 kb', after: '7.0 kb', improvement: '+20.7%' },
      { name: '脑白质微结构(FA值)', before: '0.38', after: '0.45', improvement: '+18.4%' },
      { name: '深睡眠比例 (Stage 3 NREM)', before: '9.2%', after: '21.5%', improvement: '+133.7%' },
      { name: '衰老免疫细胞清除率', before: '基线', after: '-37%', improvement: '清除显著' },
    ],
    headline: '60次高压氧波动治疗，外周免疫细胞端粒延长20.7%，大脑认知时钟大幅逆转！',
    testimonial: '在以色列特拉维夫沙巴医学中心度过了为期4个月的专注疗程。特定的高压氧波动诱发了细胞内的缺氧反常反应，不仅睡眠障碍完全治愈，思维敏锐度大幅提升，端粒长度实测增长了五分之一！',
    clinicalNotes: '实施沙伊·埃夫拉蒂临床标准方案，高氧与间歇期常氧交替促使HIF-1α和SIRT1协同表达，诱发造血干细胞动员与端粒稳态延长。',
    verified: true,
    date: '2025年11月',
  },
  {
    id: 'story-4',
    name: '林雅娴 (Dr. Grace Lin)',
    gender: '女',
    age: 52,
    location: '新加坡',
    occupation: '私立专科医院院长',
    avatarSeed: 'Grace',
    hospitalId: 'peking-union',
    hospitalName: '北京协和医院与中科院衰老医学',
    hospitalCity: '北京',
    hospitalCountry: '中国',
    therapyCategory: 'stemcell',
    therapyCategoryLabel: '干细胞与外泌体',
    therapyProtocol: 'SIRT6增效高活性脐带间充质干细胞外泌体靶向递送',
    durationMonths: 6,
    chronologicalAge: 52,
    preBioAge: 55.6,
    postBioAge: 48.1,
    deltaYears: -7.5,
    epigeneticClock: 'SG-Clock',
    dunedinPaceBefore: 1.09,
    dunedinPaceAfter: 0.77,
    keyBiomarkers: [
      { name: 'SIRT6去乙酰化酶活度', before: '1.0x', after: '1.65x', improvement: '+65.0%' },
      { name: 'γ-H2AX DNA损伤断裂灶', before: '14.2 /核', after: '6.8 /核', improvement: '-52.1%' },
      { name: '心脏舒张早期充盈率 (E/A)', before: '0.88', after: '1.18', improvement: '+34.1%' },
      { name: '空腹胰岛素水平', before: '12.4 μIU/mL', after: '6.1 μIU/mL', improvement: '-50.8%' },
    ],
    headline: '协和SIRT6外泌体干预，更年期代谢与微血管全面重塑，表观年轻化7.5岁！',
    testimonial: '作为同行，我格外看重临床指标的真实与严谨。在协和接受SIRT6工程化外泌体回输后，困扰我的更年期早衰症状和关节僵硬彻底消失，左心室舒张功能恢复至年轻水准，SG-Clock测定逆转了7岁半。',
    clinicalNotes: 'SIRT6工程化外泌体穿透血脑屏障并高效富集于内皮细胞，促进DNA双链断裂修复，抑制NF-κB炎症通路过度激活。',
    verified: true,
    date: '2026年1月',
  },
  {
    id: 'story-5',
    name: 'Antoine de Montmirail',
    gender: '男',
    age: 63,
    location: '法国 · 巴黎',
    occupation: '国际艺术基金会理事长',
    avatarSeed: 'Antoine',
    hospitalId: 'clinique-la-prairie',
    hospitalName: '瑞士La Prairie诊所 (CLP)',
    hospitalCity: '蒙特勒',
    hospitalCountry: '瑞士',
    therapyCategory: 'senolytics',
    therapyCategoryLabel: '细胞活化与免疫重塑',
    therapyProtocol: 'CLP 细胞活化提取物(Cellular Revitalisation) + 自体免疫微环境优化',
    durationMonths: 12,
    chronologicalAge: 63,
    preBioAge: 67.0,
    postBioAge: 57.5,
    deltaYears: -9.5,
    epigeneticClock: 'DNAm GrimAge 3.0',
    dunedinPaceBefore: 1.25,
    dunedinPaceAfter: 0.78,
    keyBiomarkers: [
      { name: 'CD4/CD8幼稚T细胞比率', before: '0.92', after: '1.34', improvement: '+45.6%' },
      { name: '游离皮质醇昼夜节律振幅', before: '扁平化', after: '标准年轻型', improvement: '稳态恢复' },
      { name: '血清Klotho长寿蛋白浓度', before: '420 pg/mL', after: '710 pg/mL', improvement: '+69.0%' },
      { name: '体脂率与内脏脂肪面积', before: '26.8%', after: '19.4%', improvement: '-27.6%' },
    ],
    headline: '日内瓦湖畔的纯正传奇再生方案，全身体质与表观时钟年轻化近10岁！',
    testimonial: '一年前我经常感到深度脑力疲竭与肌肉松弛。在瑞士CLP经历了一周严谨而奢华的细胞活化治疗与半年跟踪方案，免疫系统幼稚T细胞比例显著增加，GrimAge时钟测定实际年轻化9.5岁，重现四十多岁时的生命蓬勃感。',
    clinicalNotes: '全方位多靶点干预：系统性下调慢性交感神经过度激活，重建免疫稳态与细胞自噬清除机制，表观遗传时钟表现出极佳的长期持续逆转。',
    verified: true,
    date: '2025年10月',
  },
  {
    id: 'story-6',
    name: '佐藤 健一 (Kenichi Sato)',
    gender: '男',
    age: 49,
    location: '日本 · 东京',
    occupation: '数字资产投资人',
    avatarSeed: 'Kenichi',
    hospitalId: 'university-of-tokyo',
    hospitalName: '东京大学医学部附属医院 & RIKEN',
    hospitalCity: '东京',
    hospitalCountry: '日本',
    therapyCategory: 'nmn',
    therapyCategoryLabel: '临床 NMN / NAD+ 代谢',
    therapyProtocol: '临床高纯度静脉NMN输注 + 自噬诱导多酚复合方案',
    durationMonths: 6,
    chronologicalAge: 49,
    preBioAge: 52.8,
    postBioAge: 46.2,
    deltaYears: -6.6,
    epigeneticClock: 'PhenoAge',
    dunedinPaceBefore: 1.08,
    dunedinPaceAfter: 0.81,
    keyBiomarkers: [
      { name: '全血NAD+池浓度', before: '18 μM', after: '49.5 μM', improvement: '+175.0%' },
      { name: '骨骼肌线粒体耗氧率 (OCR)', before: '基线', after: '+35%', improvement: '+35.0%' },
      { name: '空腹胰岛素抵抗 (HOMA-IR)', before: '2.8', after: '1.2', improvement: '-57.1%' },
      { name: '高密度脂蛋白 (HDL-C)', before: '42 mg/dL', after: '58 mg/dL', improvement: '+38.1%' },
    ],
    headline: '全血NAD+浓度飙升175%，东大医院线粒体增效方案成功逆转6.6岁！',
    testimonial: '原本长期熬夜导致轻度脂肪肝和精力衰退。在东大医院接受了规范的静脉NMN增效方案，不仅脑雾完全消散，体脂率下降4.5%，生物年龄由超标3岁转变为比同龄人年轻近3岁！',
    clinicalNotes: '高纯度NMN静脉输注迅速恢复细胞辅酶I (NAD+)储备，激活SIRT1/SIRT3通路，促进线粒体自噬与呼吸链复合体重新组装。',
    verified: true,
    date: '2025年9月',
  },
  {
    id: 'story-7',
    name: 'Marcus Thorne',
    gender: '男',
    age: 56,
    location: '美国 · 旧金山',
    occupation: '人工智能实验室架构师',
    avatarSeed: 'Marcus',
    hospitalId: 'buck-institute',
    hospitalName: '美国巴克衰老研究所 (Buck Institute)',
    hospitalCity: '诺瓦托 (加州)',
    hospitalCountry: '美国',
    therapyCategory: 'caakg',
    therapyCategoryLabel: 'CaAKG 与代谢调控',
    therapyProtocol: '持续释放型钙-α-酮戊二酸 (CaAKG) + 微剂量雷帕霉素脉冲循环',
    durationMonths: 8,
    chronologicalAge: 56,
    preBioAge: 59.3,
    postBioAge: 52.1,
    deltaYears: -7.2,
    epigeneticClock: 'DunedinPACE',
    dunedinPaceBefore: 1.15,
    dunedinPaceAfter: 0.80,
    keyBiomarkers: [
      { name: '血浆GDF-15 (衰老应激蛋白)', before: '890 pg/mL', after: '550 pg/mL', improvement: '-38.2%' },
      { name: '优势手握力', before: '41 kg', after: '47 kg', improvement: '+14.6%' },
      { name: '空腹甘油三酯 (TG)', before: '198 mg/dL', after: '112 mg/dL', improvement: '-43.4%' },
      { name: '毛发黑色素沉着指数', before: '中度灰白', after: '局部复黑', improvement: '显著改善' },
    ],
    headline: '巴克研究所CaAKG结合方案，DunedinPACE老化速率刹车30%，逆龄7.2岁！',
    testimonial: '作为严谨的工程师，我只看数据。巴克研究所的多组学追踪显示，DunedinPACE老化速率从1.15锐降到0.80，意味着我每过一年真实身体只老0.8岁，且头发灰白程度肉眼可见改善。',
    clinicalNotes: 'CaAKG作为α-KG的稳定载体参与TCA三羧酸循环并充当TET脱甲基酶辅助因子，结合mTOR轻度抑制，显著逆转了表观基因组全基因组低甲基化趋势。',
    verified: true,
    date: '2025年11月',
  },
  {
    id: 'story-8',
    name: 'Tan Wei Ling',
    gender: '女',
    age: 46,
    location: '新加坡',
    occupation: '金融机构合规合伙人',
    avatarSeed: 'WeiLing',
    hospitalId: 'nuhs-singapore',
    hospitalName: '新加坡国立大学健康系统 (NUHS)',
    hospitalCity: '新加坡',
    hospitalCountry: '新加坡',
    therapyCategory: 'caakg',
    therapyCategoryLabel: '亚太专属表观时钟多模态干预',
    therapyProtocol: 'SG-Clock精准靶向生活方式、表观修饰多酚与间歇性禁食方案',
    durationMonths: 8,
    chronologicalAge: 46,
    preBioAge: 48.7,
    postBioAge: 42.4,
    deltaYears: -6.3,
    epigeneticClock: 'SG-Clock',
    dunedinPaceBefore: 1.05,
    dunedinPaceAfter: 0.79,
    keyBiomarkers: [
      { name: '肝脏受控衰减参数 (CAP)', before: '295 dB/m', after: '218 dB/m', improvement: '-26.1%' },
      { name: '高敏C反应蛋白 (hs-CRP)', before: '1.8 mg/L', after: '0.5 mg/L', improvement: '-72.2%' },
      { name: '血管脉搏波传导速度', before: '8.8 m/s', after: '7.1 m/s', improvement: '-19.3%' },
      { name: '晨起心率变异性 (rMSSD)', before: '28 ms', after: '46 ms', improvement: '+64.3%' },
    ],
    headline: '专为亚洲体质校准的SG-Clock，靶向代谢表观干预逆龄6.3岁！',
    testimonial: '传统欧美时钟往往忽略了亚裔胰岛素与脂质代谢特异性。NUHS利用SG-Clock为我锁定了几个关键表观甲基化漂移位点，量身制定了8个月闭环疗程，脂肪肝完全消失，生物年龄回到42岁年轻态！',
    clinicalNotes: '基于9,500个亚裔特异性CpG位点构建干预追踪矩阵，消除了内脏脂肪对微血管内皮的慢性损害，实现了卓越的表观生理年轻化。',
    verified: true,
    date: '2026年2月',
  },
];
