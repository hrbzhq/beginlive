export interface ChronicleChapter {
  id: string;
  chapterNumber: string;
  dayTag: string;
  dayTagEn: string;
  location: string;
  locationEn: string;
  facilityDeck: string;
  title: string;
  titleEn: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  narrative: string[];
  narrativeEn: string[];
  medicalLog: {
    physician: string;
    protocol: string;
    observation: string;
  };
  telemetry: {
    bioAge: number;
    chronologicalAge: number;
    dunedinPace: number;
    il6: number;
    apob: number;
    vo2Max: number;
    nadLevel: number;
    telomereDeltaPct: number;
  };
  shortAudioUrl: string;
  shortAudioDurationSec: number;
  fullAudioUrl: string;
  fullAudioDurationSec: number;
}

export const STARSHIP_PATIENT_PROFILE = {
  name: 'Declan O\'Connor（德克兰·奥康纳）',
  nameEn: 'Declan O\'Connor',
  heritage: '第三代德克萨斯爱尔兰裔 · 丘陵牧场主 & 能源工程顾问',
  heritageEn: '3rd-Generation Texas-Irish Rancher & Energy Systems Consultant',
  origin: '美国德克萨斯州 · 弗雷德里克斯堡 (Fredericksburg, TX)',
  originEn: 'Fredericksburg, Texas Hill Country, USA',
  destination: '日本冲绳岛那霸 · 仙女座克莉丝星座飞船基地 (Chrysalis-VII Ark, Naha)',
  destinationEn: 'Andromeda Chrysalis-VII Starship Base · Naha, Okinawa, Japan',
  chronologicalAge: 64,
  baselineBioAge: 68.4,
  finalBioAge: 56.2,
  totalReversal: -12.2,
};

