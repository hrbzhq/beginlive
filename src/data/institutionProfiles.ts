export interface InstitutionMilestone {
  year: string;
  milestone: string;
}

export interface InstitutionDetailedProfile {
  hospitalId: string;
  foundedInfo: string;
  accreditation: string;
  cohortScale: string;
  executiveIntro: string;
  scientificMilestones: InstitutionMilestone[];
  signatureLabs: string[];
  idealCandidate: string;
}

export const HOSPITAL_INSTITUTION_PROFILES: Record<string, InstitutionDetailedProfile> = {
  'mayo-clinic': {
    hospitalId: 'mayo-clinic',
    foundedInfo: '主院始创 1889 年 · Kogod 中心 2007 年',
    accreditation: 'NIH / NIA 衰老转化医学网络旗舰 · US News 全美第一序列',
    cohortScale: '15,000+ 例多组学随访队列',
    executiveIntro:
      '梅奥医学中心 Kogod 衰老研究中心是全球“细胞衰老清除医学（Senolytics）”的科学摇篮。该中心将经典的多学科联合会诊（MDT）体系与衰老生物学无缝结合，率先在人类临床研究中验证了达沙替尼+槲皮素（D+Q）等清除衰老“僵尸细胞”策略对组织微炎症的逆转效应，并在 2025–2026 年深化了 Senolytics 与 GLP-1/SGLT2i 代谢重塑联合评估标准。',
    scientificMilestones: [
      { year: '2015', milestone: '全球首次提出并验证“Senolytics”概念，精准诱导衰老细胞选择性凋亡' },
      { year: '2019', milestone: '发表全球首个肺纤维化及糖尿病肾病患者 Senolytics 人体临床转化试验' },
      { year: '2026', milestone: '建立 SystemsAge 11 系统联合 SASP 炎性蛋白谱的双盲追踪临床规范' },
    ],
    signatureLabs: [
      '细胞衰老与 SASP 炎症净化实验室',
      '高通量单细胞质谱流式评估中心',
      '微流控外泌体纯化与代谢再生套房',
    ],
    idealCandidate: '长期存在慢性系统性微炎症 (hs-CRP 偏高)、亚临床代谢滞缓或追求清除组织老化负担的高管及中老年受试者。',
  },
  'harvard-glenn': {
    hospitalId: 'harvard-glenn',
    foundedInfo: '医学院始创 1782 年 · Paul F. Glenn 中心 2005 年',
    accreditation: 'Paul F. Glenn 衰老研究联盟核心枢纽 · NIH 资助一级实验室',
    cohortScale: '8,400+ 例因果表观时钟验证样本',
    executiveIntro:
      '依托哈佛大学医学院核心学术集群，保罗·格伦衰老生物学中心长期引领“衰老的信息理论（Information Theory of Aging）”与表观遗传重编程医学。这里不仅是 Sirtuins 家族与 NAD+ 抗衰机制的核心策源地，更诞生了能够拆分损伤性甲基化（DamAge）与适应性甲基化（AdaptAge）的新一代因果表观时钟，直接推动了 ER-100 等靶向 OSK 局部重编程疗法的临床化落地。',
    scientificMilestones: [
      { year: '2020', milestone: '在《Nature》证实利用不含 c-Myc 的 OSK 三因子重编程恢复视神经年轻态表观信息' },
      { year: '2024', milestone: '推出因果解耦表观时钟 DamAge & AdaptAge，重塑行业评估标准' },
      { year: '2026', milestone: '推进可调控四环素开关 (Tet-On) 局部表观熵修复与多器官时钟校准' },
    ],
    signatureLabs: [
      '表观遗传因果时钟 (DamAge/AdaptAge) 解码部',
      '可控脉冲 OSK 重编程生物安全实验室',
      'Sirtuin / NAD+ 胞内通量定量平台',
    ],
    idealCandidate: '追求底层 DNA 甲基化信息稳态重置、关注器官特定衰老偏移或需评估前沿基因调控路径的人群。',
  },
  'buck-institute': {
    hospitalId: 'buck-institute',
    foundedInfo: '创立于 1999 年 · 美国首个独立衰老国立级研究所',
    accreditation: 'NIA 指定全球长寿转化智库 · 多中心 TPE 临床合作中心',
    cohortScale: '11,000+ 例多组学队列与干预档案',
    executiveIntro:
      '位于旧金山湾区诺瓦托的巴克衰老研究所（由贝聿铭大师设计建筑群）是全世界首家完全专注于衰老基础科学与慢病预防转化的独立非营利顶级研究机构。巴克研究所在 CaAKG（α-酮戊二酸钙）延长健康寿命研究及多中心治疗性血浆置换（TPE+IVIG）稀释衰老血液因子的临床验证上居于全球领跑地位。',
    scientificMilestones: [
      { year: '2021', milestone: '证实 CaAKG 通过支持 TET 去甲基化酶与抑炎机制显著下调人类表观时钟' },
      { year: '2025', milestone: '发布多中心 TPE 血浆置换联合多组学试验，30 余种表观时钟平均逆转 1.3–2.6 岁' },
      { year: '2026', milestone: '建立血浆 SASP 蛋白质组稀释阈值与尿石素 A 代谢协同转化标准' },
    ],
    signatureLabs: [
      '基因组完整性与预防老年医学临床中心',
      '治疗性血浆置换 (TPE) 与蛋白质组动态监测室',
      '营养感应通路 (AMPK/mTOR/CaAKG) 精准实验室',
    ],
    idealCandidate: '存在血液促衰蛋白负荷升高、胰岛素抵抗 (HOMA-IR) 波动或青睐非基因编辑型体液环境净化的受试者。',
  },
  'clinique-la-prairie': {
    hospitalId: 'clinique-la-prairie',
    foundedInfo: '创立于 1931 年 · 瑞士日内瓦湖畔 95 年长寿临床传承',
    accreditation: '瑞士联邦卫生局认证私立医学殿堂 · 洛桑大学医院 CHUV 协同',
    cohortScale: '6,800+ 例 VIP 长期回春随访档案',
    executiveIntro:
      '坐落于瑞士蒙特勒日内瓦湖畔的 La Prairie 细胞活化医疗中心拥有近一个世纪的细胞再生医疗历史，并与洛桑大学医院（CHUV）共建高精度免疫与表观医学平台。该院独创 7 日沉浸式 Revitalisation 临床闭环，将独家 CLP 细胞再生萃取配方、高纯度尿石素 A 线粒体自噬干预、自体免疫调谐与瑞士阿尔卑斯节律康复医学融为一体。',
    scientificMilestones: [
      { year: '1931', milestone: 'Paul Niehans 博士在此开创现代活细胞再生医学临床先河' },
      { year: '2023', milestone: '将纯化尿石素 A 与自体免疫表观评估纳入旗舰 Revitalisation 疗程' },
      { year: '2026', milestone: '联合 CHUV 推行全维度多系统长寿图谱与终身 6 个月遥测跟踪礼宾体系' },
    ],
    signatureLabs: [
      'CLP 细胞活化与线粒体自噬研究部',
      '自体表观免疫 CD8+ T 细胞焕新实验室',
      '日内瓦湖区隐私精密影像与静谧康复套房',
    ],
    idealCandidate: '注重私密医疗体验、希望在一周高密度驻院周期内完成免疫重建与长寿基线校准的国际高净值人群。',
  },
  'charite-berlin': {
    hospitalId: 'charite-berlin',
    foundedInfo: '始建于 1710 年 · 德国诺贝尔生理学/医学奖摇篮医院',
    accreditation: '德国联邦大学医院联盟枢纽 · 欧洲最高等级公立医学研究体系',
    cohortScale: '12,000+ 例心血管-线粒体队列',
    executiveIntro:
      '拥有三百年辉煌医学史的柏林夏里特医学院是欧洲大陆临床实力最雄厚的学术医学中心（半数以上德国诺贝尔医学奖得主出自该院）。其线粒体医学与表观长寿中心以德国标志性的严谨循证工学着称，专注攻克线粒体呼吸链复合体功能修复、冠脉微血管弹性重建与心血管系统表观年龄（SystemsAge Vascular）逆转。',
    scientificMilestones: [
      { year: '2018', milestone: '建立欧洲首个线粒体呼吸链功能障碍与表观组学联动临床专病库' },
      { year: '2024', milestone: '完成 ApoB 极低阈值 (<50 mg/dL) 联合动脉脉搏波 (PWV) 逆转队列验证' },
      { year: '2026', milestone: '率先集成高场定量核磁与高压氧-线粒体联合呼吸熵监测规范' },
    ],
    signatureLabs: [
      '线粒体呼吸链电子传递精准测定室',
      '欧洲血管内皮微循环与 PWV 定量实验室',
      '德系严谨临床随访与生物样本冷链中心',
    ],
    idealCandidate: '重点关注心血管与脑血管老化、线粒体 ATP 合成乏力、或看重公立大学医院极高严谨度医疗背书的就诊者。',
  },
  'tokyo-u-hospital': {
    hospitalId: 'tokyo-u-hospital',
    foundedInfo: '始创 1858 年 · 联合日本理化学研究所 RIKEN 抗衰枢纽',
    accreditation: '日本厚生劳动省特定临床再生医学认定基地',
    cohortScale: '9,500+ 例东亚裔长寿表观与神经队列',
    executiveIntro:
      '东京大学医学部附属医院长期位居亚洲临床医学榜首，联合日本理化学研究所（RIKEN）在细胞自噬、iPS 再生分化以及超纯化医用级 NAD+ 前体（NMN）静脉临床研究领域拥有深厚的循证积累。该院针对东亚人群特有的胰岛素敏感性阈值、脑微血管病变与 APOE 神经退行早筛建立了精密的本土化标准。',
    scientificMilestones: [
      { year: '2016', milestone: '引领日本老年科学团队完成线粒体自噬基因调控与长寿代谢转化验证' },
      { year: '2023', milestone: '规范化东亚人群高纯度 NAD+ 前体静脉输入与脂肪间充质干细胞 (ADSC) 扩增质控' },
      { year: '2026', milestone: '整合血浆 p-Tau217 神经早筛与东亚版 DunedinPACE 衰老流速校准面板' },
    ],
    signatureLabs: [
      'RIKEN-东大联合细胞自噬分子转化实验室',
      'GMP 临床级脂肪间充质干细胞 (ADSC) 制备中心',
      '东亚神经血管早筛与超纯化 NAD+ 诊疗室',
    ],
    idealCandidate: '寻求极高工艺纯度的再生细胞支持、注重神经认知早筛（如 APOE ε4 防护）及东亚体质精细匹配的亚太人士。',
  },
  'pumc-cas': {
    hospitalId: 'pumc-cas',
    foundedInfo: '协和始创 1921 年 · 联合中国科学院衰老生物学国家重点实验室',
    accreditation: '国家老年医学中心临床转化核心 · 中国科学院科研协同体',
    cohortScale: '18,000+ 例中国人群多组学衰老图谱',
    executiveIntro:
      '北京协和医院携手中国科学院（CAS）动物研究所及北京基因组所衰老生物学研究集群，建成了全球规模领先的“中国人群表观遗传与长寿多组学队列”。团队在 SIRT6 长寿基因重塑染色质稳态、内源性转座子（ERV/LINE-1）年轻态调控及基于中国人基准样本校准的 CAS-Clock 生物时钟领域发表了数十篇《Cell》《Nature》级权威突破。',
    scientificMilestones: [
      { year: '2023', milestone: '揭示内源性逆转录病毒复活驱动细胞衰老机制，刊登于《Cell》封面级别成果' },
      { year: '2025', milestone: '发布覆盖全年龄段的中国人专属复合时钟 CAS-Clock 与多器官年龄基准' },
      { year: '2026', milestone: '深化 SIRT6 蛋白稳态靶向多肽及人脐带间充质外泌体呼吸系统/免疫修复临床规范' },
    ],
    signatureLabs: [
      '国家老年医学重点实验室 · 表观基因组部',
      'CAS-Clock 中国人群多器官时钟测序中心',
      'SIRT6 与内源性逆转录病毒静默调控研发平台',
    ],
    idealCandidate: '长期生活于华语文化圈、希望基于东亚/中国人群特异性基准刻度精确测算生物年龄并获取权威 MDT 评估的受试者。',
  },
  'nuhs-singapore': {
    hospitalId: 'nuhs-singapore',
    foundedInfo: '新加坡国立大学健康系统 · 亚洲首个学术型健康长寿中心 (2022)',
    accreditation: '新加坡国立大学医学院 · 亚太长寿医学临床指南制定者',
    cohortScale: '7,200+ 例多族裔亚太健康寿命追踪队列',
    executiveIntro:
      '新加坡国立大学健康系统（NUHS）健康长寿中心是亚洲首家真正设立独立“健康寿命临床转化诊室”的顶尖学术医疗体。在国际衰老生物学权威带领下，该中心专注于通过真实世界随机对照试验评估低风险重定位药物与精准补剂在华裔、马来裔及印裔人群中的抗衰疗效，并首创“SG-Clock”亚裔表观时钟及无障碍全中文国际临床服务链。',
    scientificMilestones: [
      { year: '2022', milestone: '在新加坡国大医院正式启用亚洲首个临床长寿门诊与生物钟测试实验室' },
      { year: '2024', milestone: '推出亚裔校正版 SG-Clock 与一碳甲基化（MTHFR/同型半胱氨酸）东亚临床干预指引' },
      { year: '2026', milestone: '运行跨亚太小分子抗衰处方（如 CaAKG、亚精胺及代谢稳态药物）真实世界随访库' },
    ],
    signatureLabs: [
      'SG-Clock 亚裔临床生物钟解码中心',
      '多靶点抗衰小分子临床疗效验证诊室',
      '热带代谢、肌少症预防与体能生理监测单元',
    ],
    idealCandidate: '追求零语言障碍中文就诊、青睐高性价比循证小分子协同干预、需定期高频跨国复诊的亚太受试者。',
  },
  'sheba-tel-aviv': {
    hospitalId: 'sheba-tel-aviv',
    foundedInfo: '创立于 1948 年 · 连续多年获评全球前十医院 · Sagol 高压氧中心',
    accreditation: '以色列国家医学旗舰 · 魏茨曼科学研究院科研合作基地',
    cohortScale: '5,600+ 例高压氧端粒与脑灌注临床队列',
    executiveIntro:
      '以色列希巴医疗中心（Sheba Medical Center）长期名列世界前十医院榜单，其下属萨戈尔高压氧与细胞研究医学中心联合魏茨曼科学研究院，以“高氧-低氧反常波动协议（Hyperoxic-Hypoxic Paradox）”轰动全球学界——这是人类首次在不依赖外源基因转染的情况下，于正规随机对照临床场景实现免疫细胞端粒长度平均延展逾 20% 并清除部分衰老 T 细胞。',
    scientificMilestones: [
      { year: '2020', milestone: '在《Aging》发表里程碑人体研究：60 次 2.0 ATA 高压氧方案使 T 细胞端粒延长 >20%' },
      { year: '2024', milestone: '通过高清灌注 MRI 证实该方案可逆转脑血管白质微循环下降并提升认知处理速度' },
      { year: '2026', milestone: '建立基于单细胞端粒 Q-FISH 与脑氧代谢率的个体化高压氧曲线调节体系' },
    ],
    signatureLabs: [
      'Sagol 多座沉浸式 2.0 ATA 智能高压氧舱群',
      '单细胞端粒长度 Q-FISH 与 TERT 酶活监测室',
      '高分辨率神经脑灌注与认知功能评估中心',
    ],
    idealCandidate: '检测发现白细胞端粒显著缩短（如 TERT 易感基因型）、脑雾/轻度认知血管灌注不足或偏好纯物理无创逆龄方案者。',
  },
  'crick-london': {
    hospitalId: 'crick-london',
    foundedInfo: '正式成立于 2015 年 · 融合 MRC/癌症研究中心百年传承 & KCL',
    accreditation: '英国生物医学旗舰智库 · 联动 UK Biobank 50万例队列资源',
    cohortScale: '联合 UK Biobank 超大样本表观参照系',
    executiveIntro:
      '坐落于伦敦国王十字的弗朗西斯·克里克研究所是欧洲规模最大的单体生物医学研究中心，与伦敦国王学院（KCL）老龄化医学临床部深度协作。该中心深耕组蛋白乙酰化/甲基化修饰（如 H3K9me3 异染色质维护）与染色体双链 DNA 修复机制，同时借助英国生物样本库（UK Biobank）超大规模多模态数据构建极其精密的表观遗传数字孪生模型。',
    scientificMilestones: [
      { year: '2022', milestone: '阐明核纤层异常与组蛋白 H3K9me3 丢失引发染色质衰老的直接表观机制' },
      { year: '2024', milestone: '联合 UK Biobank 蛋白质组与甲基化数据训练跨器官生物学数字孪生系统' },
      { year: '2026', milestone: '推进 SIRT6/LINE-1 转座子稳态保护及高精准抗衰遗传风险分层咨询' },
    ],
    signatureLabs: [
      '染色质三维构象与组蛋白修饰临床研究部',
      'UK Biobank 多模态数字孪生计算医学台',
      'DNA 双链断裂 (DSB) 损伤荧光定量中心',
    ],
    idealCandidate: '存在基因组修复敏感倾向（如 SIRT6 基因型易感）、关注肿瘤早筛与染色体长期稳定性的学术型患者。',
  },
  'monash-melbourne': {
    hospitalId: 'monash-melbourne',
    foundedInfo: '莫纳什健康体系 + 澳大利亚联邦科学与工业研究组织 CSIRO',
    accreditation: '澳大利亚健康老龄化国家级研究中心 · 南半球最大临床试验网络',
    cohortScale: '10,400+ 例节律与肌少症抗衰研究档案',
    executiveIntro:
      '位于墨尔本的莫纳什健康与 CSIRO 健康衰老中心整合了南半球最顶尖的临床医疗网络与国家级科研力量。该中心独特地将目光聚焦于被忽视的两大人类衰老核心推手——“中央昼夜节律钟（CLOCK 启动子）表观失同步”与“骨骼肌线粒体生物能衰退及肌少症”，建立了一套融合精准光生物调谐、内源 α-Klotho 抗阻处方与表观钟回校的高循证方案。',
    scientificMilestones: [
      { year: '2021', milestone: '发表全南半球最大规模骨骼肌甲基化时钟与线粒体密度逆转临床队列成果' },
      { year: '2024', milestone: '证实靶向节律相位重建可降低外周组织皮质醇甲基化漂移达 32%' },
      { year: '2026', milestone: '推出联合握力/VO2 Max 功能医学与 CLOCK 启动子甲基化同步追踪干预协议' },
    ],
    signatureLabs: [
      '昼夜节律表观生物学与褪黑素轴校准实验室',
      '骨骼肌纤维线粒体密度及肌少症逆转诊室',
      '澳大利亚南半球最大多中心老龄化运动处方中心',
    ],
    idealCandidate: '存在严重跨时区睡眠节律紊乱、中年后肌肉量流失（CDKN2A 易感或缺乏运动储备）及追求体能年轻化人群。',
  },
};
