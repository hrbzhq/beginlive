import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Hospital } from '../data/hospitals';
import {
  Rotate3d,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  Compass,
  Scan,
  Info,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Play,
  Pause,
  Sparkles,
  MapPin,
  Building,
  CheckCircle2,
  Crosshair,
  Layers,
  ChevronRight,
  ChevronLeft,
  Eye,
  Sliders,
  Map,
  Navigation,
  Footprints,
  DoorOpen,
  ShieldCheck,
  Activity,
  ArrowRight,
  Split,
} from 'lucide-react';
import { getHospitalFloorPlan, InteriorRoom, FloorInfo } from '../data/hospitalFloorPlans';

interface FacilityHotspot {
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  xPercent: number; // 0-100
  yPercent: number; // 0-100
  color: string;
  departmentKey: string;
  description: string;
  features: string[];
}

// Generate hospital-specific architectural landmark hotspots
function getHospitalHotspots(hospital: Hospital): FacilityHotspot[] {
  switch (hospital.id) {
    case 'mayo-clinic':
      return [
        {
          id: 'mayo-gonda',
          title: 'Gonda Building 主塔与中庭大厅',
          titleEn: 'Gonda Building & Grand Atrium',
          subtitle: '建筑标志：阶梯式印第安纳石灰石巨构',
          xPercent: 48,
          yPercent: 36,
          color: 'from-amber-400 to-amber-600',
          departmentKey: '国际就医接待与多学科MDT会诊中心',
          description: '罗切斯特梅奥核心地标，阶梯式退台设计带来充沛自然采光，串联起国际患者门诊与全维度表观衰老筛查大厅。',
          features: ['无障碍全采光天幕中庭', '国际患者绿色分诊连廊', '全身器官多模态快速初筛中心'],
        },
        {
          id: 'mayo-kogod',
          title: 'Kogod 细胞衰老转化核心实验室',
          titleEn: 'Robert and Arlene Kogod Center',
          subtitle: '科研中枢：全球Senolytics发源地',
          xPercent: 72,
          yPercent: 55,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '细胞衰老与代谢再生医学科',
          description: 'James Kirkland博士团队开展达沙替尼+槲皮素（D+Q）临床试验的主基地，配备高通量单细胞质谱流式与衰老细胞凋亡监测流水线。',
          features: ['单细胞质谱流式质检站', 'SASP炎性因子高通量吸光阵列', '微流控外泌体纯化塔'],
        },
        {
          id: 'mayo-subway',
          title: '地下医疗走廊与明尼苏达恒温连廊',
          titleEn: 'Rochester Pedestrian Subway System',
          subtitle: '配套系统：四季全天候无缝就医动线',
          xPercent: 28,
          yPercent: 74,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '后勤与快速样本冷链转运系统',
          description: '全长数英里的地下恒温通道与空中连廊网络，直通各临床检验实验室与静脉输注中心，保障血液多组学样本在4分钟内速递至检测站。',
          features: ['全自动气动物流转运管道', '超低温DNA样本库联通舱', '恒温恒湿患者转运通道'],
        },
      ];

    case 'harvard-glenn':
      return [
        {
          id: 'harvard-gordon',
          title: 'Gordon Hall 新古典主义理学主楼',
          titleEn: 'Historic Gordon Hall Quadrangle',
          subtitle: '建筑标志：白色大理石廊柱与新英格兰名殿',
          xPercent: 50,
          yPercent: 40,
          color: 'from-rose-400 to-rose-600',
          departmentKey: '哈佛医学院长木医学区行政与学术总殿',
          description: '建于1906年的标志性爱奥尼柱式大理石建筑，见证了现代医学百余年跨越，汇集衰老生物学国际前沿专家委员会。',
          features: ['新古典爱奥尼式爱德华廊柱', '国际长寿医学论坛报告厅', '多学科联合学术督导委员会'],
        },
        {
          id: 'harvard-sinclair',
          title: 'Sinclair 表观重编程分子前沿实验室',
          titleEn: 'Paul F. Glenn Center Wet Labs',
          subtitle: '科研中枢：山中因子OSK与NAD+研究殿堂',
          xPercent: 76,
          yPercent: 32,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '表观遗传重编程与Sirtuin研究部',
          description: '配备世界最先进的纳米孔长读长表观测序仪与双链DNA损伤修复监测系统，实时观测OSK因子对人类细胞DNA甲基化钟的回拨过程。',
          features: ['高通量长读长表观测序平台', 'SIRT1-SIRT6活化动力学分析室', '活细胞超分辨率荧光断层显微镜'],
        },
        {
          id: 'harvard-clinic',
          title: 'MGH麻省总医院联合临床转化翼',
          titleEn: 'Harvard-MGH Clinical Trial Wing',
          subtitle: '临床基地：严格伦理与安全监控门诊',
          xPercent: 24,
          yPercent: 62,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '神经与血管内皮回春特需诊室',
          description: '与麻省总医院无缝协作的临床试验病房，为受试者提供24小时心电、连续脑电及外周微循环激光多普勒血流严密监控。',
          features: ['多通道激光多普勒微循环仪', '高精密连续生理多组学监护舱', '国际患者双语接待特聘咨询厅'],
        },
      ];

    case 'buck-institute':
      return [
        {
          id: 'buck-pei',
          title: '贝聿铭 (I.M. Pei) 设计白色梯田式主楼',
          titleEn: 'I.M. Pei Architectural Travertine Complex',
          subtitle: '建筑标志：法式白色石灰华悬挑与山景庭院',
          xPercent: 52,
          yPercent: 42,
          color: 'from-emerald-400 to-emerald-600',
          departmentKey: '现代主义建筑艺术与生命科学殿堂',
          description: '由建筑巨匠贝聿铭亲自操刀，依Mount Burdell山势而建，纯白石灰华石材与大面积玻璃幕墙将加州日光与科研空间自然交融。',
          features: ['悬臂式白色石灰华观景平台', '自然日光导光天窗井', '零碳低能耗建筑绿色认证'],
        },
        {
          id: 'buck-verdin',
          title: 'mTOR信号与CaAKG转化医学中心',
          titleEn: 'Verdin Geroscience Research Suites',
          subtitle: '科研中枢：独立衰老国立级智库管线',
          xPercent: 26,
          yPercent: 52,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '基因组完整性与预防老年医学科',
          description: 'Eric Verdin院长团队领衔，主导Rejuvant等人类表观时钟临床试验，攻克mTORC1精准微调控与TET去甲基化酶激活方案。',
          features: ['代谢组学高内涵药物筛选阵列', '自动化生物年龄AI预测超算单元', '自体免疫细胞分型流式分析舱'],
        },
        {
          id: 'buck-garden',
          title: '硅谷生物科技转化与长寿试验走廊',
          titleEn: 'Bay Area Longevity Biotech Hub',
          subtitle: '临床基地：硅谷创新核心生态圈',
          xPercent: 78,
          yPercent: 68,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '前沿小分子临床受试者跟踪部门',
          description: '直接连接旧金山湾区百余家抗衰老与生物科技新锐企业，实现最新发现向人类受试者方案的超高速临床转化。',
          features: ['硅谷创新长寿临床试验专属通道', 'DNA甲基化TruAge芯片检测站', '患者生活方式表观组学管理室'],
        },
      ];

    case 'clinique-la-prairie':
      return [
        {
          id: 'clp-revital',
          title: 'Revitalisation 活化细胞疗法专属医疗馆',
          titleEn: 'Revitalisation Medical Pavilion',
          subtitle: '核心医疗：近百年瑞士细胞抗衰发源殿堂',
          xPercent: 45,
          yPercent: 38,
          color: 'from-amber-400 to-amber-600',
          departmentKey: '细胞活化与表观免疫抗衰诊疗部',
          description: '始于1931年Paul Niehans博士的传奇疗愈圣地，配备严苛GMP标准活性细胞萃取提纯室与超低温冷疗激活舱。',
          features: ['独家CLP Cellular Extract专利制备室', '全封闭无菌活性多肽输注室', '全身超低温冷疗(-110°C)舱'],
        },
        {
          id: 'clp-lake',
          title: '日内瓦湖畔奢华疗养院区与私人水疗',
          titleEn: 'Lake Geneva Wellness & Spa Residence',
          subtitle: '疗养环境：阿尔卑斯雪山与湖景沉浸式休养',
          xPercent: 22,
          yPercent: 62,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '神经内分泌与深层昼夜节律平衡中心',
          description: '直面日内瓦湖与阿尔卑斯山脉，结合定制米其林级抗衰营养膳食、光生物调节与专职医疗管家24小时贴身呵护。',
          features: ['定制抗衰长寿营养膳食厨房', '红外光生物神经调节减压室', '一对一专职私人医生与医疗翻译'],
        },
        {
          id: 'clp-lab',
          title: 'EPFL洛桑联邦理工联合表观医学实验室',
          titleEn: 'EPFL Joint Epigenomic Diagnostic Hub',
          subtitle: '科研支撑：瑞士严谨分子组学检测',
          xPercent: 76,
          yPercent: 54,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '外周血表观时钟与微血管内皮检测站',
          description: '与沃州大学医院（CHUV）及EPFL紧密合作，深度检测患者干预前后的Immuno-Age免疫年龄与端粒酶修复水平。',
          features: ['超精密微血管内皮弹性阻抗计', '免疫表观时钟九维多组学测序', '重金属与内分泌毒素净化系统'],
        },
      ];

    case 'charite-berlin':
      return [
        {
          id: 'charite-tower',
          title: 'Bettenhochhaus 21层玻璃巨塔与标志绿十字',
          titleEn: 'Bettenhochhaus 21-Story Glass Tower',
          subtitle: '建筑标志：柏林核心区欧洲最大医学地标',
          xPercent: 48,
          yPercent: 32,
          color: 'from-emerald-400 to-emerald-600',
          departmentKey: '夏里特综合医学学术与特需住院中心',
          description: '柏林市中心极具辨识度的21层现代主义玻璃幕墙塔楼，顶端夏里特绿色十字日夜守望，内部整合全球前沿综合临床诊断资源。',
          features: ['21层全景观景特需重症及康复翼', '全数字自动化医护物流与监控系统', '顶层长寿科学国际研讨中心'],
        },
        {
          id: 'charite-mito',
          title: 'Oxygraph-2k 线粒体呼吸链微测量平台',
          titleEn: 'Mitochondrial Respirometry Core',
          subtitle: '科研中枢：德系循证线粒体医学顶峰',
          xPercent: 25,
          yPercent: 68,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '线粒体医学与表观基因组多维诊疗科',
          description: '配备奥地利原产Oxygraph-2k高精度呼吸测量仪，毫秒级捕捉外周血淋巴细胞线粒体氧化磷酸化效率与异质性突变。',
          features: ['线粒体膜电位超微传感分析仪', '高通量全基因组甲基化芯片工作站', '马克斯·普朗克衰老所联合联络处'],
        },
        {
          id: 'charite-hbot',
          title: '医用高压氧 2.0 ATA 舱群与红砖历史专科门诊',
          titleEn: 'Hyperbaric Oxygen & Prussian Heritage Wing',
          subtitle: '临床基地：古典红砖风貌与前沿物理调控融合',
          xPercent: 75,
          yPercent: 62,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '血管内皮表观时钟与端粒微环境修复门诊',
          description: '保留普鲁士时期的典雅红砖立面，内部改造为现代德国TÜV认证的高压氧治疗区，严格依循循证指南开展临床抗衰疗程。',
          features: ['医用多舱位2.0 ATA高压氧群', '下肢微循环经皮氧分压测定仪', '公立医院透明收费与规范化随访'],
        },
      ];

    case 'tokyo-u-hospital':
      return [
        {
          id: 'tokyo-tower',
          title: '东京大学医学部附属医院·本乡新病栋塔',
          titleEn: 'Hongo Campus Clinical Research Tower',
          subtitle: '建筑标志：现代流线型塔楼与本乡校区庭院',
          xPercent: 50,
          yPercent: 34,
          color: 'from-rose-400 to-rose-600',
          departmentKey: '本乡校区综合医学科研与临床转化中枢',
          description: '坐落于东京都文京区，周围环绕日本传统樱花名木，建筑融汇日式现代极简线条与国际最高标准防震隔震医学技术。',
          features: ['超高层减震抗灾级医疗实验塔', '多语种国际医疗协调接待中心', '精密早期癌症超高清PET-CT联动机'],
        },
        {
          id: 'tokyo-cpc',
          title: '日本厚生劳动省特许 CPC 细胞培养洁净工厂',
          titleEn: 'Cell Processing Center (CPC Facility)',
          subtitle: '核心医疗：药典级无菌间充质干细胞制备基地',
          xPercent: 78,
          yPercent: 58,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '细胞自噬与抗老化基因临床转化部',
          description: '日本首批核准的再生医疗法（RMRA）一类与二类特许基地，恒温恒湿Class-100级环境，培养至第2代幼龄活性高峰自体干细胞。',
          features: ['Class-100超净生物安全层流罩', '全自动封闭式细胞扩增工作站', '日本厚生省核准干细胞可溯源码系统'],
        },
        {
          id: 'tokyo-nmn',
          title: '大隅良典自噬通路与超纯医用 NMN 输注室',
          titleEn: 'Autophagy & Medical NMN Infusion Suite',
          subtitle: '科研中枢：诺奖级自噬与长寿基因临床转化',
          xPercent: 24,
          yPercent: 68,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '血管内皮与代谢表观长寿门诊',
          description: '依托东京大学与理化学研究所（RIKEN）深厚积淀，开展药典级高纯度NMN静脉输注，并全程监测Slc12a8受体介导的胞内NAD+激增曲线。',
          features: ['药典纯度>99.8%医用NMN精准输注站', '荧光多参数自噬流监测仪', '日本极致匠心一对一护理陪伴'],
        },
      ];

    case 'pumc-cas':
      return [
        {
          id: 'pumc-roof',
          title: '协和绿琉璃瓦歇山顶宫殿式古建群',
          titleEn: 'Historic Green-Glazed Eaves Palatial Wings',
          subtitle: '建筑标志：百年东方建筑瑰宝与医学圣殿',
          xPercent: 44,
          yPercent: 36,
          color: 'from-emerald-400 to-emerald-600',
          departmentKey: '北京协和医院国际医疗部特需门诊',
          description: '东单院区名垂青史的经典中国传统宫殿式飞檐歇山顶建筑，碧瓦朱柱，承载中国现代医学百余年“严谨、求精、勤奋、奉献”的精神基石。',
          features: ['国家级文保绿色琉璃瓦歇山顶', '国际医疗特需诊室独立园林庭院', '百年协和名医专家会诊中心'],
        },
        {
          id: 'pumc-sirt6',
          title: '中科院衰老生物学重点实验室·SIRT6重塑中心',
          titleEn: 'CAS Longevity Lab & SIRT6 Engineering Core',
          subtitle: '科研中枢：刘光慧院士团队长寿表观研究基地',
          xPercent: 78,
          yPercent: 52,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '国家老年医学重点实验室·表观遗传中心',
          description: '诞生多篇Nature/Cell重磅论文的策源地，克隆长寿灵长类高活性SIRT6等位基因，突破人类异染色质失序的表观压制屏障。',
          features: ['单细胞纳米流控RNA/DNA双组学测序台', '飞秒激光多光子深层组织显微镜', '异染色质异质性包装监测站'],
        },
        {
          id: 'pumc-clock',
          title: 'CAS-Clock 中国人专属表观时钟监测站',
          titleEn: 'CAS-Clock East-Asian Cohort Analysis Wing',
          subtitle: '临床转化：符合亚洲人基因组的精准长寿干预',
          xPercent: 22,
          yPercent: 72,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '全周期长寿生物标志物追踪门诊',
          description: '基于中国万级人群队列样本库深度训练的甲基化算法，比西方算法更精确预警血管硬化与脏器退行性变，提供规范化中西医结合方案。',
          features: ['东亚千人多组学数据库算法终端', '国家级临床生物干细胞样本库', '高规格健康中国绿色随访通道'],
        },
      ];

    case 'nuhs-singapore':
      return [
        {
          id: 'nuhs-towers',
          title: '肯特岗双子医疗塔与垂直热带空中花园',
          titleEn: 'Kent Ridge Biophilic Medical Towers',
          subtitle: '建筑标志：新加坡“花园城市”垂直生态绿建',
          xPercent: 48,
          yPercent: 35,
          color: 'from-emerald-400 to-emerald-600',
          departmentKey: '新加坡国立大学健康系统综合大楼',
          description: '巧妙融合新加坡“花园城市”理念，层层退台布局空中立体热带雨林植物园与遮阳百叶，有效降低热岛效应，营造宁静舒缓的诊疗空间。',
          features: ['立体雨林植物幕墙与采光天街', '全连通无障碍空中景观步行连廊', 'BCA绿色建筑白金标志最高认证'],
        },
        {
          id: 'nuhs-kennedy',
          title: 'Centre for Healthy Longevity 核心实验室',
          titleEn: 'Brian Kennedy & Andrea Maier Research Hub',
          subtitle: '科研中枢：亚洲首家学术型健康长寿转化中心',
          xPercent: 76,
          yPercent: 56,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '临床生物钟与精准衰老干预部',
          description: '由Brian Kennedy与Andrea Maier双星领衔，执行亚洲最大的人类抗衰临床试验队列（ABLE Study），专注延长高质量无病寿命。',
          features: ['BodPod全自动高精密体成分代谢舱', '心肺运动负荷代谢分析仪(CPET)', '数字微滴PCR表观时钟检测仪'],
        },
        {
          id: 'nuhs-bridge',
          title: '跨国双语分诊中心与多靶点小分子处方门诊',
          titleEn: 'International Patient & SG-Clock Care Suite',
          subtitle: '临床基地：辐射东南亚及全球的现代化门诊',
          xPercent: 24,
          yPercent: 68,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '个性化长寿营养与小分子联合干预中心',
          description: '提供针对华裔、马来裔及印度裔校准的SG-Clock检测服务，科学配比AKG、亚精胺与自噬激活物，支持无缝中文与英文咨询。',
          features: ['东南亚多族群表观时钟数据库', '间歇禁食与代谢再编程指导室', '国际樟宜机场专人接驳保障体系'],
        },
      ];

    case 'sheba-tel-aviv':
      return [
        {
          id: 'sheba-dome',
          title: 'Sagol 球形高科技高压氧舱综合体 (HBOT)',
          titleEn: 'Sagol Hyperbaric Oxygen Mega-Dome',
          subtitle: '建筑标志：蓝色发光视窗与未来感穹顶球体',
          xPercent: 38,
          yPercent: 52,
          color: 'from-cyan-400 to-cyan-600',
          departmentKey: '萨戈尔高压氧与细胞长寿研究中心',
          description: '全球规模最大的临床高压氧医学综合体（120人位容积），Shai Efrati教授正是以此为基地，创造了“接受60次疗程后端粒延伸超20%”的医学奇迹。',
          features: ['120人位多舱室2.0 ATA纯氧压力综合体', 'Hyperoxic-Hypoxic反常低氧波动控制台', '舱内连续心脑微循环激光测定仪'],
        },
        {
          id: 'sheba-mri',
          title: '魏茨曼科学研究所联合脑功能成像中心',
          titleEn: 'Weizmann Brain & Cognitive Imaging Unit',
          subtitle: '科研中枢：神经可塑性与认知回春观测',
          xPercent: 74,
          yPercent: 34,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '高场强动态磁共振脑灌注成像实验室',
          description: '与世界顶尖魏茨曼科学研究所共享设施，通过高场强DSC-MRI精准评估患者高压氧前后脑白质微结构修复与血管新生程度。',
          features: ['3.0T/7.0T高场强神经影像断层扫描', '自动化端粒长度荧光原位杂交仪(Flow-FISH)', '衰老淋巴细胞耗竭率流式分析平台'],
        },
        {
          id: 'sheba-gardens',
          title: '地中海暖石医疗主塔与特拉维夫棕榈庭院',
          titleEn: 'Mediterranean Sandstone Inpatient Pavilion',
          subtitle: '疗养环境：沙漠暖阳与国际患者接诊中心',
          xPercent: 78,
          yPercent: 72,
          color: 'from-amber-400 to-amber-600',
          departmentKey: '希巴国际长寿健康关怀部',
          description: '暖黄色地中海石灰岩筑就的现代抗衰病房，四周环绕棕榈树与沙漠绿洲喷泉，为来自欧美的运动员与高管提供私密舒缓康复空间。',
          features: ['特拉维夫地中海气候阳光疗养露台', '国际患者直飞特需接待VIP通道', '多语种同声传译与生活管家支持'],
        },
      ];

    case 'crick-london':
      return [
        {
          id: 'crick-roof',
          title: '大跨度双曲拱形玻璃穹顶 (Barrel-Vaulted Roof)',
          titleEn: 'Iconic Double-Curved Glass Barrel Roof',
          subtitle: '建筑标志：伦敦国王十字生命科学建筑巅峰',
          xPercent: 52,
          yPercent: 28,
          color: 'from-sky-400 to-sky-600',
          departmentKey: '弗朗西斯·克里克研究所中枢大厅',
          description: '耗资6.5亿英镑打造的欧洲最大单体生物医学研究中心，双曲拱形玻璃穹顶将自然光导入百米挑空中庭，促进跨学科科学家无界碰撞。',
          features: ['大跨度双曲拱形透光钢构穹顶', '全通透跨学科开放协作走廊', 'BREEAM杰出级绿色低碳建筑认证'],
        },
        {
          id: 'crick-biobank',
          title: 'UK Biobank 50万人衰老时钟超级算力中心',
          titleEn: 'UK Biobank Multi-Omics Data Center',
          subtitle: '科研中枢：全球最大规模老龄化大数据矩阵',
          xPercent: 75,
          yPercent: 54,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '染色质动力学与数字孪生预测实验室',
          description: '汇聚英国生物银行50万人随访数据，利用前沿AI机器学习多模态算法，构建全人体多器官生物年龄数字孪生模型。',
          features: ['冷冻电镜单颗粒三维重构超算工作站', '全基因组亚硫酸氢盐测序流水线', '超分辨STED受激发射损耗显微镜'],
        },
        {
          id: 'crick-harley',
          title: '伦敦生物走廊与哈利街 (Harley St) 转化通道',
          titleEn: 'London Bio-Corridor & Clinical Gateway',
          subtitle: '临床基地：直接联动伦敦私立顶尖医学资源',
          xPercent: 22,
          yPercent: 66,
          color: 'from-indigo-400 to-indigo-600',
          departmentKey: '组蛋白去甲基化酶药物临床转化部',
          description: '地处伦敦知识走廊核心，步行直达圣潘克拉斯国际枢纽，将实验室最前沿的组蛋白修饰药物无缝衔接至伦敦哈利街高端私人诊所。',
          features: ['特异性组蛋白H3K9me3稳定疗法专区', '国际欧洲之星高速铁路直连服务', '全球顶级学者私人健康咨询预约'],
        },
      ];

    case 'monash-melbourne':
      return [
        {
          id: 'monash-facade',
          title: '赤陶古铜遮阳格栅与流线型弧面玻璃主楼',
          titleEn: 'Terracotta Shading Louvers & Curved Glass Facade',
          subtitle: '建筑标志：融合澳洲大地色泽与现代流线型',
          xPercent: 36,
          yPercent: 38,
          color: 'from-amber-400 to-amber-600',
          departmentKey: '莫纳什生物医学转化医学区 (MTP)',
          description: '极具未来感的弧形玻璃外墙点缀澳洲红土意象的赤陶铜色遮阳百叶，巧妙抵御南半球刺眼烈日，营造柔和舒适的诊疗光环境。',
          features: ['南半球专属赤陶高效生态遮阳百叶', '弧面双层低辐射Low-E中空幕墙', '屋顶急救医疗直升机停机坪'],
        },
        {
          id: 'monash-circadian',
          title: '全光谱模拟昼夜节律调控舱群',
          titleEn: 'Circadian Light-Therapy Suites',
          subtitle: '科研中枢：昼夜节律表观生物学先河',
          xPercent: 74,
          yPercent: 52,
          color: 'from-teal-400 to-teal-600',
          departmentKey: '昼夜节律表观生物学与肌肉年轻化中心',
          description: '由CSIRO与莫纳什联合研制，通过特定波段光生物刺激与生物节律时钟给药，精准重新校准视交叉上核（SCN）与外周器官CLOCK基因。',
          features: ['全光谱动态色温日光模拟舱', '超速离心线粒体膜电位测试台', '双能X射线骨密度与肌肉成分分析仪(DXA)'],
        },
        {
          id: 'monash-eucalyptus',
          title: '克莱顿尤加利树自然庭院与候鸟疗养门诊',
          titleEn: 'Clayton Native Gardens & Wellness Walkway',
          subtitle: '疗养环境：墨尔本纯净自然与宜居慢活空间',
          xPercent: 46,
          yPercent: 78,
          color: 'from-emerald-400 to-emerald-600',
          departmentKey: '国际候鸟型长寿健康管理中心',
          description: '院区环抱澳洲本土尤加利树与灌木花园，空气清新富氧，结合南半球宜人气候，为国际高净值人士打造候鸟式深度抗衰度假疗程。',
          features: ['高负氧离子原生林荫康复步道', '肌少症抗阻运动线粒体促进中心', '国际中文专属医疗健康顾问全程陪同'],
        },
      ];

    default:
      return [
        {
          id: 'generic-main',
          title: '中心综合主医疗大楼',
          titleEn: 'Main Clinical Pavilion',
          subtitle: '核心门诊与接待',
          xPercent: 48,
          yPercent: 40,
          color: 'from-teal-400 to-teal-600',
          departmentKey: hospital.department.name,
          description: `该中心负责接待全球抗衰老患者，提供全方位的身体机能初筛与多学科联合专家咨询。`,
          features: ['国际候诊大厅', '快速多组学采样区', '专科门诊通道'],
        },
      ];
  }
}