export const CHRONICLE_CHAPTERS: ChronicleChapter[] = [
  {
    id: 'ch-01',
    chapterNumber: '01',
    dayTag: 'Day -14 · 启程前基线',
    dayTagEn: 'DAY -14 · BASELINE DIAGNOSTICS',
    location: '美国德克萨斯州 · 弗雷德里克斯堡牧场',
    locationEn: 'Fredericksburg, Texas, USA',
    facilityDeck: '居家微针采样终端 · 跨洋预建档',
    title: '黎明门廊上的黑曜石登舰凭证',
    titleEn: 'Dawn in Texas: The Obsidian Starship Boarding Pass',
    subtitle: '德州烈日下的光老化肌质与多组学告警',
    image: '/src/assets/images/texas_irish_ranch_departure_1794906363219.jpg',
    imageAlt: '64岁的德克萨斯爱尔兰裔牧场主德克兰清晨站在门廊前手持前往冲绳那霸的星际医疗凭证',
    narrative: [
      '清晨六点十分，德克萨斯丘陵区的石灰岩门廊还带着夜露的微凉。64 岁的德克兰·奥康纳端着一杯黑咖啡，指腹摩挲着刚由跨洋特使送达的黑曜石薄片——那是一枚来自冲绳岛那霸本中心基地、直通“仙女座克莉丝星座飞船医院”的生物识别登舰凭证。',
      '作为第三代德克萨斯爱尔兰人，德克兰有着典型的凯尔特红发微雀斑基因底色，三十余年户外油田测绘与牧场日光暴晒，加上爱尔兰家族遗传的高载脂蛋白 B（ApoB）倾向，让他的双膝半月板微炎症逐年加重，夜间跨时区飞行后的恢复也越来越慢。两周前寄往那霸基地的居家微针血样回报了一个冷峻数字：虽然身份证年龄是 64 岁，但他的表观遗传生物年龄已达 68.4 岁，DunedinPACE 衰老流速高达 1.18x/年。',
      '“我可不想像老祖父那样在七十岁前就把马鞍挂进谷仓，”德克兰把老旧的六弦琴装入航空琴箱，发动了门口的绿色福特皮卡，“如果冲绳海湾停着一艘真的能改写细胞时钟的仙女座飞船，我倒要亲自去瞧瞧。”',
    ],
    narrativeEn: [
      'At 6:10 a.m. on his limestone porch in the Texas Hill Country, 64-year-old Declan O\'Connor held an obsidian biometric boarding pass dispatched from the Andromeda Chrysalis-VII Longevity Center docked in Naha, Okinawa.',
      'As a third-generation Texas-Irish rancher with fair Celtic skin and three decades of harsh Texas sun, plus elevated hereditary ApoB (118 mg/dL) and chronic knee inflammation, his baseline microneedle EPICv2 assay revealed a biological age of 68.4 years and a DunedinPACE aging rate of 1.18x per year.',
      'Refusing to hang up his saddle before seventy, Declan loaded his weathered six-string guitar into his green pickup truck and set off toward Dallas to cross the Pacific for Okinawa.',
    ],
    medicalLog: {
      physician: 'Dr. Chrono & 克莉丝星系先遣分诊官 (远程连线)',
      protocol: 'EPICv2 935K 甲基化基线 + 凯尔特光敏 SNP 风险筛查',
      observation: '检测到显著表观年龄超前 (+4.4 岁)，皮肤成纤维细胞紫外线累积损伤伴随膝关节滑膜 SASP 因子升高。已锁定那霸泊位微重力过渡舱。',
    },
    telemetry: {
      bioAge: 68.4,
      chronologicalAge: 64,
      dunedinPace: 1.18,
      il6: 4.8,
      apob: 118,
      vo2Max: 31,
      nadLevel: 21,
      telomereDeltaPct: 0,
    },
    shortAudioUrl: '/audio/starship/ch-01-short.mp3',
    shortAudioDurationSec: 16.9,
    fullAudioUrl: '/audio/starship/ch-01.mp3',
    fullAudioDurationSec: 57.73,
  },
  {
    id: 'ch-02',
    chapterNumber: '02',
    dayTag: 'Day 01 · 跨洋泊港',
    dayTagEn: 'DAY 01 · NAHA BAY ARRIVAL',
    location: '日本冲绳岛那霸 · 克莉丝号星港基地',
    locationEn: 'Naha Starport Base, Okinawa, Japan',
    facilityDeck: '琉球海堤栈桥 → 飞船外环减压迎宾廊',
    title: '冲绳那霸海湾上悬浮的珍珠巨舰',
    titleEn: 'Across the Pacific: The Pearl Starship Docked in Naha',
    subtitle: '跨越 11,400 公里的越洋航程与飞船无谐振接驳',
    image: '/src/assets/images/naha_chrys_starship_bay_1794906364741.jpg',
    imageAlt: '来自仙女座克莉丝星座的珍珠钛合金生物飞船优雅停靠在冲绳岛那霸的碧蓝海岸泊位',
    narrative: [
      '从达拉斯经东京转机飞抵那霸空港时，东海正值黄昏。接待车沿着古老的琉球石灰岩海堤缓缓驶入本中心那霸专属半岛基地——转过松林防波堤的一刻，连见过无数大型海上钻井平台的德克兰也屏住了呼吸。',
      '一座流线型珍珠钛合金生物飞船正静静悬停在翡翠色海湾水面之上。这艘来自仙女系克莉丝星座（Andromeda Chrysalis）的星际医疗方舟，外壳呈温润的贝母质感，与水面保持着精确的 1.8 米零谐振悬浮间隙，几道白色栈桥将冲绳那霸基地的地面检疫楼与飞船腹部的生物气闸无缝连接。',
      '踏入舰桥迎宾廊，扑面而来的不是金属冷气，而是带有冲绳海风微咸感与淡淡雪松芳香的富氧恒温空气。飞船底座的局部惯性阻尼微调场迅速抵消了德克兰跨十四小时航程后的下肢水肿与皮质醇紊乱，不到两小时，他的迷走神经心率变异性（HRV）便从 24 ms 回升至 41 ms。',
    ],
    narrativeEn: [
      'Arriving in Naha at twilight via Dallas and Tokyo, Declan drove along the Ryukyu limestone seawalls until an extraordinary silhouette emerged above the turquoise bay: the Andromeda Chrysalis-VII bio-vessel, hovering 1.8 meters above the water with zero harmonic vibration.',
      'Connected cleanly to the Naha coastal medical piers by white boarding bridges, the pearl-titanium starship houses a clinical sanctuary merging extraterrestrial biophysics with human geroscience.',
      'Inside the cedar-scented, oxygen-enriched welcome concourse, localized 0.85G inertial damping and circadian photon tuning erased his 14-hour jet-lag inflammation within two hours, lifting his HRV from 24 ms to 41 ms.',
    ],
    medicalLog: {
      physician: '那霸地勤医疗官 宫城健太郎 & 克莉丝接驳组',
      protocol: '局部重力 0.85G 舒缓调谐 + 跨时区褪黑素光子相位重同步',
      observation: '飞行引发的 D-二聚体轻微波动与时差交感亢进已平复，患者已适应克莉丝号内部气压与恒定生物磁场。',
    },
    telemetry: {
      bioAge: 68.1,
      chronologicalAge: 64,
      dunedinPace: 1.15,
      il6: 4.5,
      apob: 116,
      vo2Max: 32,
      nadLevel: 23,
      telomereDeltaPct: 0.4,
    },
    shortAudioUrl: '/audio/starship/ch-02-short.mp3',
    shortAudioDurationSec: 21.24,
    fullAudioUrl: '/audio/starship/ch-02.mp3',
    fullAudioDurationSec: 57.36,
  },
  {
    id: 'ch-03',
    chapterNumber: '03',
    dayTag: 'Day 02 · 量子因果解码',
    dayTagEn: 'DAY 02 · CAUSAL EPIGENETIC MAPPING',
    location: '克莉丝号飞船 · 第二甲板全息基因测绘舱',
    locationEn: 'Deck 02 · Chrysalis Genomics Bridge',
    facilityDeck: 'Deck 02 · 因果表观解耦与转录组备份塔',
    title: '剥离德州阳光刻下的“损伤噪声”',
    titleEn: 'Separating Sun Damage from Adaptive Strength',
    subtitle: 'DamAge 与 AdaptAge 因果解耦及原初细胞信息备份',
    image: '/src/assets/images/chrys_longevity_medbay_1794906365457.jpg',
    imageAlt: '仙女座克莉丝号飞船内部优雅宁静的生命科学医疗舱与表观遗传三维全息监测界面',
    narrative: [
      '第二天上午，德克兰穿上一身轻柔的织物感应服，步入克莉丝号第二甲板。弧形哑光岩板穹顶外，能俯瞰那霸港口清晨穿梭的渔船；房间中央，克莉丝星系主治医师“星澜”与人类表观医学团队通过全息环形投屏展开联合会诊。',
      '克莉丝号的光学相干扫描仪并未进行粗暴的切片取样，而是在三分钟内穿透全血与成纤维细胞，结合哈佛大学最新一代因果时钟算法，将德克兰体内的甲基化位点拆解为两条截然不同的轨迹：一条是“DamAge 损伤时钟”（显示他长期户外紫外线与油田微粒暴露积累了 +7.1 岁的损伤标记），另一条则是“AdaptAge 适应性时钟”（显示他常年骑马劳作带来的良性心肺代偿）。',
      '随后，团队利用舰载低温量子液氮系统，提取并备份了德克兰最原始、完整的多能细胞基因转录参考图谱。“我们要做的不是抹掉你作为德州牛仔六十四年的生命印记，”星澜医师微笑道，“而是只精准擦除损伤噪声，保留你身体所有适应性的坚韧记忆。”',
    ],
    narrativeEn: [
      'On Day 2 aboard Deck 02 overlooking Naha Harbor, Chrysalis Lead Physician Dr. Xinglan and the SystemsAge clinical team ran a non-invasive quantum coherence scan across Declan\'s blood and dermal fibroblasts.',
      'By decoupling DamAge from AdaptAge causal methylation clocks, the holographic bridge isolated +7.1 years of UV and oilfield oxidative noise while preserving every protective cardiovascular adaptation forged over decades of ranch work.',
      'Before initiating cellular intervention, the vessel archived a cryogenic quantum backup of his pristine transcriptome—ensuring rejuvenation would erase cellular damage without erasing who he was.',
    ],
    medicalLog: {
      physician: '主治星医 星澜 (Chrysalis Med) & 联合 MDT 专家组',
      protocol: '无创量子光谱 11 器官 SystemsAge 解耦 + 转录组黄金备份',
      observation: '明确肝脏 ApoB 合成通路与双膝软骨胶原甲基化阻滞位点，为第 3 日血浆净滤与靶向清除确立坐标精度。',
    },
    telemetry: {
      bioAge: 67.4,
      chronologicalAge: 64,
      dunedinPace: 1.09,
      il6: 4.1,
      apob: 108,
      vo2Max: 33,
      nadLevel: 26,
      telomereDeltaPct: 1.5,
    },
    shortAudioUrl: '/audio/starship/ch-03-short.mp3',
    shortAudioDurationSec: 16.27,
    fullAudioUrl: '/audio/starship/ch-03.mp3',
    fullAudioDurationSec: 49.08,
  },
  {
    id: 'ch-04',
    chapterNumber: '04',
    dayTag: 'Day 03–04 · 血浆净滤与清除',
    dayTagEn: 'DAY 03–04 · PLASMA & SENOLYTIC CLEARANCE',
    location: '克莉丝号飞船 · 第四甲板零重力净循舱',
    locationEn: 'Deck 04 · Zero-G Microfluidic Bay',
    facilityDeck: 'Deck 04 · 星舰级 TPE+IVIG 置换与 Senolytics 脉冲室',
    title: '告别老旧血液里的“僵尸信号”',
    titleEn: 'Flushing Zombie Senescent Signals in Zero-G',
    subtitle: '微重力悬浮下的血浆稀释与衰老细胞精准脉冲清理',
    image: '/src/assets/images/chrys_longevity_medbay_1794906365457.jpg',
    imageAlt: '克莉丝号医疗舱内进行细胞清洗与零重力微循治疗',
    narrative: [
      '第三天和第四天是最关键的“大扫除”阶段。德克兰浮卧在第四甲板的微重力水凝胶悬浮床内，双膝几乎感受不到任何自身体重的压迫。飞船整合了巴克衰老研究所（Buck Institute）最前沿的“治疗性血浆置换 + 免疫球蛋白回输（TPE+IVIG）”方案，并通过克莉丝星源微流控膜将血液中的衰老相关分泌表型（SASP）炎性碎片一一滤出。',
      '与此同时，微量靶向诱导剂与高纯度非瑟酮协同作用，沿着事先标注的衰老细胞膜糖蛋白坐标，精准诱导双膝滑膜及血管壁中滞留的“僵尸成纤维细胞”启动温和程序性凋亡，而不伤及任何健康干祖细胞。',
      '整个过程安静得只能听见琉球海浪拍打防波堤的模拟低频白噪音。第四天傍晚离开治疗舱时，德克兰下意识蹲下身系鞋带，忽然怔住了——过去五年每次弯膝都会发出的骨膜涩响与紧绷感，竟像被温水融化了一半。',
    ],
    narrativeEn: [
      'Suspended weightlessly in Deck 04\'s hydrogel cradle to take all load off his knees, Declan underwent starship-grade Microfluidic TPE + IVIG plasma dilution paired with Buck-Mayo targeted senolytic pulsing.',
      'Inflammatory SASP cytokines and senescent "zombie" fibroblasts trapped in his knee synovium and arterial walls were gently cleared via selective apoptosis, leaving healthy stem-progenitor niches untouched.',
      'By evening on Day 4, Declan crouched down to tie his boots and froze in amazement: IL-6 had plummeted from 4.8 to 2.1 pg/mL, and five years of chronic joint stiffness had melted away.',
    ],
    medicalLog: {
      physician: '血管与免疫再生团队 (巴克协作协议 · 克莉丝微流控平台)',
      protocol: 'Microfluidic TPE+IVIG 血浆稀释 + D+Q/非瑟酮间歇脉冲',
      observation: '血清炎性标志物 hs-CRP 与 IL-6 骤降 56%，内皮一氧化氮合酶 (eNOS) 活性提升，双膝静息痛感归零。',
    },
    telemetry: {
      bioAge: 64.2,
      chronologicalAge: 64,
      dunedinPace: 0.94,
      il6: 2.1,
      apob: 82,
      vo2Max: 36,
      nadLevel: 35,
      telomereDeltaPct: 5.8,
    },
    shortAudioUrl: '/audio/starship/ch-04-short.mp3',
    shortAudioDurationSec: 17.19,
    fullAudioUrl: '/audio/starship/ch-04.mp3',
    fullAudioDurationSec: 50.05,
  },
  {
    id: 'ch-05',
    chapterNumber: '05',
    dayTag: 'Day 05–07 · 生物摇篮重编程',
    dayTagEn: 'DAY 05–07 · OSK BIO-CRADLE REPROGRAMMING',
    location: '克莉丝号飞船 · 核心再生圣殿',
    locationEn: 'Deck 01 Core · Chrysalis Bio-Cradle Sanctum',
    facilityDeck: 'Deck 01 Core · OSK 表观重编程摇篮 & 2.0 ATA 氢氧舱',
    title: '蓝绿光茧里的染色质时光倒流',
    titleEn: 'Epigenetic Rewind Inside the Bioluminescent Cradle',
    subtitle: '可控 OSK 局部重编程与线粒体 ATP 生物能重启',
    image: '/src/assets/images/chrys_longevity_medbay_1794906365457.jpg',
    imageAlt: '位于克莉丝号飞船核心圣殿的蓝绿生物发光细胞重编程摇篮',
    narrative: [
      '第五至第七天，德克兰进入了整个克莉丝号最核心的再生圣殿——照片里那座散发着静谧青碧生物光晕的“染色质重编程摇篮”。玻璃穹顶柔和闭合后，摇篮内充盈着 2.0 ATA 医用纯氧与克莉丝星系微粒化海洋分子氢雾。',
      '在严格受控的短时脉冲诱导下，不含致癌风险因子 c-Myc 的 OSK（Oct4、Sox2、Klf4）部分重编程因子在成纤维细胞与视神经节细胞间轻柔唤醒了休眠的 TET 去甲基化酶；与此同时，特定波长的仙女座近红外光穿透肌肉深层，将衰弱的线粒体呼吸链复合体 I 与 IV 重新串联起饱满的 ATP 电流。',
      '“感觉像二十四岁那年在加尔维斯顿海湾游完一英里后晒着太阳打盹，”德克兰在第七天醒来时笑着对监测屏幕上的主治医师说，“连眼底看那霸港白色灯塔的边缘锐度都像刚擦过玻璃一样亮。”',
    ],
    narrativeEn: [
      'From Days 5 to 7, Declan rested inside the vessel\'s signature teal-lit chromatin cradle infused with 2.0 ATA hyperbaric oxygen and atomized marine molecular hydrogen.',
      'Controlled, c-Myc-free Tet-On OSK partial reprogramming pulses reactivated dormant TET demethylases and restored heterochromatin H3K9me3 architecture, while Andromeda near-infrared wavelengths recharged mitochondrial ATP synthesis.',
      'Intracellular NAD+ surged to 47 µmol/L, pushing his epigenetic age below 60 for the first time in nearly a decade—even sharpening the retinal clarity of Naha lighthouse out on the horizon.',
    ],
    medicalLog: {
      physician: '表观重编程首席主任 & 仙女座光子生物能部门',
      protocol: 'Tet-On 可控局域 OSK 短脉冲 + 2.0 ATA 氢氧反常波动舱',
      observation: '异染色质标志 H3K9me3 密度全面恢复，胞内 NAD+ 池跃升至 47 µmol/L，免疫 CD8+ T 细胞端粒启动显著延伸。',
    },
    telemetry: {
      bioAge: 59.8,
      chronologicalAge: 64,
      dunedinPace: 0.82,
      il6: 1.2,
      apob: 63,
      vo2Max: 41,
      nadLevel: 47,
      telomereDeltaPct: 14.2,
    },
    shortAudioUrl: '/audio/starship/ch-05-short.mp3',
    shortAudioDurationSec: 13.32,
    fullAudioUrl: '/audio/starship/ch-05.mp3',
    fullAudioDurationSec: 50.49,
  },
  {
    id: 'ch-06',
    chapterNumber: '06',
    dayTag: 'Day 08–90 · 冲绳复健与终审复测',
    dayTagEn: 'DAY 08–90 · OKINAWA REHAB & DAY-90 AUDIT',
    location: '那霸沿海复健廊道 → 90 天综合表观时钟复核',
    locationEn: 'Naha Coastal Trails → Day-90 Validation',
    facilityDeck: '冲绳基地海滨功能实验室 & 3 个月跨洋遥测核验',
    title: '56.2 岁：九十天后的全维度生物钟跃迁',
    titleEn: '56.2 Years: The 90-Day Multi-Organ Clock Breakthrough',
    subtitle: '内源 α-Klotho 激增、端粒延长 +19.4% 与生理流速重定格',
    image: '/src/assets/images/naha_chrys_starship_bay_1794906364741.jpg',
    imageAlt: '在冲绳那霸海岸松风下停泊的克莉丝号飞船完成出舱复测',
    narrative: [
      '治疗的最后三天，德克兰走出飞船栈桥，在冲绳那霸基地的海滨红树林步道与功能力实验室完成了连续三日的渐进抗阻与 Zone 2 有氧重塑。冲绳低盐富海藻饮食搭配晨间特定波长的海天日光浴，激发了内源性抗衰蛋白 α-Klotho 与心肌线粒体的自然分泌。',
      '离舰回国满九十天后，德克兰在德州采血并加密回传至克莉丝号那霸母舰数据库，最终的多平台交叉复测结果令双方团队一致鼓掌：',
      '按照 GrimAge 3.0 与 DamAge 复合时钟，他的表观生物年龄从来时的 68.4 岁净逆转至 **56.2 岁（净逆转 -12.2 岁，比身份证年龄还年轻近八岁）**；DunedinPACE 衰老流速从每自然年老去 1.18 岁降至极具护航感的 0.74x/年；致动脉粥样硬化核心指标 ApoB 稳定在极低风险的 54 mg/dL，白细胞端粒长度平均延展了 +19.4%。',
    ],
    narrativeEn: [
      'During his final three days at the Naha peninsula base, Zone 2 endurance walks beneath coastal Okinawa pines and mineral-rich island cuisine stimulated endogenous alpha-Klotho and cardiac mitochondrial biogenesis.',
      'Ninety days post-disembarkation, cross-platform GrimAge 3.0 and SystemsAge lab audits confirmed a landmark transformation across every organ clock.',
      'Declan\'s biological age dropped from 68.4 to 56.2 years—a net reversal of 12.2 years—while DunedinPACE slowed to 0.74x/year, ApoB stabilized at 54 mg/dL, and leukocyte telomeres lengthened by +19.4%.',
    ],
    medicalLog: {
      physician: '克莉丝号联合循证终点审计委员会 (Naha Hub)',
      protocol: '90 天 GrimAge 3.0 / SystemsAge / Q-FISH 端粒联合终点验证',
      observation: '全部 11 大器官系统时钟均回落至 53–58 岁健康阈值区间，建议每季度维持微量 CaAKG 与 Zone 2 体能处方。',
    },
    telemetry: {
      bioAge: 56.2,
      chronologicalAge: 64,
      dunedinPace: 0.74,
      il6: 0.7,
      apob: 54,
      vo2Max: 46,
      nadLevel: 52,
      telomereDeltaPct: 19.4,
    },
    shortAudioUrl: '/audio/starship/ch-06-short.mp3',
    shortAudioDurationSec: 16.43,
    fullAudioUrl: '/audio/starship/ch-06.mp3',
    fullAudioDurationSec: 51.15,
  },
  {
    id: 'ch-07',
    chapterNumber: '07',
    dayTag: 'Day 90+ · 凯尔特民谣与新征程',
    dayTagEn: 'DAY 90+ · BACK UNDER TEXAS STARS',
    location: '美国德克萨斯州 · 弗雷德里克斯堡丘陵',
    locationEn: 'Fredericksburg Ranch, Texas, USA',
    facilityDeck: '牧场远程星医终端 · 持续 10 年表观护航协议',
    title: '重返德州星空，在谷仓前弹响凯尔特民谣',
    titleEn: 'Irish Ballads Beneath the Texas Sky: A Second Prime',
    subtitle: '星地双向长寿闭环，六十四岁的第二个黄金中年',
    image: '/src/assets/images/texas_irish_ranch_departure_1794906363219.jpg',
    imageAlt: '重返德克萨斯丘陵牧场的德克兰迎来充满活力的新生早晨',
    narrative: [
      '十月的德州高地秋高气爽。清晨五点半，德克兰没有再去摸床头的止痛膏药，而是直接套上马靴翻身跨上栗色夸特马，一口气巡视完北坡二十英亩围栏。迎着扑面而来的松橡山风，他的静息心率稳稳落在每分钟 51 次，最大摄氧量甚至超过了三十年前刚从奥斯汀工程系毕业那会儿。',
      '傍晚时分，门廊木桌上的微型量子腕表轻轻闪烁——那是停泊在太平洋彼岸冲绳岛那霸港的克莉丝号母舰发来的季度表观微调确认：过去三个月，他的衰老速度依然锁定在 0.73x/年。',
      '德克兰打开琴箱，拨动那把陪了他半辈子的六弦琴，一首轻快的爱尔兰老歌《The Star of the County Down》在德州橡树林下流淌开来。对于一位 64 岁的德克萨斯爱尔兰人来说，跨越半个地球赴冲绳那霸登上那座仙女座克莉丝飞船，不是逃离岁月的奇幻梦，而是科学赋予生命真正意义上的第二次春天。',
    ],
    narrativeEn: [
      'On a crisp October dawn back in Texas Hill Country, Declan rode his chestnut Quarter Horse across twenty acres of north pasture without a single joint ache, holding a resting heart rate of 51 bpm and VO2 Max of 47 mL/kg/min.',
      'By dusk, his quantum telemetry band synced effortlessly with the Andromeda Chrysalis-VII mothership still moored in Naha Harbor across the Pacific, locking his pace of aging at 0.73x per year.',
      'Opening his guitar case under the live oaks, Declan played "The Star of the County Down"—living proof that crossing oceans to step aboard a starship in Okinawa had gifted a 64-year-old Texas-Irishman his second prime.',
    ],
    medicalLog: {
      physician: 'Dr. Chrono 远程随访端 ↔ 冲绳那霸克莉丝号基地',
      protocol: '季度表观遥测随访 + 节律光疗与地中海/冲绳融合抗炎膳食',
      observation: '全周期健康跨度预期延长 >14 年，患者已加入本中心“跨洋长寿实证大使”长期观察队列。',
    },
    telemetry: {
      bioAge: 56.0,
      chronologicalAge: 64,
      dunedinPace: 0.73,
      il6: 0.6,
      apob: 53,
      vo2Max: 47,
      nadLevel: 53,
      telomereDeltaPct: 19.6,
    },
    shortAudioUrl: '/audio/starship/ch-07-short.mp3',
    shortAudioDurationSec: 19.33,
    fullAudioUrl: '/audio/starship/ch-07.mp3',
    fullAudioDurationSec: 51.28,
  },
];
