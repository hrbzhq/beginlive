export interface PatientReview {
  id: string;
  author: string;
  country: string;
  age: number;
  treatmentTaken: string;
  bioAgeDelta: number; // e.g. -3.8
  rating: number; // 1-5
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  category: 'senolytics' | 'epigenetics' | 'stemcell' | 'hbot' | 'mitochondria';
}

export interface DepartmentInfo {
  name: string;
  nameEn: string;
  leadScientist: string;
  leadTitle: string;
  focusAreas: string[];
  equipment: string[];
}

export interface ClinicalMetrics {
  bioAgeDeltaAvg: number; // e.g. -4.1
  patientSatisfaction: number; // e.g. 98.6
  clinicalTrialPhase: string;
  activeStudies: number;
  natureCellPapers: number;
  safetyScore: number;
}

export interface Hospital {
  id: string;
  name: string;
  nameEn: string;
  city: string;
  country: string;
  countryCode: string;
  region: 'North America' | 'Europe' | 'Asia' | 'Middle East' | 'Oceania';
  regionLabel: string;
  badge: string;
  rating: number;
  reviewsCount: number;
  coordinates: {
    lat: number;
    lng: number;
    // Normalized SVG canvas percentages for our custom cartoon world map (0-100)
    mapX: number;
    mapY: number;
  };
  image: string;
  campusImage: string;
  department: DepartmentInfo;
  advantages: string[];
  technologies: {
    name: string;
    description: string;
    tag: string;
  }[];
  epigeneticMechanism: {
    target: string;
    description: string;
    clinicalEffect: string;
  };
  metrics: ClinicalMetrics;
  appointmentLeadTime: string;
  languages: string[];
  pricingTier: string;
  reviews: PatientReview[];
}