export const HospitalARViewer: React.FC<{
  hospital: Hospital;
  onBook?: (hospital: Hospital) => void;
  initialVirtualTour?: boolean;
}> = ({ hospital, onBook, initialVirtualTour = false }) => {
  // 3D rotation & transform states
  const [pitch, setPitch] = useState<number>(18); // rotateX in deg (default ~18)
  const [yaw, setYaw] = useState<number>(-12); // rotateY in deg (default ~ -12)
  const [zoom, setZoom] = useState<number>(1.0); // 0.8 - 2.0
  const [isAutoSpin, setIsAutoSpin] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(true); // LiDAR scan line
  const [lightingMode, setLightingMode] = useState<'day' | 'sunset' | 'hologram'>('day');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [activeHotspot, setActiveHotspot] = useState<FacilityHotspot | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Virtual Tour & Floor Plan overlay states
  const [isVirtualTour, setIsVirtualTour] = useState<boolean>(initialVirtualTour);
  const floorPlanData = useMemo(() => getHospitalFloorPlan(hospital.id), [hospital.id]);
  const [activeFloorId, setActiveFloorId] = useState<'1F' | '2F' | '3F'>('2F');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [isAutoTouring, setIsAutoTouring] = useState<boolean>(false);
  const [showWayfindingPath, setShowWayfindingPath] = useState<boolean>(true);

  // Initialize selected room when entering virtual tour
  useEffect(() => {
    if (isVirtualTour && !selectedRoomId && floorPlanData.rooms.length > 0) {
      setSelectedRoomId(floorPlanData.rooms[0].id);
    }
  }, [isVirtualTour, floorPlanData.rooms, selectedRoomId]);

  // Synchronize initialVirtualTour prop
  useEffect(() => {
    if (initialVirtualTour !== undefined) {
      setIsVirtualTour(initialVirtualTour);
    }
  }, [initialVirtualTour]);

  // Auto-tour step cycling
  useEffect(() => {
    if (!isAutoTouring || !isVirtualTour) return;
    const interval = setInterval(() => {
      setSelectedRoomId((prev) => {
        const seq = floorPlanData.wayfindingSequence;
        const currIndex = seq.indexOf(prev || '');
        const nextIndex = (currIndex + 1) % seq.length;
        return seq[nextIndex];
      });
    }, 3800);
    return () => clearInterval(interval);
  }, [isAutoTouring, isVirtualTour, floorPlanData.wayfindingSequence]);

  const handleNextRoom = () => {
    const seq = floorPlanData.wayfindingSequence;
    const currIndex = seq.indexOf(selectedRoomId || '');
    const nextIndex = (currIndex + 1) % seq.length;
    setSelectedRoomId(seq[nextIndex]);
  };

  const handlePrevRoom = () => {
    const seq = floorPlanData.wayfindingSequence;
    const currIndex = seq.indexOf(selectedRoomId || '');
    const prevIndex = (currIndex - 1 + seq.length) % seq.length;
    setSelectedRoomId(seq[prevIndex]);
  };

  const selectedRoom = useMemo(() => {
    return (
      floorPlanData.rooms.find((r) => r.id === selectedRoomId) ||
      floorPlanData.rooms[0] ||
      null
    );
  }, [floorPlanData.rooms, selectedRoomId]);

  const currentFloorInfo = useMemo(() => {
    return (
      floorPlanData.floors.find((f) => f.id === activeFloorId) ||
      floorPlanData.floors[1] ||
      floorPlanData.floors[0]
    );
  }, [floorPlanData.floors, activeFloorId]);

  // Mouse / Touch interaction refs
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<boolean>(false);
  const startPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const startRotRef = useRef<{ pitch: number; yaw: number }>({ pitch: 18, yaw: -12 });
  const animFrameRef = useRef<number | null>(null);

  const hotspots = getHospitalHotspots(hospital);

  // Auto-spin animation
  useEffect(() => {
    if (!isAutoSpin) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    let lastTime = performance.now();
    const spinLoop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setYaw((prev) => {
        const next = prev + dt * 16; // 16 deg per sec
        return next > 35 ? -35 : next; // gentle back-and-forth swing to keep isometric front visible
      });
      animFrameRef.current = requestAnimationFrame(spinLoop);
    };

    animFrameRef.current = requestAnimationFrame(spinLoop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isAutoSpin]);

  // Pointer drag event handlers for realistic 3D rotation
  const handlePointerDown = (e: React.PointerEvent) => {
    // Only drag with primary mouse button or touch
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    startRotRef.current = { pitch, yaw };
    if (isAutoSpin) setIsAutoSpin(false);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - startPosRef.current.x;
      const dy = e.clientY - startPosRef.current.y;

      // Sensitivity factor
      const sensitivity = 0.35;
      const newYaw = Math.min(Math.max(startRotRef.current.yaw + dx * sensitivity, -45), 45);
      const newPitch = Math.min(Math.max(startRotRef.current.pitch - dy * sensitivity, -10), 45);

      setYaw(Math.round(newYaw * 10) / 10);
      setPitch(Math.round(newPitch * 10) / 10);
    },
    []
  );

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Preset view buttons
  const applyPreset = (preset: 'isometric' | 'front' | 'side' | 'aerial') => {
    switch (preset) {
      case 'isometric':
        setPitch(18);
        setYaw(-12);
        setZoom(1.0);
        break;
      case 'front':
        setPitch(5);
        setYaw(0);
        setZoom(1.05);
        break;
      case 'side':
        setPitch(15);
        setYaw(28);
        setZoom(1.1);
        break;
      case 'aerial':
        setPitch(35);
        setYaw(-5);
        setZoom(0.95);
        break;
    }
  };

  const resetAll = () => {
    setPitch(18);
    setYaw(-12);
    setZoom(1.0);
    setIsAutoSpin(false);
    setActiveHotspot(null);
  };

  // Lighting overlay styles
  const getLightingStyle = () => {
    switch (lightingMode) {
      case 'sunset':
        return 'mix-blend-color-burn opacity-35 bg-gradient-to-tr from-amber-600 via-orange-400 to-rose-500';
      case 'hologram':
        return 'mix-blend-screen opacity-45 bg-gradient-to-b from-cyan-500/20 via-teal-500/10 to-indigo-900/30';
      case 'day':
      default:
        return 'mix-blend-overlay opacity-15 bg-gradient-to-tr from-white via-transparent to-teal-100';
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative rounded-2xl overflow-hidden border border-slate-700/60 bg-slate-950 text-slate-100 shadow-2xl flex flex-col select-none transition-all duration-300 ${
        isFullscreen ? 'fixed inset-2 z-50 max-h-none' : 'w-full'
      }`}
    >
      {/* Top Hologram Status Header Bar */}
      <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* View Mode Pill Switcher: Exterior vs Virtual Tour */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                setIsVirtualTour(false);
                setIsAutoTouring(false);
              }}
              className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                !isVirtualTour
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>3D 外观沙盘</span>
            </button>
            <button
              onClick={() => {
                setIsVirtualTour(true);
                if (!selectedRoomId && floorPlanData.rooms[0]) {
                  setSelectedRoomId(floorPlanData.rooms[0].id);
                }
              }}
              className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isVirtualTour
                  ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-cyan-300'
              }`}
            >
              <Footprints className="w-3.5 h-3.5 text-cyan-300" />
              <span>室内导览 (Virtual Tour)</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] bg-cyan-950 text-cyan-200 border border-cyan-800 font-mono font-bold">
                FLOOR PLAN
              </span>
            </button>
          </div>

          <div className="hidden lg:block text-[11px] text-slate-400">
            {isVirtualTour
              ? '层级平面图与诊疗动线叠加层 · 点击房间或开启自动漫游'
              : '按住拖拽即可 3D 旋转 · 点击热点探秘建筑翼楼'}
          </div>
        </div>

        {/* Telemetry Indicator Readouts */}
        <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-1">
            <span className="text-slate-500">俯仰:</span>
            <span className="text-teal-300 font-bold w-10 text-right">{pitch}°</span>
          </div>
          <div className="w-px h-3 bg-slate-800" />
          <div className="flex items-center gap-1">
            <span className="text-slate-500">偏航:</span>
            <span className="text-cyan-300 font-bold w-10 text-right">{yaw}°</span>
          </div>
          <div className="w-px h-3 bg-slate-800" />
          <div className="flex items-center gap-1">
            <span className="text-slate-500">缩放:</span>
            <span className="text-emerald-300 font-bold w-8 text-right">
              {Math.round(zoom * 100)}%
            </span>
          </div>
        </div>

        {/* Action Controls Button Bar */}
        <div className="flex items-center gap-1.5">
          {/* Auto spin toggle */}
          <button
            onClick={() => setIsAutoSpin(!isAutoSpin)}
            className={`cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors border ${
              isAutoSpin
                ? 'bg-teal-600 text-white border-teal-500 shadow-xs'
                : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700'
            }`}
            title={isAutoSpin ? '暂停自动巡航' : '开启360°自动巡航'}
          >
            {isAutoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{isAutoSpin ? '暂停' : '巡航'}</span>
          </button>

          {/* LiDAR Scan toggle */}
          <button
            onClick={() => setIsScanning(!isScanning)}
            className={`cursor-pointer px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors border ${
              isScanning
                ? 'bg-cyan-900/60 text-cyan-200 border-cyan-700'
                : 'bg-slate-800/80 text-slate-400 border-slate-700'
            }`}
            title="激光雷达全息扫描线"
          >
            <Scan className="w-3.5 h-3.5" />
            <span className="hidden md:inline">LiDAR</span>
          </button>

          {/* Lighting Mode toggle */}
          <button
            onClick={() => {
              if (lightingMode === 'day') setLightingMode('sunset');
              else if (lightingMode === 'sunset') setLightingMode('hologram');
              else setLightingMode('day');
            }}
            className="cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1 transition-colors"
            title="切换光影氛围：日间 / 日落 / 赛博全息"
          >
            {lightingMode === 'day' && <Sun className="w-3.5 h-3.5 text-amber-300" />}
            {lightingMode === 'sunset' && <Sun className="w-3.5 h-3.5 text-orange-400" />}
            {lightingMode === 'hologram' && <Moon className="w-3.5 h-3.5 text-cyan-300" />}
            <span className="hidden md:inline">
              {lightingMode === 'day' ? '日光' : lightingMode === 'sunset' ? '黄昏' : '全息'}
            </span>
          </button>

          {/* Reset button */}
          <button
            onClick={resetAll}
            className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 border border-slate-700 transition-colors"
            title="重置视角与缩放"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="cursor-pointer p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 border border-slate-700 transition-colors"
            title={isFullscreen ? '退出全屏' : '全屏沙盘'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Sub-Header: Virtual Tour Floor Selector & Wayfinding Navigation Bar */}
      {isVirtualTour && (
        <div className="px-4 py-2 bg-slate-900 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Floor Level Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px] font-semibold hidden sm:inline">
              楼层导览:
            </span>
            {floorPlanData.floors.map((floor) => {
              const isCurrent = activeFloorId === floor.id;
              return (
                <button
                  key={floor.id}
                  onClick={() => setActiveFloorId(floor.id)}
                  className={`cursor-pointer px-2.5 py-1 rounded-lg text-xs font-semibold transition-all border ${
                    isCurrent
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-xs'
                      : 'bg-slate-800/90 text-slate-300 hover:text-white border-slate-700'
                  }`}
                >
                  <span>{floor.id}</span>
                  <span className="ml-1 hidden md:inline text-[11px] opacity-90">
                    {floor.id === '2F' ? '核心治疗翼' : floor.id === '1F' ? '前沿初筛' : '转化科研'}
                  </span>
                </button>
              );
            })}
            <div className="ml-2 hidden lg:flex items-center gap-1.5 text-cyan-300 text-[11px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              <span>{currentFloorInfo.wingTitle}</span>
            </div>
          </div>

          {/* Walkthrough Navigation Controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-xl border border-slate-800">
              <button
                onClick={handlePrevRoom}
                className="cursor-pointer p-1 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors"
                title="上一诊室"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsAutoTouring(!isAutoTouring)}
                className={`cursor-pointer px-2 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                  isAutoTouring
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
                title={isAutoTouring ? '暂停自动漫游' : '开启自动步进漫游'}
              >
                {isAutoTouring ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isAutoTouring ? '自动巡游中' : '自动漫游'}</span>
              </button>
              <button
                onClick={handleNextRoom}
                className="cursor-pointer p-1 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors"
                title="下一诊室"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Wayfinding Line Toggle */}
            <button
              onClick={() => setShowWayfindingPath(!showWayfindingPath)}
              className={`cursor-pointer px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 border transition-colors ${
                showWayfindingPath
                  ? 'bg-teal-950 text-teal-300 border-teal-700'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700'
              }`}
              title="切换诊疗行进动线指引"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">动线导引</span>
            </button>
          </div>
        </div>
      )}

      {/* Main 3D Spatial Canvas Viewport */}
      <div
        className="relative flex-1 min-h-[400px] sm:min-h-[480px] overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          perspective: 1400,
          perspectiveOrigin: '50% 50%',
          backgroundImage:
            'radial-gradient(ellipse at 50% 50%, rgba(15, 30, 48, 0.9) 0%, rgba(2, 6, 15, 1) 100%)',
        }}
      >
        {/* Spatial Holographic Floor Grid */}
        {showGrid && (
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(20, 184, 166, 0.3) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(20, 184, 166, 0.3) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
              transform: `perspective(800px) rotateX(65deg) scale(1.6) translateY(120px)`,
              transformOrigin: 'bottom center',
            }}
          />
        )}

        {/* Compass & Orientation HUD overlay (top-left) */}
        <div className="absolute top-4 left-4 z-10 pointer-events-none flex flex-col gap-1.5 text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-slate-800/80">
            <Compass className="w-3.5 h-3.5 text-teal-400" />
            <span className="text-slate-300">
              方位: {yaw > 10 ? '西翼侧视' : yaw < -10 ? '东翼侧视' : '正立面'}
            </span>
          </div>
          {isVirtualTour ? (
            <div className="bg-slate-900/90 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-cyan-800/80 text-[10px] text-cyan-300">
              <span className="font-bold text-white">{activeFloorId} 平面图</span> · {currentFloorInfo.name}
            </div>
          ) : (
            <div className="bg-slate-900/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-slate-800/80 text-[10px]">
              <span className="text-teal-400 font-bold">{hospital.country}</span> · {hospital.city}
            </div>
          )}
        </div>

        {/* View Preset Buttons Floating Strip (top-right) */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5">
          <div className="bg-slate-900/85 backdrop-blur-md p-1.5 rounded-xl border border-slate-800 flex flex-col gap-1">
            <button
              onClick={() => applyPreset('isometric')}
              className="cursor-pointer text-[10px] font-semibold px-2 py-1 rounded hover:bg-teal-500/20 hover:text-teal-300 text-slate-300 text-left transition-colors flex items-center justify-between gap-2"
            >
              <span>45° 等轴俯瞰</span>
              <span className="text-slate-500 text-[9px]">ISO</span>
            </button>
            <button
              onClick={() => applyPreset('front')}
              className="cursor-pointer text-[10px] font-semibold px-2 py-1 rounded hover:bg-teal-500/20 hover:text-teal-300 text-slate-300 text-left transition-colors flex items-center justify-between gap-2"
            >
              <span>正立面平视</span>
              <span className="text-slate-500 text-[9px]">FRT</span>
            </button>
            <button
              onClick={() => applyPreset('side')}
              className="cursor-pointer text-[10px] font-semibold px-2 py-1 rounded hover:bg-teal-500/20 hover:text-teal-300 text-slate-300 text-left transition-colors flex items-center justify-between gap-2"
            >
              <span>侧翼对角斜视</span>
              <span className="text-slate-500 text-[9px]">ANG</span>
            </button>
            <button
              onClick={() => applyPreset('aerial')}
              className="cursor-pointer text-[10px] font-semibold px-2 py-1 rounded hover:bg-teal-500/20 hover:text-teal-300 text-slate-300 text-left transition-colors flex items-center justify-between gap-2"
            >
              <span>大角度鸟瞰</span>
              <span className="text-slate-500 text-[9px]">TOP</span>
            </button>
          </div>
        </div>

        {/* 3D Transform Model Stage */}
        <div
          className="relative transition-transform duration-100 ease-out will-change-transform"
          style={{
            transform: `rotateX(${pitch}deg) rotateY(${yaw}deg) scale(${zoom}) translateZ(0px)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Realistic Dynamic Shadow Base Plate */}
          <div
            className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[88%] h-16 rounded-full pointer-events-none opacity-60 blur-xl transition-all"
            style={{
              backgroundColor:
                lightingMode === 'sunset'
                  ? 'rgba(217, 119, 6, 0.4)'
                  : lightingMode === 'hologram'
                  ? 'rgba(6, 182, 212, 0.35)'
                  : 'rgba(0, 0, 0, 0.75)',
              transform: `translate(${yaw * 0.8}px, ${pitch * 0.4}px) scale(${1 - pitch * 0.005})`,
            }}
          />

          {/* Ground Projection Ring */}
          <div
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[105%] h-24 rounded-full border border-teal-500/20 pointer-events-none"
            style={{
              transform: 'rotateX(80deg)',
              background:
                'radial-gradient(ellipse at center, rgba(20, 184, 166, 0.15) 0%, transparent 70%)',
            }}
          />

          {/* The Physical Architecture Building Card with 3D Depth */}
          <div
            className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-900 w-[340px] sm:w-[500px] md:w-[600px] aspect-[16/10]"
            style={{
              transformStyle: 'preserve-3d',
              boxShadow: `
                ${-yaw * 0.8}px ${pitch * 0.8}px 35px rgba(0, 0, 0, 0.65),
                0 0 40px rgba(20, 184, 166, 0.15)
              `,
            }}
          >
            {/* Real-World Architectural Landmark Image */}
            <img
              src={hospital.image}
              alt={hospital.name}
              className={`w-full h-full object-cover transition-all duration-500 ${
                isVirtualTour ? 'opacity-25 filter blur-[0.5px] scale-102' : 'opacity-100'
              }`}
              referrerPolicy="no-referrer"
              draggable={false}
            />

            {/* Atmosphere / Lighting Layer Filter (When not in virtual tour) */}
            {!isVirtualTour && (
              <div className={`absolute inset-0 pointer-events-none transition-all duration-500 ${getLightingStyle()}`} />
            )}

            {/* Interactive LiDAR Scan Ray Sweep Animation */}
            {isScanning && !isVirtualTour && (
              <div
                className="absolute inset-x-0 h-1 pointer-events-none bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-lidar-scan"
                style={{
                  top: '0%',
                  animationDuration: '3.2s',
                  animationIterationCount: 'infinite',
                  animationTimingFunction: 'ease-in-out',
                }}
              />
            )}

            {/* Specular Hologram Glare Overlay based on Rotation */}
            <div
              className="absolute inset-0 pointer-events-none mix-blend-overlay transition-opacity"
              style={{
                background: `linear-gradient(${115 + yaw * 1.2}deg, rgba(255,255,255,0.3) 0%, transparent 60%)`,
                opacity: Math.abs(yaw) / 50 + 0.15,
              }}
            />

            {/* Corner Bracket Reticles */}
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-teal-400/70 pointer-events-none" />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-teal-400/70 pointer-events-none" />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-teal-400/70 pointer-events-none" />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-teal-400/70 pointer-events-none" />

            {/* VIRTUAL TOUR MODE: Interactive Floor Plan & Room Navigation Layer */}
            {isVirtualTour ? (
              <div className="absolute inset-0 z-30 p-4 flex flex-col justify-between pointer-events-auto bg-slate-950/70 backdrop-blur-xs">
                {/* Architectural Blueprint Grid Pattern Background */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-20"
                  style={{
                    backgroundImage: `
                      linear-gradient(to right, rgba(34, 211, 238, 0.4) 1px, transparent 1px),
                      linear-gradient(to bottom, rgba(34, 211, 238, 0.4) 1px, transparent 1px)
                    `,
                    backgroundSize: '24px 24px',
                  }}
                />

                {/* Floor Blueprint Header Tag */}
                <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-cyan-300 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-cyan-800/80 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span className="font-bold text-white">{activeFloorId} 平面图</span>
                    <span>·</span>
                    <span className="text-cyan-200">{currentFloorInfo.wingTitle}</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    净化级别: ISO Class 5-6 · 正负压洁净分区
                  </div>
                </div>

                {/* SVG Wayfinding Patient Journey Route connecting rooms */}
                {showWayfindingPath && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
                    <defs>
                      <linearGradient id="wayfindingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.8" />
                      </linearGradient>
                      <filter id="glow">
                        <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                        <feMerge>
                          <feMergeNode in="coloredBlur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Dotted pathway line connecting Room 1 -> Room 2 -> Room 3 -> Room 4 */}
                    <path
                      d="M 30% 33% L 70% 33% L 70% 71% L 30% 71% Z"
                      fill="none"
                      stroke="url(#wayfindingGrad)"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                      filter="url(#glow)"
                    />
                  </svg>
                )}

                {/* Interactive Interior Rooms Layout Grid */}
                <div className="relative flex-1 w-full h-full my-2">
                  {floorPlanData.rooms.map((room, idx) => {
                    const isSelected = selectedRoom?.id === room.id;
                    const wayfindingIndex = floorPlanData.wayfindingSequence.indexOf(room.id) + 1;

                    return (
                      <div
                        key={room.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRoomId(room.id);
                        }}
                        style={{
                          left: `${room.xPercent}%`,
                          top: `${room.yPercent}%`,
                          width: `${room.widthPercent}%`,
                          height: `${room.heightPercent}%`,
                        }}
                        className={`absolute cursor-pointer rounded-xl p-2.5 sm:p-3 transition-all duration-200 flex flex-col justify-between border-2 select-none group ${
                          isSelected
                            ? 'bg-slate-900/95 border-cyan-400 ring-4 ring-cyan-400/40 shadow-[0_0_25px_rgba(6,182,212,0.6)] z-20 scale-102'
                            : 'bg-slate-900/75 border-slate-700/80 hover:border-cyan-500/70 hover:bg-slate-900/90 z-10'
                        }`}
                      >
                        {/* Room Header with Number & Category */}
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center font-mono text-[10px] font-bold ${
                                isSelected
                                  ? 'bg-cyan-400 text-slate-950 font-extrabold'
                                  : 'bg-slate-800 text-cyan-300 border border-slate-700'
                              }`}
                            >
                              {room.roomNumber}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {room.categoryLabel}
                            </span>
                          </div>

                          {/* Wayfinding Sequence Badge */}
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold ${
                              isSelected
                                ? 'bg-cyan-500 text-slate-950 ring-2 ring-cyan-300'
                                : 'bg-slate-800 text-slate-300 border border-slate-700'
                            }`}
                            title={`诊疗动线第 ${wayfindingIndex} 站`}
                          >
                            {wayfindingIndex}
                          </div>
                        </div>

                        {/* Room Name */}
                        <div>
                          <div
                            className={`text-xs sm:text-sm font-bold line-clamp-1 transition-colors ${
                              isSelected ? 'text-white' : 'text-slate-200 group-hover:text-cyan-200'
                            }`}
                          >
                            {room.name}
                          </div>
                          <div className="text-[10px] text-slate-400 line-clamp-1 font-mono">
                            {room.area} · {room.cleanliness}
                          </div>
                        </div>

                        {/* Door Opening Blueprint Indicator */}
                        <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[9px] text-slate-500">
                          <div className="flex items-center gap-1">
                            <DoorOpen className="w-3 h-3 text-cyan-400" />
                            <span>门禁隔离通道</span>
                          </div>
                          <span
                            className={`text-[9px] font-bold ${
                              isSelected ? 'text-cyan-300' : 'text-slate-400'
                            }`}
                          >
                            {isSelected ? '检视中 ●' : '点击检视'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Blueprint Scale and Specs strip */}
                <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-400 bg-slate-900/90 px-3 py-1 rounded-lg border border-slate-800 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <span className="text-teal-400 font-bold">动线指引：</span>
                    <span>
                      01 初筛采集 → 02 核心脉冲治疗 → 03 分子机制监测 → 04 MDT休养
                    </span>
                  </div>
                  <div className="hidden sm:block text-cyan-300">
                    比例尺 1:100 (医疗建筑标准)
                  </div>
                </div>
              </div>
            ) : (
              /* EXTERIOR 3D MODE: Floating Hotspots */
              hotspots.map((spot, idx) => {
                const isSelected = activeHotspot?.id === spot.id;
                return (
                  <div
                    key={spot.id}
                    className="absolute z-20 group"
                    style={{
                      left: `${spot.xPercent}%`,
                      top: `${spot.yPercent}%`,
                      transform: 'translate(-50%, -50%) translateZ(25px)',
                    }}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHotspot(isSelected ? null : spot);
                      }}
                      className={`cursor-pointer relative flex items-center justify-center transition-all duration-200 ${
                        isSelected ? 'scale-125' : 'hover:scale-115'
                      }`}
                    >
                      {/* Static halo ring */}
                      <span
                        className={`absolute -inset-1.5 rounded-full opacity-35 bg-gradient-to-r ${spot.color}`}
                      />

                      {/* Hotspot Core Button */}
                      <span
                        className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full shadow-lg border-2 border-white flex items-center justify-center text-white bg-gradient-to-br ${spot.color} ${
                          isSelected ? 'ring-4 ring-cyan-400/50' : ''
                        }`}
                      >
                        <Crosshair className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </span>

                      {/* Badge number */}
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-slate-950 text-cyan-300 font-mono text-[9px] font-bold flex items-center justify-center border border-cyan-400">
                        0{idx + 1}
                      </span>
                    </button>

                    {/* Hover Tag label */}
                    <div
                      className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 pointer-events-none transition-all duration-200 whitespace-nowrap ${
                        isSelected
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
                      }`}
                    >
                      <div className="bg-slate-950/95 text-white text-[11px] font-bold px-2.5 py-1 rounded-md border border-cyan-400/60 shadow-xl flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        <span>{spot.title}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Zoom In / Out Floating Slider (bottom-right) */}
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md px-2 py-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setZoom((prev) => Math.max(0.8, prev - 0.15))}
            className="cursor-pointer p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="缩小"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-mono text-xs font-bold text-teal-300 px-1 w-10 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((prev) => Math.min(1.8, prev + 0.15))}
            className="cursor-pointer p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="放大"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom Interaction Guide Tip */}
        <div className="absolute bottom-4 left-4 z-10 hidden sm:flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-[11px] text-slate-400">
          {isVirtualTour ? (
            <>
              <Footprints className="w-3.5 h-3.5 text-cyan-400" />
              <span>点击诊室卡片或使用上方漫游控制检视科室内部细节</span>
            </>
          ) : (
            <>
              <Sliders className="w-3.5 h-3.5 text-teal-400" />
              <span>点击上方圆标可查看真实建筑内对应科室结构</span>
            </>
          )}
        </div>
      </div>

      {/* VIRTUAL TOUR MODE: Selected Room Layout Dossier Drawer */}
      {isVirtualTour && selectedRoom && (
        <div className="p-4 sm:p-5 bg-slate-900/95 border-t border-cyan-800/60 animate-slide-up flex flex-col md:flex-row md:items-start justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-700">
                诊疗套房剖析
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
                房间号 {selectedRoom.roomNumber}
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {selectedRoom.wing} · {selectedRoom.floor}
              </span>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>{selectedRoom.name}</span>
                <span className="text-xs font-normal text-slate-400 font-sans">
                  {selectedRoom.nameEn}
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-1">
                {selectedRoom.description}
              </p>
            </div>

            {/* Room Specifications Badges */}
            <div className="grid grid-cols-3 gap-2 py-1 max-w-lg">
              <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 block">套房面积</span>
                <span className="text-xs font-bold font-mono text-cyan-300">
                  {selectedRoom.area}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 block">净化等级</span>
                <span className="text-xs font-bold font-mono text-teal-300">
                  {selectedRoom.cleanliness}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 block">容纳与隐私</span>
                <span className="text-xs font-bold text-slate-300 truncate block">
                  {selectedRoom.capacity}
                </span>
              </div>
            </div>

            {/* Equipped Scientific Instruments */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-300 block">
                核心配备仪器与装置:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedRoom.equipment.map((eq, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 text-[11px] text-cyan-200 border border-slate-700"
                  >
                    <CheckCircle2 className="w-3 h-3 text-cyan-400" />
                    <span>{eq}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Standard Clinical Protocol Steps Timeline */}
            <div className="space-y-1.5 pt-1">
              <span className="text-xs font-semibold text-slate-300 block">
                标准化临床诊疗操作步骤 (SOP):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {selectedRoom.protocolSteps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-300 flex items-start gap-1.5"
                  >
                    <span className="w-4 h-4 rounded-full bg-cyan-950 text-cyan-400 font-mono font-bold flex items-center justify-center shrink-0 text-[10px] border border-cyan-800">
                      0{idx + 1}
                    </span>
                    <span className="leading-snug">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Booking & Walkthrough Buttons */}
          <div className="flex flex-col gap-2 shrink-0 self-end md:self-center w-full sm:w-auto">
            {onBook && (
              <button
                onClick={() => onBook(hospital)}
                className="cursor-pointer w-full px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700 shadow-lg shadow-cyan-900/30 transition-all flex items-center justify-center gap-1.5 hover:scale-102 active:scale-98"
              >
                <span>立即预约此治疗室</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevRoom}
                className="cursor-pointer flex-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center justify-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>上一室</span>
              </button>
              <button
                onClick={handleNextRoom}
                className="cursor-pointer flex-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center justify-center gap-1"
              >
                <span>下一室</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXTERIOR MODE: Selected Hotspot Inspection Drawer Panel */}
      {!isVirtualTour && activeHotspot && (
        <div className="p-4 sm:p-5 bg-slate-900/95 border-t border-slate-800 animate-slide-up flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-teal-950 text-teal-300 border border-teal-700">
                建筑结构剖析
              </span>
              <span className="text-xs font-semibold text-slate-400">
                {activeHotspot.subtitle}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>{activeHotspot.title}</span>
              <span className="text-xs font-normal text-slate-400 font-sans">
                {activeHotspot.titleEn}
              </span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {activeHotspot.description}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {activeHotspot.features.map((feat, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800/80 text-[11px] text-teal-200 border border-slate-700"
                >
                  <CheckCircle2 className="w-3 h-3 text-teal-400" />
                  <span>{feat}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
            {onBook && (
              <button
                onClick={() => onBook(hospital)}
                className="cursor-pointer px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 shadow-md transition-all flex items-center gap-1.5"
              >
                <span>预约该科室</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => setActiveHotspot(null)}
              className="cursor-pointer px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              收起
            </button>
          </div>
        </div>
      )}

      {/* Bottom Architectural Specs Footer */}
      <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-900 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
        <div className="flex items-center gap-2">
          {isVirtualTour ? (
            <>
              <Footprints className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-300 font-medium">当前室内导览：</span>
              <span className="text-cyan-300 font-semibold">{currentFloorInfo.name}</span>
            </>
          ) : (
            <>
              <Building className="w-3.5 h-3.5 text-teal-400" />
              <span className="text-slate-300 font-medium">真实建筑风貌：</span>
              <span className="text-slate-400">{hospital.name} ({hospital.city})</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span>经度: {hospital.coordinates.lng.toFixed(2)}°</span>
          <span>纬度: {hospital.coordinates.lat.toFixed(2)}°</span>
          <span className="text-teal-400 font-semibold">{hospital.badge}</span>
        </div>
      </div>
    </div>
  );
};