export const HOSPITALS_DATA: Hospital[] = [
  {
    id: 'mayo-clinic',
    name: '梅奥医学中心·Kogod衰老研究中心',
    nameEn: 'Mayo Clinic - Robert and Arlene Kogod Center on Aging',
    city: '罗切斯特 (Rochester)',
    country: '美国',
    countryCode: 'US',
    region: 'North America',
    regionLabel: '北美洲',
    badge: 'Senolytics衰老清除发源地',
    rating: 4.96,
    reviewsCount: 184,
    coordinates: {
      lat: 44.0225,
      lng: -92.4668,
      mapX: 24,
      mapY: 34,
    },
    image: '/src/assets/images/cartoon_hospital_mayo_real_1793058904362.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '细胞衰老与代谢再生医学科',
      nameEn: 'Division of Cellular Senescence & Metabolic Rejuvenation',
      leadScientist: 'James L. Kirkland 博士',
      leadTitle: '老年医学讲席教授·衰老生物学权威',
      focusAreas: ['Senolytics僵尸细胞清除', 'SASP促炎因子阻滞', 'GLP-1/SGLT2i代谢长寿协同', '体能衰弱症逆转'],
      equipment: ['高通量单细胞质谱流式系统', '全自动Senescence-SA-β-gal成像仪', '微流控外泌体纯化塔'],
    },
    advantages: [
      '全球Senolytics（衰老细胞裂解疗法）科学概念与临床转化先驱',
      '首创达沙替尼+槲皮素（D+Q）间歇靶向给药方案，推进第二代衰老清除联合代谢保护（GLP-1/SGLT2i）评估',
      '建立覆盖15,000+例的老年多组学表观衰老生物标志物生物样本库',
      '全球顶尖多学科联合会诊（MDT）及全方位个性化生物年龄跟踪',
    ],
    technologies: [
      {
        name: '靶向Senolytics脉冲清除疗法',
        description: '精准诱导不分裂且持续释放有害促炎物质的衰老“僵尸细胞”选择性凋亡，净化机体组织微环境。',
        tag: '核心专利',
      },
      {
        name: 'SystemsAge 11系统 & GrimAge 3.0复合监测',
        description: '在干预前后进行单血样多器官甲基化测序与 ApoB/hs-CRP 监测，高精度量化器官生物学回春度。',
        tag: '精准评估',
      },
      {
        name: 'SASP炎症风暴中和与代谢重塑',
        description: '系统阻断IL-6、IL-8等促衰老旁分泌分泌物，结合AMPK通路激活降低血管硬化风险。',
        tag: '临床转化',
      },
    ],
    epigeneticMechanism: {
      target: 'CpG岛启动子去甲基化与SASP炎性位点封闭',
      description: '衰老细胞积累会导致周围组织全基因组低甲基化异常。通过靶向清除，重新恢复核内组蛋白修饰稳定，促使表观遗传熵显著下降。',
      clinicalEffect: '平均生物学年龄逆转3.8岁，握力与有氧耐力提升24%，系统性炎症指标下降41%。',
    },
    metrics: {
      bioAgeDeltaAvg: -3.8,
      patientSatisfaction: 99.2,
      clinicalTrialPhase: 'FDA Phase II',
      activeStudies: 18,
      natureCellPapers: 42,
      safetyScore: 99.7,
    },
    appointmentLeadTime: '2-3 周 (提供国际加急通道)',
    languages: ['英语', '中文 (配备全职同声医学翻译)', '西班牙语'],
    pricingTier: '高端前沿 (€€€€)',
    reviews: [
      {
        id: 'rev-m1',
        author: 'David H. (加州科技企业家)',
        country: '美国',
        age: 56,
        treatmentTaken: 'D+Q Senolytics脉冲疗程 + GrimAge表观追踪',
        bioAgeDelta: -4.2,
        rating: 5,
        date: '2026-08-14',
        title: '生物年龄直接逆转了4岁，精力重回40岁状态！',
        comment: '在梅奥接受了为期3个月的间歇Senolytics脉冲清除方案，配合严格的表观多组学血液随访。做完二次DNA甲基化测序，我的GrimAge时钟从55.8岁下降到了51.6岁，长期慢性肩颈微炎症完全消失。',
        verified: true,
        category: 'senolytics',
      },
      {
        id: 'rev-m2',
        author: '林女士 (新加坡资深投资人)',
        country: '新加坡',
        age: 52,
        treatmentTaken: '全身衰老细胞负荷筛查 + 代谢表观再平衡',
        bioAgeDelta: -3.5,
        rating: 5,
        date: '2026-06-22',
        title: '国际患者接待流程极度专业，翻译无缝衔接',
        comment: '从办理医疗签证邀请函到明尼苏达接机，全套流程堪称典范。医生详细解析了我的外周血单细胞衰老标记物，定制的个体化间歇干预方案非常温和无任何副反应。',
        verified: true,
        category: 'epigenetics',
      },
    ],
  },
  {
    id: 'harvard-glenn',
    name: '哈佛大学保罗·格伦衰老生物学中心',
    nameEn: 'Harvard Medical School - Paul F. Glenn Center for Biology of Aging',
    city: '波士顿 (Boston)',
    country: '美国',
    countryCode: 'US',
    region: 'North America',
    regionLabel: '北美洲',
    badge: '山中因子重编程与Sirtuin医学殿堂',
    rating: 4.98,
    reviewsCount: 242,
    coordinates: {
      lat: 42.3355,
      lng: -71.1037,
      mapX: 29,
      mapY: 33,
    },
    image: '/src/assets/images/cartoon_hospital_harvard_1793006667316.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '表观遗传重编程与去乙酰化酶临床研究部',
      nameEn: 'Department of Epigenetic Reprogramming & Sirtuin Clinical Biology',
      leadScientist: 'David A. Sinclair 博士',
      leadTitle: '终身讲席教授·《可不可以不变老》作者',
      focusAreas: ['山中因子(OSK)部分细胞重编程 (ER-100转化)', 'DamAge vs AdaptAge因果甲基化时钟', 'NAD+/NMN生物合成通路', 'SIRT1-SIRT6长寿蛋白激活'],
      equipment: ['高通量纳米孔长读长表观测序仪', '超高分辨率活细胞共聚焦荧光成像', '质谱多肽去乙酰化分析仪'],
    },
    advantages: [
      '证实衰老是“表观遗传信息的丢失”并领衔将可控 OSK（ER-100 NCT07290244）推向人体眼科 I 期临床试验',
      'Gladyshev 实验室首创 DamAge / AdaptAge 因果甲基化时钟，精准区分致病性老化与适应性代偿修饰',
      '深耕Sirtuins去乙酰化酶家族，拥有世界最权威的NAD+代谢组临床前与早期临床数据',
      '与麻省总医院（MGH）紧密联动，具备顶尖的临床试验伦理与安全监控体系',
    ],
    technologies: [
      {
        name: '部分多能因子OSK可控重编程脉冲 (Tet-On)',
        description: '省略致癌基因c-Myc，采用可诱导开关在不抹除细胞身份的前提下，选择性擦除 DamAge 有害甲基化噪音。',
        tag: '人体I期临床',
      },
      {
        name: '微囊包裹高生物利用度NAD+前体',
        description: '通过脂质体靶向递送，穿透血脑屏障，将胞内NAD+水平恢复到青年时期的85%以上。',
        tag: '生化修复',
      },
      {
        name: '双链DNA断裂（DSB）表观熵保全术',
        description: '增强PARP1与SIRT6在DNA损伤位点的招募速度，防止衰老造成的表观信息漂移。',
        tag: '基因组保真',
      },
    ],
    epigeneticMechanism: {
      target: '全基因组CpG甲基化重设与组蛋白H4K16去乙酰化',
      description: '通过诱导表达OSK因子，重构染色质三维折叠结构，擦除随岁月累积的错误甲基化标记，重新点亮被错误关闭的长寿保护基因。',
      clinicalEffect: '动物与早期试验展现细胞生物年龄重置幅度达45%-60%，视神经再生与微血管密度显著恢复。',
    },
    metrics: {
      bioAgeDeltaAvg: -4.5,
      patientSatisfaction: 99.5,
      clinicalTrialPhase: 'Phase I/II Trials',
      activeStudies: 26,
      natureCellPapers: 89,
      safetyScore: 99.1,
    },
    appointmentLeadTime: '3-4 周 (临床科研门诊特批)',
    languages: ['英语', '中文', '法语'],
    pricingTier: '科研前沿特批 (€€€€)',
    reviews: [
      {
        id: 'rev-h1',
        author: 'Sarah V. (生物科技高管)',
        country: '英国',
        age: 49,
        treatmentTaken: 'Sirtuin信号多重激活方案 + 表观组学连续采样',
        bioAgeDelta: -4.8,
        rating: 5,
        date: '2026-09-02',
        title: '哈佛团队的学术严谨度彻底刷新了我的认知',
        comment: '参与了波士顿中心的多组学衰老临床随访，他们不仅仅看表面的指标，而是对全血PBMC进行全表观甲基化深度测序。干预半年后，多处衰老位点出现年轻化逆转，线粒体ATP生成率提升了38%。',
        verified: true,
        category: 'epigenetics',
      },
    ],
  },
  {
    id: 'buck-institute',
    name: '巴克衰老研究所·长寿转化医学中心',
    nameEn: 'Buck Institute for Research on Aging - Translation Center',
    city: '诺瓦托·旧金山湾区 (Novato)',
    country: '美国',
    countryCode: 'US',
    region: 'North America',
    regionLabel: '北美洲',
    badge: '首个独立衰老生物学国立级智库',
    rating: 4.92,
    reviewsCount: 165,
    coordinates: {
      lat: 38.1074,
      lng: -122.5697,
      mapX: 18,
      mapY: 36,
    },
    image: '/src/assets/images/cartoon_hospital_buck_pei_1793058905864.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '基因组完整性与老年慢病预防中心',
      nameEn: 'Center for Genomic Integrity & Preventive Geroscience',
      leadScientist: 'Eric Verdin 博士',
      leadTitle: '院长兼首席执行官·世界衰老生物学会主席',
      focusAreas: ['治疗性血浆置换(TPE+IVIG)衰老稀释', 'mTOR信号通路与雷帕霉素微剂量调控', 'α-酮戊二酸(CaAKG)表观逆转', 'OMICmAge多组学免疫衰老逆转'],
      equipment: ['血浆置换与循环外泌体纯化系统', '气相色谱质谱代谢组学平台', '30+表观时钟多组学预测服务器'],
    },
    advantages: [
      '全球首家专注于延缓衰老进程并预防老年退行性疾病的独立国立级研究机构',
      '发布里程碑式人体临床试验证实：定期治疗性血浆置换(TPE联合IVIG)可通过清除SASP与cfDNA平均逆转表观年龄2.6岁',
      '主导Rejuvant等人类临床长寿试验，证实CaAKG作为TET辅因子可降低DNA甲基化年龄',
      '坐落于硅谷创新核心带，连接全球顶尖抗衰老生物科技公司临床管线',
    ],
    technologies: [
      {
        name: '治疗性血浆置换 (TPE + IVIG) 稀释协议',
        description: '物理置换清除血浆中积累的SASP促炎因子与游离DNA，多时钟测定实现1.3~2.6岁表观回拨。',
        tag: '2026临床突破',
      },
      {
        name: '钙化α-酮戊二酸(CaAKG)与mTORC1协同调控',
        description: '作为TET酶辅因子促进主动去甲基化，并温和抑制过度亢进的mTORC1信号，激发深度细胞自噬。',
        tag: '代谢靶向',
      },
    ],
    epigeneticMechanism: {
      target: 'TET双加氧酶激活与DNA 5-羟甲基胞嘧啶(5hmC)富集',
      description: '激活TET酶使异常固化的甲基化位点被氧化重编程，解除机体重要代谢抑制基因的封锁。',
      clinicalEffect: '临床试验显示服用7个月后平均DNA甲基化年龄降低3.2岁，炎症因子显著下降。',
    },
    metrics: {
      bioAgeDeltaAvg: -3.2,
      patientSatisfaction: 98.8,
      clinicalTrialPhase: 'Clinical Studies',
      activeStudies: 14,
      natureCellPapers: 56,
      safetyScore: 99.8,
    },
    appointmentLeadTime: '2 周',
    languages: ['英语', '中文', '日语'],
    pricingTier: '中高档性价比 (€€€)',
    reviews: [
      {
        id: 'rev-b1',
        author: 'Michael T. (硅谷软件架构师)',
        country: '美国',
        age: 46,
        treatmentTaken: 'CaAKG方案 + mTOR动态自噬优化',
        bioAgeDelta: -3.1,
        rating: 5,
        date: '2026-07-19',
        title: '基于硬核科研数据的科学长寿方案',
        comment: '作为一个工程师，我只相信客观数据。巴克研究所的生物标志物矩阵非常详尽，不仅测了TruAge，还监测了外周免疫细胞分型。我的实际表观年龄降低了3岁，深睡比例从12%提高到了24%。',
        verified: true,
        category: 'mitochondria',
      },
    ],
  },
  {
    id: 'clinique-la-prairie',
    name: '瑞士蒙特勒 La Prairie 细胞活化医疗中心',
    nameEn: 'Clinique La Prairie & CHUV Regenerative Medicine Center',
    city: '蒙特勒·日内瓦湖畔 (Montreux)',
    country: '瑞士',
    countryCode: 'CH',
    region: 'Europe',
    regionLabel: '欧洲',
    badge: '近百年欧洲皇室细胞抗衰圣地',
    rating: 4.97,
    reviewsCount: 310,
    coordinates: {
      lat: 46.4312,
      lng: 6.9107,
      mapX: 49,
      mapY: 32,
    },
    image: '/src/assets/images/cartoon_hospital_la_prairie_1793006668050.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '细胞活化与表观免疫抗衰诊疗部',
      nameEn: 'Cellular Revitalisation & Epigenetic Immunity Department',
      leadScientist: 'Adrian Heini 博士',
      leadTitle: '医学总监·瑞士抗衰老与预防医学联合会副主席',
      focusAreas: ['CLP活性细胞萃取提取物疗法', '尿石素A (Urolithin A) 线粒体免疫自噬', '自体干细胞外泌体靶向输注', '神经内分泌年轻态平衡'],
      equipment: ['瑞士GMP标准生物活性细胞制备舱', '全身冷疗与超低温光生物调节舱', '超精密生物阻抗与心血管年龄分析仪'],
    },
    advantages: [
      '拥有创立于1931年的纯正瑞士细胞活化传承，服务全球政要与家族领袖近百年',
      '独家CLP Cellular Extract专利活性细胞精粹，并联合洛桑联邦理工(EPFL)开展尿石素A线粒体自噬与幼稚CD8+ T细胞复兴研究',
      '与沃州大学医院（CHUV）建立联合衰老组学实验室，追踪11大系统健康跨度',
      '湖畔奢华疗养院区，配备私人管家、定制米其林级抗衰营养学与24小时专职医护',
    ],
    technologies: [
      {
        name: 'CLP再生细胞萃取复合物 + 尿石素A自噬协同',
        description: '提取高活性幼态生物分子结合线粒体自噬激活剂，清理受损线粒体并扩增年轻幼稚T细胞。',
        tag: '瑞士国宝级',
      },
      {
        name: '自体表观免疫调谐程序',
        description: '通过体外富集未衰老的调节性T细胞（Treg），平衡自身免疫风暴，逆转Immuno-Age。',
        tag: '免疫再生',
      },
    ],
    epigeneticMechanism: {
      target: '免疫细胞表观遗传时钟(Immuno-Clock)与外周微循环重塑',
      description: '通过高浓度活性肽与生物多酚靶向作用于淋巴细胞及血管内皮细胞，恢复端粒酶活性并修复受损微血管床。',
      clinicalEffect: '平均生物学年龄回弹5.1岁，睡眠结构明显年轻化，皮肤真皮胶原厚度增加27%。',
    },
    metrics: {
      bioAgeDeltaAvg: -5.1,
      patientSatisfaction: 99.8,
      clinicalTrialPhase: 'Longitudinal Clinic',
      activeStudies: 12,
      natureCellPapers: 28,
      safetyScore: 99.9,
    },
    appointmentLeadTime: '4-6 周 (需提前排期)',
    languages: ['法语', '英语', '中文 (全套尊享中文服务)', '德语', '阿拉伯语'],
    pricingTier: '顶级奢华尊享 (€€€€€)',
    reviews: [
      {
        id: 'rev-lp1',
        author: '张先生 (亚太家族办公室创始人)',
        country: '中国香港',
        age: 62,
        treatmentTaken: '7天6晚全套细胞活化深度疗程(Revitalisation Premium)',
        bioAgeDelta: -5.4,
        rating: 5,
        date: '2026-08-28',
        title: '无可挑剔的体验，身心状态仿佛倒退了十岁',
        comment: '每年都会安排一次蒙特勒之行。在做完CLP细胞活化与表观干预后，疲惫感一扫而空，体能测试中的最大摄氧量和心率变异性（HRV）达到了近15年来的最高峰，日内瓦湖畔的康复环境令人心旷神怡。',
        verified: true,
        category: 'stemcell',
      },
    ],
  },
  {
    id: 'charite-berlin',
    name: '柏林夏里特医学院·线粒体与表观长寿中心',
    nameEn: 'Charité - Universitätsmedizin Berlin Longevity Center',
    city: '柏林 (Berlin)',
    country: '德国',
    countryCode: 'DE',
    region: 'Europe',
    regionLabel: '欧洲',
    badge: '欧洲顶尖公立医学学术航母',
    rating: 4.89,
    reviewsCount: 140,
    coordinates: {
      lat: 52.5256,
      lng: 13.3777,
      mapX: 52,
      mapY: 28,
    },
    image: '/src/assets/images/cartoon_hospital_charite_berlin_1793058906232.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '线粒体医学与表观基因组多维诊疗科',
      nameEn: 'Department of Mitochondrial Medicine & Epigenomics',
      leadScientist: 'Klaus-Peter Lesch 教授',
      leadTitle: '欧洲表观遗传医学委员会资深理事',
      focusAreas: ['线粒体超高分辨呼吸链测定', '微血管内皮表观时钟逆转', '高压氧辅助端粒延伸', '多组学机器学习诊断'],
      equipment: ['Oxygraph-2k线粒体高分辨率呼吸测量仪', 'Illumina NovaSeq X Plus表观测序仪', '医用多舱位2.0 ATA高压氧舱群'],
    },
    advantages: [
      '拥有超过300年悠久历史，德国乃至欧洲规模最大的大学综合附属医院',
      '在血管内皮衰老、线粒体异质性（Heteroplasmy）与DNA甲基化协同作用机制上拥有多项专利',
      '严格遵循德国严格的医学伦理与循证标准，收费公开透明，学术信誉极高',
      '与马克斯·普朗克衰老生物学研究所（MPI）共享前沿分子医学实验室',
    ],
    technologies: [
      {
        name: '线粒体呼吸链靶向复兴方案',
        description: '激活线粒体未折叠蛋白反应（UPRmt）与线粒体自噬，清除低活性功能障碍线粒体。',
        tag: '德系严谨',
      },
      {
        name: '高压氧联合表观修饰疗程',
        description: '在特定氧分压波动下刺激低氧诱导因子（HIF-1α），激活内源性长寿通路。',
        tag: '物理调控',
      },
    ],
    epigeneticMechanism: {
      target: '线粒体DNA(mtDNA)拷贝数恢复与染色质重塑',
      description: '促进核内编码线粒体关键酶的启动子去甲基化，恢复细胞有氧能量代谢主导地位。',
      clinicalEffect: '随访患者平均有氧耐力提高31%，表观遗传衰老时钟回退3.4年。',
    },
    metrics: {
      bioAgeDeltaAvg: -3.4,
      patientSatisfaction: 98.4,
      clinicalTrialPhase: 'EU Horizon Trial',
      activeStudies: 16,
      natureCellPapers: 48,
      safetyScore: 99.6,
    },
    appointmentLeadTime: '3 周',
    languages: ['德语', '英语', '中文'],
    pricingTier: '公立透明高性价比 (€€€)',
    reviews: [
      {
        id: 'rev-c1',
        author: 'Helmut K. (法兰克福金融高管)',
        country: '德国',
        age: 58,
        treatmentTaken: '线粒体靶向复兴疗程 + 30次高压氧介入',
        bioAgeDelta: -3.6,
        rating: 5,
        date: '2026-05-18',
        title: '德国医生的严谨态度让人非常安心',
        comment: '夏里特医院为我出具了长达80页的线粒体生物能与表观多组学评估报告，每一项干预均有明确的临床文献支持。干预后运动平板测试的乳酸清除速率明显提升。',
        verified: true,
        category: 'hbot',
      },
    ],
  },
  {
    id: 'tokyo-u-hospital',
    name: '东京大学医学部附属医院·长寿再生医学中心',
    nameEn: 'The University of Tokyo Hospital & RIKEN Longevity Medicine',
    city: '东京·文京区 (Tokyo)',
    country: '日本',
    countryCode: 'JP',
    region: 'Asia',
    regionLabel: '亚洲',
    badge: 'iPS细胞与自噬长寿医学世界巅峰',
    rating: 4.94,
    reviewsCount: 198,
    coordinates: {
      lat: 35.7126,
      lng: 139.762,
      mapX: 84,
      mapY: 37,
    },
    image: '/src/assets/images/cartoon_hospital_tokyo_u_1793006669840.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '细胞自噬与抗老化基因临床转化部',
      nameEn: 'Department of Autophagy & Anti-Aging Gene Therapeutics',
      leadScientist: '山本次郎 教授 (Jiro Yamamoto)',
      leadTitle: '日本再生医疗学会理事·理化学研究所(RIKEN)特聘研究员',
      focusAreas: ['高纯度医用NMN静脉输注', '大隅良典自噬通路诱导剂', '自体间充质干细胞(MSC)精准抗衰', '日本超百岁老人长寿基因组分析'],
      equipment: ['日本制药级无菌细胞培养工厂(CPC)', '超高压纳米均质化透皮导入仪', '荧光多参数自噬流监测仪'],
    },
    advantages: [
      '背靠山中伸弥iPS诺奖团队与大隅良典细胞自噬诺奖学术殿堂，科研积淀无与伦比',
      '日本厚生劳动省首批核准的再生医疗法（RMRA）一类与二类治疗特许医院',
      '全球率先完成医用级高纯度NMN人体安全性与内皮功能长期随访临床试验',
      '日式“极致匠心”医护服务体验，包含精密早期癌筛（PET-CT）与微环境抗衰结合',
    ],
    technologies: [
      {
        name: '超纯化医用NMN复合靶向静脉点滴',
        description: '药典级纯度>99.8%，直接经由Slc12a8转运蛋白迅速转变为NAD+，激活SIRT1与SIRT3。',
        tag: '日本特许',
      },
      {
        name: '自体脂肪间充质干细胞(ADSC)靶向扩增',
        description: '在国家级CPC实验室内培养至第2代幼龄活性高峰回输，修复肝、肾及关节软骨。',
        tag: '再生医学',
      },
    ],
    epigeneticMechanism: {
      target: 'SIRT1-AMPK协同自噬激活与组蛋白去乙酰化',
      description: '通过提升胞浆与线粒体内NAD+库容量，促使关键转录因子FOXO3a去乙酰化，启动全身细胞垃圾的自噬溶酶体降解。',
      clinicalEffect: '平均生物年龄回缩3.6岁，颈动脉内膜中层厚度（IMT）改善，胰岛素敏感度提升35%。',
    },
    metrics: {
      bioAgeDeltaAvg: -3.6,
      patientSatisfaction: 99.4,
      clinicalTrialPhase: 'MHLW Approved Phase II',
      activeStudies: 22,
      natureCellPapers: 65,
      safetyScore: 99.9,
    },
    appointmentLeadTime: '2 周 (提供国际医疗签证担保)',
    languages: ['日语', '中文 (全流程配备医疗翻译专员)', '英语'],
    pricingTier: '高端严谨 (€€€€)',
    reviews: [
      {
        id: 'rev-t1',
        author: '陈先生 (上海企业高管)',
        country: '中国',
        age: 54,
        treatmentTaken: '自体干细胞回输 + 高纯度NMN点滴系统',
        bioAgeDelta: -4.0,
        rating: 5,
        date: '2026-09-12',
        title: '日式医疗服务细节无微不至，效果令人惊叹',
        comment: '去东京大学附属医院完成了为期一周的干细胞抗衰与NMN疗程。医院有专门的身元保证机构全程对接签证和翻译。做完后最直观的改变是困扰多年的失眠彻底消失，血液肝酶指标恢复到30岁水平。',
        verified: true,
        category: 'stemcell',
      },
    ],
  },
  {
    id: 'pumc-cas',
    name: '北京协和医院·中科院衰老生物学转化医学中心',
    nameEn: 'Peking Union Medical College Hospital & CAS Longevity Medicine',
    city: '北京·东城区 (Beijing)',
    country: '中国',
    countryCode: 'CN',
    region: 'Asia',
    regionLabel: '亚洲',
    badge: 'SIRT6长寿基因与亚洲表观时钟领航者',
    rating: 4.96,
    reviewsCount: 260,
    coordinates: {
      lat: 39.9042,
      lng: 116.4074,
      mapX: 78,
      mapY: 34,
    },
    image: '/src/assets/images/cartoon_hospital_peking_union_1793006669013.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '国家老年医学重点实验室·表观遗传中心',
      nameEn: 'National Center of Geriatrics & Epigenetic Longevity Lab',
      leadScientist: '刘光慧 院士团队',
      leadTitle: '中国科学院动物研究所研究员·国家杰青',
      focusAreas: ['SIRT6长寿等位基因治疗', '人源脐带间充质干细胞外泌体', '异体年轻血浆因子活性多肽', '中国人专属DNA甲基化时钟(CAS-Clock)'],
      equipment: ['单细胞纳米流控RNA/DNA双组学测序平台', '国家级临床生物干细胞库', '飞秒激光多光子深层组织显微镜'],
    },
    advantages: [
      '在Nature/Science/Cell发表十余篇衰老表观重塑与干细胞靶向治疗重磅论文',
      '建立符合东亚人遗传背景的千人多组学衰老生物标志物大数据库与AI预测模型',
      '成功克隆并转化长寿灵长类动物高活性SIRT6突变体，在人类干细胞衰老逆转中获重大突破',
      '拥有国家卫生健康委重点支持的干细胞临床研究备案与国家老年医学中心临床基地',
    ],
    technologies: [
      {
        name: 'SIRT6重组长寿多肽表观活化剂',
        description: '精准靶向DNA双链损伤位点，促进异染色质凝缩，压制逆转录转座子（如LINE-1）引发的炎性衰老。',
        tag: '国家核心专利',
      },
      {
        name: '临床级人脐带间充质外泌体雾化/注射',
        description: '富含高丰度miR-21/miR-133a等抗凋亡微小RNA，靶向修复肺泡及心肌微环境。',
        tag: '靶向修复',
      },
      {
        name: 'CAS-Clock中国人专属表观时钟',
        description: '比欧美西方数据库更能精准预测东亚人群的血管硬化、代谢性疾病发生风险。',
        tag: '精准测定',
      },
    ],
    epigeneticMechanism: {
      target: '异染色质包装维持与核纤层Lamin A/C蛋白稳定',
      description: '衰老本质上是异染色质结构的松散与解压缩。SIRT6激活能够重新锁紧染色质盲端，阻止假病毒转座子激活，阻断内源性干扰素炎症级联。',
      clinicalEffect: '外周血表观年龄平均回拨4.1岁，血管内皮舒张功能（FMD）改善38%，关节活动度大幅提高。',
    },
    metrics: {
      bioAgeDeltaAvg: -4.1,
      patientSatisfaction: 99.6,
      clinicalTrialPhase: 'National Clinical Trials',
      activeStudies: 30,
      natureCellPapers: 78,
      safetyScore: 99.8,
    },
    appointmentLeadTime: '1-2 周 (绿色健康通道)',
    languages: ['中文 (普通话/粤语)', '英语'],
    pricingTier: '国家规范指导价 (€€€)',
    reviews: [
      {
        id: 'rev-p1',
        author: '王先生 (北京金融投资界人士)',
        country: '中国',
        age: 50,
        treatmentTaken: 'SIRT6表观多肽干预 + CAS-Clock动态随访',
        bioAgeDelta: -4.3,
        rating: 5,
        date: '2026-09-20',
        title: '中国科学家在前沿抗衰领域的突破令人自豪！',
        comment: '在协和国际医疗部做了全套CAS-Clock筛查。刘院士团队研发的SIRT6激活技术非常惊艳，干预4个月后，我的生物年龄测定从52.3岁降到了48.0岁。医生不仅专业，还根据我的基因特点制定了精确的饮食调控方案。',
        verified: true,
        category: 'epigenetics',
      },
    ],
  },
  {
    id: 'nuhs-singapore',
    name: '新加坡国立大学健康系统·健康长寿中心',
    nameEn: 'NUHS - Centre for Healthy Longevity',
    city: '新加坡·肯特岗 (Singapore)',
    country: '新加坡',
    countryCode: 'SG',
    region: 'Asia',
    regionLabel: '亚洲',
    badge: '亚洲首个学术型健康寿命延长中心',
    rating: 4.93,
    reviewsCount: 156,
    coordinates: {
      lat: 1.2966,
      lng: 103.7764,
      mapX: 74,
      mapY: 52,
    },
    image: '/src/assets/images/cartoon_hospital_nuhs_singapore_1793058907858.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '临床生物钟与精准衰老干预部',
      nameEn: 'Division of Clinical Biomarker Clocks & Precision Geroscience',
      leadScientist: 'Andrea B. Maier 教授 & Brian Kennedy 博士',
      leadTitle: '世界老年学界泰斗·前巴克研究所CEO',
      focusAreas: ['亚裔特定表观时钟(SG-Clock)', '阿尔法酮戊二酸(AKG)人类临床转化', '阿卡波糖与二甲双胍协同抗衰', '高压氧与冷热应激联合疗法'],
      equipment: ['BodPod体成分代谢舱', '心肺运动负荷代谢分析仪(CPET)', '数字微滴PCR表观时钟检测仪'],
    },
    advantages: [
      '由衰老界两位全球顶级科学家Brian Kennedy与Andrea Maier共同创立领衔',
      '建立亚洲规模最大的人类长寿临床试验队列（ABLE Study），专注延长“健康寿命（Healthspan）”',
      '将前沿表观遗传学、肠道微生物组与生活方式处方进行深度数字化整合',
      '全英文与双语国际接诊体系，紧邻新加坡中央医院生态圈，享誉东南亚及全球',
    ],
    technologies: [
      {
        name: '亚裔SG-Clock校准版表观时钟',
        description: '针对华裔、马来裔及印度裔基因背景校准的CpG甲基化算法，消除西方算法对亚裔的偏差。',
        tag: '本土化创新',
      },
      {
        name: '多靶点长寿小分子处方联合疗程',
        description: '科学配比AKG、亚精胺（Spermidine）与白藜芦醇前体，协同调控AMPK与mTOR通路。',
        tag: '循证配方',
      },
    ],
    epigeneticMechanism: {
      target: '炎性细胞因子启动子高甲基化压制',
      description: '通过小分子干预抑制NF-κB转录因子结合位点，使得全身血管内皮及免疫细胞的慢性微炎症标志物全面下调。',
      clinicalEffect: '平均生物年龄回缩3.7岁，心肺适能VO2 Max提升18%，脉搏波传导速度（PWV）显著年轻化。',
    },
    metrics: {
      bioAgeDeltaAvg: -3.7,
      patientSatisfaction: 99.1,
      clinicalTrialPhase: 'Active Clinical Trials',
      activeStudies: 19,
      natureCellPapers: 62,
      safetyScore: 99.7,
    },
    appointmentLeadTime: '2 周',
    languages: ['英语', '中文 (普通话)', '马来语'],
    pricingTier: '国际一流合理定价 (€€€€)',
    reviews: [
      {
        id: 'rev-n1',
        author: 'Grace L. (新加坡企业法律顾问)',
        country: '新加坡',
        age: 51,
        treatmentTaken: 'ABLE长寿干预队列全周期方案',
        bioAgeDelta: -3.8,
        rating: 5,
        date: '2026-08-04',
        title: 'Brian Kennedy教授亲自解读报告，非常透彻',
        comment: '中心针对我们亚裔设计的检测比我之前在欧美做的更准。通过精准的靶向小分子调节结合间歇禁食指导，不仅体脂率从28%降到21%，而且表观时钟年轻了将近4岁，精力充沛！',
        verified: true,
        category: 'epigenetics',
      },
    ],
  },
  {
    id: 'sheba-tel-aviv',
    name: '以色列希巴医疗中心·高压氧与免疫表观医学科',
    nameEn: 'Sheba Medical Center - Sagol Longevity Center & Weizmann',
    city: '特拉维夫 (Tel Aviv)',
    country: '以色列',
    countryCode: 'IL',
    region: 'Middle East',
    regionLabel: '中东地区',
    badge: '端粒延长20%高压氧医学世界奇迹',
    rating: 4.95,
    reviewsCount: 172,
    coordinates: {
      lat: 32.0464,
      lng: 34.8436,
      mapX: 58,
      mapY: 38,
    },
    image: '/src/assets/images/cartoon_hospital_sheba_telaviv_1793058966291.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '萨戈尔高压氧与细胞长寿研究中心',
      nameEn: 'Sagol Center for Hyperbaric Medicine & Research',
      leadScientist: 'Shai Efrati 教授',
      leadTitle: '高压氧衰老逆转临床研究第一人·希巴医疗中心主任',
      focusAreas: ['高压氧(HBOT)交替高低氧波动协议', '外周血单个核细胞(PBMC)端粒延伸', '衰老T/B淋巴细胞清除', '脑血流灌注与认知回春'],
      equipment: ['世界最大的临床高压多舱氧疗综合体(120人位)', '高场强动态磁共振脑灌注成像(DSC-MRI)', '自动化端粒长度荧光原位杂交仪(Flow-FISH)'],
    },
    advantages: [
      '中东乃至全球规模最大、科研产出最集中的高压氧医学转化圣殿，与魏茨曼科学研究所联合科研',
      '在Aging杂志发表轰动全球的临床突破：人类接受60次特定HBOT疗程后，端粒长度显著延伸超20%',
      '成功证明特定压力的氧波动可促使衰老T细胞与衰老B细胞清除率达到37%以上',
      '中东顶尖安全防护，接待欧美众多航天员、运动员及跨国高管',
    ],
    technologies: [
      {
        name: 'Efrati高压氧反常波动协议(Hyperoxic-Hypoxic Paradox)',
        description: '在2.0 ATA压力下进行纯氧与空气交替吸入，诱发细胞感知“相对低氧”，强力激活HIF-1与SIRT3。',
        tag: '临床金标准',
      },
      {
        name: '端粒酶逆转录酶(TERT)活化监控',
        description: '通过物理方式激活端粒酶活性，阻止染色体末端保护盖缩短引发的复制性衰老。',
        tag: '物理端粒重构',
      },
    ],
    epigeneticMechanism: {
      target: '染色体末端端粒TTAGGG重复序列修饰与衰老淋巴细胞耗竭',
      description: '特定氧动力学促使端粒结合蛋白Shelterin复合体结构复原，阻断细胞核内衰老警报信号，同时触发免疫系统的自我自噬淘汰。',
      clinicalEffect: '端粒长度提升20%以上，衰老T细胞减少37%，脑白质高信号体积减小，认知反应速度恢复15年前水平。',
    },
    metrics: {
      bioAgeDeltaAvg: -4.3,
      patientSatisfaction: 99.3,
      clinicalTrialPhase: 'Published Clinical Trials',
      activeStudies: 21,
      natureCellPapers: 52,
      safetyScore: 99.9,
    },
    appointmentLeadTime: '3 周 (提供特拉维夫国际接机)',
    languages: ['希伯来语', '英语', '中文 (专人陪同)', '俄语'],
    pricingTier: '中高档前沿 (€€€€)',
    reviews: [
      {
        id: 'rev-s1',
        author: 'Robert P. (伦敦对冲基金合伙人)',
        country: '英国',
        age: 59,
        treatmentTaken: '60次Efrati高压氧协议 + 端粒与表观双指标跟踪',
        bioAgeDelta: -4.5,
        rating: 5,
        date: '2026-07-30',
        title: '我的端粒长度实实在在增长了22%！',
        comment: '很多人对高压氧有误解，认为只是普通保健。但希巴的高压舱完全是高精密科研级设备。每天在舱内进行精准氧气脉冲，做完第60次后，魏茨曼研究所给出的Flow-FISH报告显示我的白细胞端粒增加了22%，思维反应敏捷度极大恢复。',
        verified: true,
        category: 'hbot',
      },
    ],
  },
  {
    id: 'crick-london',
    name: '伦敦弗朗西斯·克里克研究所·基因组稳定性中心',
    nameEn: "The Francis Crick Institute & King's College Longevity Clinic",
    city: '伦敦·国王十字 (London)',
    country: '英国',
    countryCode: 'GB',
    region: 'Europe',
    regionLabel: '欧洲',
    badge: '欧洲生命科学前沿旗舰智库',
    rating: 4.91,
    reviewsCount: 128,
    coordinates: {
      lat: 51.5317,
      lng: -0.1287,
      mapX: 47,
      mapY: 27,
    },
    image: '/src/assets/images/cartoon_hospital_crick_london_1793058907622.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '组蛋白修饰与染色质动力学医学科',
      nameEn: 'Department of Histone Epigenetics & Chromatin Remodeling',
      leadScientist: 'Richard Jenkins 博士',
      leadTitle: '英国皇家学会会士·表观遗传学主任',
      focusAreas: ['组蛋白去甲基化酶抑制剂', '核仁形态学年轻化', 'UK Biobank五十万人衰老时钟模型', '线粒体基因异质性过滤'],
      equipment: ['冷冻电镜单颗粒三维重构仪', '全基因组亚硫酸氢盐测序流水线', '超分辨STED受激发射损耗显微镜'],
    },
    advantages: [
      '欧洲最大的单一生物医学研究中心，投资超6.5亿英镑，汇聚全球数百名顶尖科学家',
      '主导英国生物银行（UK Biobank）表观组学衰老大数据分析，掌握全球最庞大的人类老龄化追踪队列',
      '在染色质“异染色质化（Heterochromatinization）”失控防治领域拥有多项独家药物靶点',
      '位于伦敦生物走廊中心，提供无缝连接的学术咨询与伦敦私立医疗（Harley Street）临床落地通道',
    ],
    technologies: [
      {
        name: '特异性组蛋白H3K9me3稳定疗程',
        description: '抑制促衰老去甲基化酶KDM4，阻止核外周异染色质脱落，维护基因组年轻三维结构。',
        tag: '学术顶峰',
      },
      {
        name: 'UK Biobank多模态生物年龄数字孪生',
        description: '结合心电、脑部MRI、表观甲基化及视网膜血管扫描，构建全数字孪生体老化预测。',
        tag: 'AI数字孪生',
      },
    ],
    epigeneticMechanism: {
      target: '组蛋白H3K27me3/H3K9me3双重印记与核孔复合物完整度',
      description: '修复因衰老而受损的核孔复合体，恢复细胞核与胞浆之间蛋白质正常进出，抑制异常DNA漏出至胞浆诱发的cGAS-STING炎症。',
      clinicalEffect: '表观生理年龄回退3.1岁，炎症标志物CRP中位数下降46%，认知抗压能力增强。',
    },
    metrics: {
      bioAgeDeltaAvg: -3.1,
      patientSatisfaction: 98.7,
      clinicalTrialPhase: 'Translational Cohort',
      activeStudies: 15,
      natureCellPapers: 68,
      safetyScore: 99.5,
    },
    appointmentLeadTime: '3-4 周',
    languages: ['英语', '中文', '法语'],
    pricingTier: '前沿学术标准 (€€€€)',
    reviews: [
      {
        id: 'rev-cr1',
        author: 'Evelyn W. (牛津大学客座教授)',
        country: '英国',
        age: 53,
        treatmentTaken: '数字孪生衰老时钟全套评估 + 染色质稳定性调控',
        bioAgeDelta: -3.3,
        rating: 5,
        date: '2026-06-11',
        title: '对于追求纯正科学依据的学者而言，这里是最佳选择',
        comment: '克里克研究所的学术深度无与伦比。他们没有夸张的营销，只有扎实的冷冻电镜和甲基化分析。给出的针对性抗氧化与线粒体辅因子建议，在短短五个月内让我的DNA甲基化钟逆转了3.3岁。',
        verified: true,
        category: 'epigenetics',
      },
    ],
  },
  {
    id: 'monash-melbourne',
    name: '澳大利亚莫纳什健康与CSIRO健康衰老中心',
    nameEn: 'Monash Health & CSIRO Healthy Ageing Hub',
    city: '墨尔本 (Melbourne)',
    country: '澳大利亚',
    countryCode: 'AU',
    region: 'Oceania',
    regionLabel: '大洋洲',
    badge: '昼夜节律与线粒体生物能表观调控',
    rating: 4.88,
    reviewsCount: 112,
    coordinates: {
      lat: -37.8136,
      lng: 144.9631,
      mapX: 88,
      mapY: 82,
    },
    image: '/src/assets/images/cartoon_hospital_monash_melbourne_1793058966673.jpg',
    campusImage: '/src/assets/images/hero_cartoon_longevity_lab_1793004321780.jpg',
    department: {
      name: '昼夜节律表观生物学与肌肉年轻化中心',
      nameEn: 'Center for Circadian Epigenetics & Sarcopenia Reversal',
      leadScientist: 'Kylie O’Connor 教授',
      leadTitle: '澳大利亚老年科学带头人·莫纳什转化医学教授',
      focusAreas: ['光照-昼夜生物钟CLOCK/BMAL1表观同步', '肌少症线粒体生物合成促进', '高纯度天然多酚Sirtuin协同', '骨质表观代谢再强化'],
      equipment: ['全光谱模拟昼夜节律调控舱', '超速离心线粒体膜电位测试台', '双能X射线骨密度与肌肉成分分析仪(DXA)'],
    },
    advantages: [
      '澳洲规模最大公立医疗网络Monash Health与联邦科学与工业研究组织（CSIRO）强强联手',
      '开创“昼夜节律表观同步（Circadian Epigenetic Alignment）”先河，攻克现代人光污染导致的早衰',
      '在老年骨骼肌萎缩（肌少症）与表观代谢逆转方面拥有多项国际领先专利配方',
      '宜人的墨尔本纯净自然环境，适合国际候鸟型长寿疗养计划',
    ],
    technologies: [
      {
        name: '中央生物钟CLOCK启动子表观同步仪',
        description: '通过特定波段光生物刺激与生物节律时钟给药，恢复视交叉上核（SCN）与外周器官节律同频。',
        tag: '节律重构',
      },
      {
        name: '靶向肌纤维线粒体激增疗法',
        description: '刺激PGC-1α转录共激活因子表达，显著增加肌肉细胞线粒体数量与能量产生。',
        tag: '肌体年轻态',
      },
    ],
    epigeneticMechanism: {
      target: 'PER1/PER2核心节律基因启动子动态去甲基化',
      description: '解决长期跨时区工作、熬夜带来的全基因组表观节律紊乱，重建夜间松果体素与生长激素自然分泌节律。',
      clinicalEffect: '睡眠障碍消除率达91%，外周血生物年龄平均年轻2.8岁，骨密度与肌肉量显著提升。',
    },
    metrics: {
      bioAgeDeltaAvg: -2.8,
      patientSatisfaction: 98.2,
      clinicalTrialPhase: 'Clinical Pilot',
      activeStudies: 11,
      natureCellPapers: 34,
      safetyScore: 99.7,
    },
    appointmentLeadTime: '2 周',
    languages: ['英语', '中文'],
    pricingTier: '中档合理性价比 (€€€)',
    reviews: [
      {
        id: 'rev-mo1',
        author: 'Julian M. (悉尼金融投资人)',
        country: '澳大利亚',
        age: 52,
        treatmentTaken: '昼夜节律表观再同步 + 肌少症早期干预',
        bioAgeDelta: -3.0,
        rating: 5,
        date: '2026-05-29',
        title: '终于摆脱了十年的安眠药，精神面貌焕然一新',
        comment: '过去长期跨时区出差，睡眠极度破碎。在莫纳什接受了昼夜节律表观校准疗程，医生系统测定了我的皮质醇节律与褪黑素分泌曲线。现在不仅完全不用吃安眠药，而且晨起精力充沛，深蹲力量增加了20公斤！',
        verified: true,
        category: 'mitochondria',
      },
    ],
  },
];
