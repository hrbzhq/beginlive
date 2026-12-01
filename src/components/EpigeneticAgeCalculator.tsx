import React, { useState, useMemo } from 'react';
import {
  Dna,
  Activity,
  Calculator,
  Sparkles,
  TrendingDown,
  Award,
  BookmarkCheck,
  ChevronRight,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  FileText,
  X,
  Loader2,
  Download,
  Building2,
} from 'lucide-react';
import { HOSPITALS_DATA, Hospital } from '../data/hospitals';

export interface BiomarkerInputs {
  chronoAge: number;
  dnamMethylationDiff: number;
  damAgeDelta: number;
  dunedinPace: number;
  grimAgePlasmaRisk: 'low' | 'moderate' | 'elevated';
  telomereRatio: number;
  nadLevel: number;
  hsCrp: number;
  homaIr: number;
  apoB: number;
  vo2Max: number;
}

export interface PersonalizedRecommendation {
  category: 'nutrition' | 'cellular' | 'lifestyle' | 'clinical';
  title: string;
  badge: string;
  priority: 'high' | 'medium' | 'optimal';
  description: string;
  actionItems: string[];
  scientificRationale: string;
}

interface AiProtocolResponse {
  phenotypeSummary: string;
  primaryRiskAxis: string;
  projectedBioAgeReduction: string;
  phases: Array<{
    phaseName: string;
    timeframe: string;
    focusTarget: string;
    actions: string[];
  }>;
  biomarkerTargets: Array<{
    marker: string;
    current: string;
    target: string;
    modality: string;
  }>;
  recommendedHospitalId: string;
  recommendedHospitalName: string;
  disclaimer: string;
}

interface EpigeneticAgeCalculatorProps {
  onSaveToHistory: (entry: {
    chronoAge: number;
    bioAge: number;
    delta: number;
    dunedinRate: number;
    note: string;
    topIntervention: string;
    hospitalName: string;
    organAges: {
      immuno: number;
      vascular: number;
      cognitive: number;
      metabolic: number;
    };
  }) => void;
  onSelectHospital?: (hospital: Hospital) => void;
  onBookHospital?: (hospital: Hospital) => void;
  onGoToHistory?: () => void;
  onGoToMilestones?: () => void;
}

export const EpigeneticAgeCalculator: React.FC<EpigeneticAgeCalculatorProps> = ({
  onSaveToHistory,
  onSelectHospital,
  onBookHospital,
  onGoToHistory,
  onGoToMilestones,
}) => {
  // Primary biomarker states (2026 causal + multi-system model)
  const [chronoAge, setChronoAge] = useState<number>(50);
  const [dnamDiff, setDnamDiff] = useState<number>(-3.5);
  const [damAgeDelta, setDamAgeDelta] = useState<number>(-2.8);
  const [dunedinPace, setDunedinPace] = useState<number>(0.82);
  const [grimAgeRisk, setGrimAgeRisk] = useState<'low' | 'moderate' | 'elevated'>('low');
  const [telomereRatio, setTelomereRatio] = useState<number>(1.12);
  const [nadLevel, setNadLevel] = useState<number>(48);
  const [hsCrp, setHsCrp] = useState<number>(0.65);
  const [homaIr, setHomaIr] = useState<number>(1.1);
  const [apoB, setApoB] = useState<number>(64);
  const [vo2Max, setVo2Max] = useState<number>(44);

  // Calculator Mode Switch
  const [calculatorInputMode, setCalculatorInputMode] = useState<'biomarker' | 'lifestyle'>('biomarker');

  // Lifestyle survey options
  const [habitSleep, setHabitSleep] = useState<number>(-1.5);
  const [habitExercise, setHabitExercise] = useState<number>(-2.0);
  const [habitDiet, setHabitDiet] = useState<number>(-1.8);
  const [habitStress, setHabitStress] = useState<number>(-1.2);
  const [habitMetabolic] = useState<number>(-1.6);
  const [habitToxins] = useState<number>(-1.0);
  const [habitIntervention, setHabitIntervention] = useState<number>(-2.2);

  // Report Modal & AI Protocol States
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isGeneratingProtocol, setIsGeneratingProtocol] = useState<boolean>(false);
  const [aiProtocol, setAiProtocol] = useState<AiProtocolResponse | null>(null);
  const [aiProtocolSource, setAiProtocolSource] = useState<string | null>(null);

  const loadPresetProfile = (type: 'optimal' | 'average' | 'stressed') => {
    setAiProtocol(null);
    if (type === 'optimal') {
      setChronoAge(52);
      setDnamDiff(-6.5);
      setDamAgeDelta(-5.2);
      setDunedinPace(0.74);
      setGrimAgeRisk('low');
      setTelomereRatio(1.28);
      setNadLevel(56);
      setHsCrp(0.35);
      setHomaIr(0.85);
      setApoB(54);
      setVo2Max(50);
    } else if (type === 'average') {
      setChronoAge(48);
      setDnamDiff(-0.5);
      setDamAgeDelta(0.4);
      setDunedinPace(0.98);
      setGrimAgeRisk('moderate');
      setTelomereRatio(0.95);
      setNadLevel(35);
      setHsCrp(1.6);
      setHomaIr(1.8);
      setApoB(88);
      setVo2Max(36);
    } else if (type === 'stressed') {
      setChronoAge(45);
      setDnamDiff(4.2);
      setDamAgeDelta(3.8);
      setDunedinPace(1.22);
      setGrimAgeRisk('elevated');
      setTelomereRatio(0.72);
      setNadLevel(22);
      setHsCrp(3.8);
      setHomaIr(3.2);
      setApoB(126);
      setVo2Max(28);
    }
  };

  // Biomarker-driven computation (integrating DamAge causal clock & ApoB vascular burden)
  const biomarkerResults = useMemo(() => {
    if (calculatorInputMode === 'lifestyle') {
      const rawDelta =
        habitSleep +
        habitExercise +
        habitDiet +
        habitStress +
        habitMetabolic +
        habitToxins +
        habitIntervention;

      const estimatedBioAge = Math.max(20, Number((chronoAge + rawDelta).toFixed(1)));
      const delta = Number((estimatedBioAge - chronoAge).toFixed(1));
      const pace = Math.max(0.65, Math.min(1.5, Number((1 + rawDelta / 30).toFixed(2))));

      const immunoAge = Math.max(20, Number((chronoAge + habitSleep * 1.2 + habitToxins * 1.3).toFixed(1)));
      const vascularAge = Math.max(20, Number((chronoAge + habitExercise * 1.3 + habitMetabolic * 1.2).toFixed(1)));
      const cognitiveAge = Math.max(20, Number((chronoAge + habitSleep * 1.1 + habitStress * 1.4).toFixed(1)));
      const metabolicAge = Math.max(20, Number((chronoAge + habitDiet * 1.3 + habitMetabolic * 1.4).toFixed(1)));

      return {
        estimatedBioAge,
        delta,
        pace,
        damAgeScore: Number((delta * 0.78).toFixed(1)),
        immunoAge,
        vascularAge,
        cognitiveAge,
        metabolicAge,
      };
    }

    // 1. Combined CpG & Causal DamAge contribution
    let weightedDelta = dnamDiff * 0.34 + damAgeDelta * 0.28;

    // 2. GrimAge proxy contribution
    const grimPenalty = grimAgeRisk === 'low' ? -1.8 : grimAgeRisk === 'moderate' ? 0.4 : 2.8;
    weightedDelta += grimPenalty * 0.18;

    // 3. DunedinPACE acceleration/deceleration impact
    const paceDiff = (dunedinPace - 1.0) * 12;
    weightedDelta += paceDiff * 0.15;

    // 4. Cellular markers: Telomeres & NAD+
    const telomereBonus = (telomereRatio - 1.0) * -4.0;
    const nadBonus = ((nadLevel - 35) / 20) * -2.5;
    weightedDelta += (telomereBonus + nadBonus) * 0.1;

    // 5. Systemic & Vascular markers: hs-CRP, HOMA-IR, ApoB, VO2 Max
    const crpImpact = (hsCrp - 1.0) * 0.85;
    const homaImpact = (homaIr - 1.2) * 1.05;
    const apoBImpact = ((apoB - 70) / 25) * 0.9;
    const vo2Bonus = ((vo2Max - 40) / 10) * -1.2;
    weightedDelta += (crpImpact + homaImpact + apoBImpact + vo2Bonus) * 0.12;

    const estimatedBioAge = Math.max(18, Number((chronoAge + weightedDelta).toFixed(1)));
    const delta = Number((estimatedBioAge - chronoAge).toFixed(1));

    // SystemsAge-aligned Multi-Organ Ages
    const immunoAge = Math.max(
      18,
      Number((chronoAge + (hsCrp - 1.0) * 1.7 + (grimAgeRisk === 'elevated' ? 2.4 : -1.1) + damAgeDelta * 0.25).toFixed(1))
    );
    const vascularAge = Math.max(
      18,
      Number(
        (
          chronoAge -
          ((vo2Max - 38) / 8) * 2.1 +
          ((apoB - 65) / 25) * 1.6 +
          (dunedinPace - 1.0) * 7 +
          (hsCrp > 2.0 ? 1.4 : -0.7)
        ).toFixed(1)
      )
    );
    const cognitiveAge = Math.max(
      18,
      Number((chronoAge - ((nadLevel - 35) / 15) * 2.0 - (telomereRatio - 1.0) * 2.8 + damAgeDelta * 0.28).toFixed(1))
    );
    const metabolicAge = Math.max(
      18,
      Number((chronoAge + (homaIr - 1.2) * 2.7 + ((apoB - 75) / 30) * 0.8 - ((nadLevel - 35) / 20) * 1.4).toFixed(1))
    );

    return {
      estimatedBioAge,
      delta,
      pace: dunedinPace,
      damAgeScore: damAgeDelta,
      immunoAge,
      vascularAge,
      cognitiveAge,
      metabolicAge,
    };
  }, [
    calculatorInputMode,
    chronoAge,
    dnamDiff,
    damAgeDelta,
    dunedinPace,
    grimAgeRisk,
    telomereRatio,
    nadLevel,
    hsCrp,
    homaIr,
    apoB,
    vo2Max,
    habitSleep,
    habitExercise,
    habitDiet,
    habitStress,
    habitMetabolic,
    habitToxins,
    habitIntervention,
  ]);

  const personalizedRecommendations = useMemo<PersonalizedRecommendation[]>(() => {
    const recs: PersonalizedRecommendation[] = [];

    // 1. Vascular ApoB & Inflammaging (hs-CRP / GrimAge)
    if (apoB > 80 || hsCrp > 1.5 || grimAgeRisk === 'elevated') {
      recs.push({
        category: 'nutrition',
        title: 'ApoB 心血管颗粒卸载与 SASP 抗炎净化',
        badge: apoB > 80 ? `ApoB ${apoB}mg/dL 偏高` : '高敏CRP偏高',
        priority: 'high',
        description:
          '载脂蛋白 B (ApoB) 与 hs-CRP 共同决定动脉内皮衰老速率。建议同步实施低饱和脂肪多酚饮食及循证脂质/SASP控制方案。',
        actionItems: [
          '与心血管医师讨论将 ApoB 靶向压低至 < 60 mg/dL 黄金长寿阈值，减少动脉壁胆固醇颗粒滞留',
          '每日补充高纯度 Omega-3 (EPA/DHA 2000mg) 配合漆黄素 (Fisetin 500mg) 脉冲抑制 SASP 促炎分泌',
          '若 hs-CRP 持续高于 2.0 mg/L，可向巴克/梅奥专科评估治疗性血浆置换 (TPE) 稀释微炎症负荷',
        ],
        scientificRationale:
          '2025–2026 多中心循证证实：ApoB 是比 LDL-C 更精确的心血管健康跨度预测因子，结合 TPE 清除循环 SASP 可显著回拨表观时钟。',
      });
    } else {
      recs.push({
        category: 'nutrition',
        title: 'ApoB 心血管稳态与多酚抗炎维持',
        badge: '血管/炎症达标',
        priority: 'optimal',
        description: '您的 ApoB 与 hs-CRP 处于理想长寿区间，血管内皮及免疫微环境炎症噪音极低。',
        actionItems: [
          '保持富含特级初榨橄榄油与深色浆果的多酚膳食，维持 Nrf2 内源性抗氧化通路',
          '每季度复查一次 ApoB、Lp(a) 与 hs-CRP，确保血管系统生物年龄持续低于实际年龄',
        ],
        scientificRationale: 'ApoB < 65 mg/dL 且 hs-CRP < 0.8 mg/L 可极大降低动脉内皮衰老甲基化漂变。',
      });
    }

    // 2. Mitophagy & Cellular Energy (Urolithin A, NAD+ & Telomeres)
    if (nadLevel < 35 || telomereRatio < 0.95) {
      recs.push({
        category: 'cellular',
        title: '尿石素 A 线粒体自噬与 NAD+ 能量重构',
        badge: '细胞能量储备偏低',
        priority: 'high',
        description:
          '胞内 NAD+ 或端粒长度提示线粒体更新通量不足，建议结合后生元线粒体自噬诱导与辅酶前体补充。',
        actionItems: [
          '评估每日补充 500–1000mg 尿石素 A (Urolithin A)，驱动 PINK1/Parkin 线粒体自噬并焕活幼稚 CD8+ T 细胞',
          '清晨补充 NAD+ 前体 (NMN 500mg 或 NR 300mg) 联用芹菜素 (Apigenin 50mg) 抑制 CD38 酶耗竭',
          '必要时评估以色列希巴中心 2.0 ATA 波动高压氧 (HBOT) 刺激端粒生理性延展',
        ],
        scientificRationale:
          '2026《Nature Aging》随机对照试验证实，1000mg 尿石素 A 可同步改善骨骼肌线粒体生物能与中老年人体免疫衰老标志物。',
      });
    } else {
      recs.push({
        category: 'cellular',
        title: 'DamAge 因果损伤抑制与线粒体自噬维持',
        badge: 'NAD+/端粒充盈',
        priority: 'optimal',
        description: '细胞能量代谢与染色体末端端粒维护极佳，有利于在保留 AdaptAge 适应性修饰的同时降低 DamAge。',
        actionItems: [
          '持续补充 CaAKG (1000mg/日) 作为 TET 双加氧酶辅因子维持 DNA 主动去甲基化稳态',
          '结合每周 1 次高强度间歇训练 (VO2 Max 4x4) 促进线粒体生物合成',
        ],
        scientificRationale: '高水平 NAD+ 配合 TET 酶辅因子可有效阻止有害 DamAge 甲基化位点的不可逆累积。',
      });
    }

    // 3. Metabolic & Nutrient Sensing (HOMA-IR / DunedinPACE)
    if (homaIr > 1.8 || dunedinPace > 1.0) {
      recs.push({
        category: 'lifestyle',
        title: '营养感应重塑与 GLP-1/SGLT2i 代谢保护评估',
        badge: '代谢流速偏快',
        priority: 'high',
        description:
          '胰岛素抵抗偏高与 DunedinPACE 加速提示 mTOR 长期过表达、AMPK 自噬窗口受限，需立即重塑代谢节律。',
        actionItems: [
          '实行 16:8 节律轻断食与餐后 15 分钟抗阻/步行，快速平抑餐后血糖及胰岛素尖峰',
          '与内分泌或长寿专科医师探讨 SGLT2 抑制剂 / GLP-1RA 模拟禁食激活 AMPK/Sirtuins 的适应症评估',
          '每周完成 180 分钟 Zone 2 稳态有氧提升骨骼肌线粒体胰岛素敏感度',
        ],
        scientificRationale:
          '2026 VITAL-H 等代谢老年科学临床探索表明，改善胰岛素敏感性并模拟热量限制信号可将 DunedinPACE 显著拉回 0.85x 以下。',
      });
    } else {
      recs.push({
        category: 'lifestyle',
        title: '昼夜节律 CLOCK 同步与健康跨度巩固',
        badge: '老化流速稳态',
        priority: 'optimal',
        description: '您的 DunedinPACE 显著慢于自然历法时钟，体内 AMPK/mTOR 营养感应开关切换灵敏。',
        actionItems: [
          '维持固定作息与晨间自然光锚定，强化视交叉上核 CLOCK/BMAL1 表观节律同步',
          '保持充足蛋白质摄入（1.2–1.6g/kg）联合每周 2 次下肢抗阻，预防肌少症',
        ],
        scientificRationale: '代谢稳态与高 VO2 Max 是维持 SystemsAge 多器官长期低于历法年龄的基石。',
      });
    }

    // 4. Matched Clinical Medical Center
    let matchedHospital = HOSPITALS_DATA[0];
    let clinicalFocus = '梅奥诊所健康长寿中心 · Senolytics 清除与代谢保护协同方案';

    if (damAgeDelta < -3.0 && nadLevel > 45) {
      matchedHospital = HOSPITALS_DATA.find((h) => h.id === 'harvard-glenn') || HOSPITALS_DATA[0];
      clinicalFocus = '哈佛大学保罗·格伦中心 · DamAge 因果时钟与 OSK (ER-100) 前沿重编程';
    } else if (telomereRatio < 0.9 || hsCrp > 2.0) {
      matchedHospital = HOSPITALS_DATA.find((h) => h.id === 'sheba-tel-aviv') || HOSPITALS_DATA[0];
      clinicalFocus = '以色列希巴医疗中心 · 2.0 ATA 高压氧端粒延展与免疫重塑协议';
    } else if (homaIr > 1.8 || apoB > 90 || dunedinPace > 1.0) {
      matchedHospital = HOSPITALS_DATA.find((h) => h.id === 'buck-institute') || HOSPITALS_DATA[0];
      clinicalFocus = '巴克衰老研究所 · TPE 血浆置换稀释与 OMICmAge 多组学代谢优化';
    } else if (biomarkerResults.delta < -3) {
      matchedHospital = HOSPITALS_DATA.find((h) => h.id === 'clinique-la-prairie') || HOSPITALS_DATA[0];
      clinicalFocus = '瑞士 Clinique La Prairie · 活细胞精粹与尿石素 A 免疫复兴计划';
    }

    recs.push({
      category: 'clinical',
      title: clinicalFocus,
      badge: matchedHospital.country,
      priority: 'high',
      description: `基于您的 DamAge、ApoB 及多器官偏离特征，该中心具备匹配的临床试验通道与专科平台。`,
      actionItems: [
        `特色专科：${matchedHospital.department.name}`,
        `首席专家团队：${matchedHospital.department.leadScientist} 领衔多学科 (MDT) 评估`,
      ],
      scientificRationale: `国际顶尖中心拥有 SystemsAge 11系统校准与多组学安全随访能力。`,
    });

    return recs;
  }, [hsCrp, grimAgeRisk, nadLevel, telomereRatio, homaIr, apoB, dunedinPace, damAgeDelta, biomarkerResults.delta]);

  const handleSaveResult = () => {
    const matchedHospital = HOSPITALS_DATA[0];
    onSaveToHistory({
      chronoAge,
      bioAge: biomarkerResults.estimatedBioAge,
      delta: biomarkerResults.delta,
      dunedinRate: biomarkerResults.pace,
      note: `2026多组学测算 (DamAge差值:${damAgeDelta}岁, ApoB:${apoB}mg/dL, PACE:${biomarkerResults.pace}x, CRP:${hsCrp}mg/L)`,
      topIntervention: 'SystemsAge & DamAge 精准标志物干预方案',
      hospitalName: matchedHospital.name,
      organAges: {
        immuno: biomarkerResults.immunoAge,
        vascular: biomarkerResults.vascularAge,
        cognitive: biomarkerResults.cognitiveAge,
        metabolic: biomarkerResults.metabolicAge,
      },
    });

    setToastMessage('已成功保存本次 2026 多组学测定结果至历史走势档案！');
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleGenerateAiProtocol = async () => {
    setIsGeneratingProtocol(true);
    try {
      const res = await fetch('/api/longevity-protocol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chronoAge,
          estimatedBioAge: biomarkerResults.estimatedBioAge,
          delta: biomarkerResults.delta,
          dunedinPace: biomarkerResults.pace,
          damAgeBalance: damAgeDelta,
          apoB,
          hsCrp,
          homaIr,
          nadLevel,
          telomereRatio,
          vo2Max,
          organAges: {
            immuno: biomarkerResults.immunoAge,
            vascular: biomarkerResults.vascularAge,
            cognitive: biomarkerResults.cognitiveAge,
            metabolic: biomarkerResults.metabolicAge,
          },
        }),
      });
      if (!res.ok) throw new Error('Protocol synthesis failed');
      const data = await res.json();
      if (data.protocol) {
        setAiProtocol(data.protocol);
        setAiProtocolSource(data.source || 'gemini-4-hydrogen');
      }
    } catch (err) {
      console.error('Failed to generate AI protocol:', err);
      setToastMessage('推演服务暂时繁忙，已保留本地循证建议卡片供参考。');
      setTimeout(() => setToastMessage(null), 4000);
    } finally {
      setIsGeneratingProtocol(false);
    }
  };

  const handleDownloadDossier = () => {
    const dateStr = new Date().toISOString().split('T')[0];
    const lines = [
      `# ChronoGene 个人表观遗传与长寿生物年龄评估报告`,
      `生成日期: ${dateStr}`,
      `评估框架: SystemsAge / DamAge & AdaptAge / GrimAge 3.0 / DunedinPACE`,
      ``,
      `## 1. 核心生理年龄指标`,
      `- 自然历法年龄: ${chronoAge} 岁`,
      `- 推算表观生理年龄: ${biomarkerResults.estimatedBioAge} 岁`,
      `- 逆龄偏转幅度: ${biomarkerResults.delta > 0 ? `+${biomarkerResults.delta}` : biomarkerResults.delta} 岁`,
      `- DamAge 因果损伤偏离: ${damAgeDelta > 0 ? `+${damAgeDelta}` : damAgeDelta} 岁`,
      `- DunedinPACE 衰老流速: ${biomarkerResults.pace.toFixed(2)}x / 年`,
      `- 载脂蛋白 B (ApoB): ${apoB} mg/dL`,
      `- 高敏 C 反应蛋白 (hs-CRP): ${hsCrp.toFixed(2)} mg/L`,
      `- 胰岛素抵抗指数 (HOMA-IR): ${homaIr.toFixed(2)}`,
      `- 最大摄氧量 (VO2 Max): ${vo2Max} mL/kg/min`,
      ``,
      `## 2. SystemsAge 多器官细分年龄`,
      `- 免疫防御年龄: ${biomarkerResults.immunoAge} 岁`,
      `- 血管弹性年龄: ${biomarkerResults.vascularAge} 岁`,
      `- 神经认知年龄: ${biomarkerResults.cognitiveAge} 岁`,
      `- 代谢与肝肾年龄: ${biomarkerResults.metabolicAge} 岁`,
      ``,
      `## 3. 个性化干预建议`,
      ...personalizedRecommendations.flatMap((r) => [
        `### ${r.title} [${r.badge}]`,
        r.description,
        ...r.actionItems.map((a) => `- ${a}`),
        `科学依据: ${r.scientificRationale}`,
        ``,
      ]),
      `> 免责声明：本报告仅供健康科普与医学管理参考，具体临床诊疗请以执业医师面诊为准。`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChronoGene-Epigenetic-Dossier-${dateStr}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setToastMessage('个人表观遗传长寿档案 (.md) 已导出下载！');
    setTimeout(() => setToastMessage(null), 4000);
    setIsReportOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{toastMessage}</span>
          </div>
          {onGoToHistory && (
            <button
              type="button"
              onClick={onGoToHistory}
              className="cursor-pointer text-emerald-700 font-bold hover:underline flex items-center gap-1 ml-3"
            >
              <span>前往趋势图查看</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Main Grid: Inputs Left (7 cols) vs Score & Recommendations Right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Biomarker Inputs */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          {/* Header & Sub-Mode Switch */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  第四代因果与多系统表观年龄测定矩阵
                </h3>
                <p className="text-[11px] text-slate-500">
                  融合 DamAge/AdaptAge 因果拆分、SystemsAge 与 ApoB 血管长寿标志物
                </p>
              </div>
            </div>

            {/* Input Mode Selector */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0 text-xs">
              <button
                type="button"
                onClick={() => setCalculatorInputMode('biomarker')}
                className={`cursor-pointer px-2.5 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1 ${
                  calculatorInputMode === 'biomarker'
                    ? 'bg-white text-teal-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Dna className="w-3.5 h-3.5 text-teal-600" />
                <span>分子标志物模式</span>
              </button>
              <button
                type="button"
                onClick={() => setCalculatorInputMode('lifestyle')}
                className={`cursor-pointer px-2.5 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1 ${
                  calculatorInputMode === 'lifestyle'
                    ? 'bg-white text-teal-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sliders className="w-3.5 h-3.5 text-teal-600" />
                <span>生活方式自测模式</span>
              </button>
            </div>
          </div>

          {/* Quick Preset Profiles */}
          {calculatorInputMode === 'biomarker' && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>典型人群临床化验档案快捷加载：</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => loadPresetProfile('optimal')}
                  className="cursor-pointer p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-900 font-medium text-left transition-colors"
                >
                  <div className="font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>先锋长寿逆龄者</span>
                  </div>
                  <div className="text-[10px] text-emerald-700 mt-0.5 font-mono tabular-nums">
                    ApoB 54 · DamAge -5.2 · 0.74x
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => loadPresetProfile('average')}
                  className="cursor-pointer p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium text-left transition-colors"
                >
                  <div className="font-bold flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-slate-600" />
                    <span>普通亚健康基线</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5 font-mono tabular-nums">
                    ApoB 88 · DamAge +0.4 · 0.98x
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => loadPresetProfile('stressed')}
                  className="cursor-pointer p-2.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-50 text-rose-900 font-medium text-left transition-colors"
                >
                  <div className="font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span>高压高代谢负荷</span>
                  </div>
                  <div className="text-[10px] text-rose-700 mt-0.5 font-mono tabular-nums">
                    ApoB 126 · DamAge +3.8 · 1.22x
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Chronological Age Slider */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-800">
                1. 自然历法生理实际年龄 (Chronological Age)
              </span>
              <span className="font-mono tabular-nums font-bold text-teal-800 text-sm">
                {chronoAge} 岁
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="90"
              value={chronoAge}
              onChange={(e) => setChronoAge(Number(e.target.value))}
              className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>20 岁</span>
              <span>50 岁</span>
              <span>90 岁</span>
            </div>
          </div>

          {calculatorInputMode === 'biomarker' && (
            <div className="space-y-3.5">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                <Dna className="w-4 h-4 text-teal-600" />
                <span>因果甲基化时钟与核心分子生物标志物</span>
              </div>

              {/* Biomarker 1: Horvath / OMICmAge Delta */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs gap-2">
                  <div>
                    <span className="font-bold text-slate-800 block">
                      OMICmAge / Horvath 全基因组甲基化偏离 (DNAm Delta)
                    </span>
                    <span className="text-[10px] text-slate-500">
                      整合蛋白组与代谢组映射的 CpG 甲基化偏离，负值代表年轻化
                    </span>
                  </div>
                  <span
                    className={`font-mono tabular-nums font-bold text-xs shrink-0 ${
                      dnamDiff <= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {dnamDiff > 0 ? `+${dnamDiff}` : dnamDiff} 岁
                  </span>
                </div>
                <input
                  type="range"
                  min="-10.0"
                  max="10.0"
                  step="0.5"
                  value={dnamDiff}
                  onChange={(e) => setDnamDiff(parseFloat(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span className="text-emerald-700">-10.0 岁</span>
                  <span>0.0 岁</span>
                  <span className="text-rose-600">+10.0 岁</span>
                </div>
              </div>

              {/* Biomarker 2: DamAge Causal Damage Index */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs gap-2">
                  <div>
                    <span className="font-bold text-slate-800 block">
                      DamAge 因果损伤型甲基化指数 (剔除 AdaptAge 代偿位点)
                    </span>
                    <span className="text-[10px] text-slate-500">
                      哈佛 Gladyshev 实验室因果算法：仅追踪致病性损伤甲基化（可被重编程逆转）
                    </span>
                  </div>
                  <span
                    className={`font-mono tabular-nums font-bold text-xs shrink-0 ${
                      damAgeDelta <= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {damAgeDelta > 0 ? `+${damAgeDelta}` : damAgeDelta} 岁
                  </span>
                </div>
                <input
                  type="range"
                  min="-8.0"
                  max="8.0"
                  step="0.2"
                  value={damAgeDelta}
                  onChange={(e) => setDamAgeDelta(parseFloat(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span className="text-emerald-700">-8.0 岁 (低因果损伤)</span>
                  <span>0.0 岁</span>
                  <span className="text-rose-600">+8.0 岁 (高损伤负担)</span>
                </div>
              </div>

              {/* Biomarker 3: DunedinPACE */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs gap-2">
                  <div>
                    <span className="font-bold text-slate-800 block">
                      DunedinPACE 衰老流速表观速度计 (PACE Rate)
                    </span>
                    <span className="text-[10px] text-slate-500">
                      每经过 1 个自然历法年，机体实际消耗的生物学时间年数
                    </span>
                  </div>
                  <span
                    className={`font-mono tabular-nums font-bold text-xs shrink-0 ${
                      dunedinPace < 0.85
                        ? 'text-emerald-700'
                        : dunedinPace <= 1.0
                        ? 'text-teal-700'
                        : 'text-rose-600'
                    }`}
                  >
                    {dunedinPace.toFixed(2)}x /年
                  </span>
                </div>
                <input
                  type="range"
                  min="0.65"
                  max="1.45"
                  step="0.01"
                  value={dunedinPace}
                  onChange={(e) => setDunedinPace(parseFloat(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span className="text-emerald-700">0.65x</span>
                  <span>1.00x</span>
                  <span className="text-rose-600">1.45x</span>
                </div>
              </div>

              {/* Biomarker 4: GrimAge Plasma Risk */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">
                      GrimAge 3.0 血浆促炎蛋白替代负荷
                    </span>
                    <span className="text-[10px] text-slate-500">
                      PAI-1、GDF-15、Cystatin C 与循环 SASP 风险评分
                    </span>
                  </div>
                  <span className="font-mono font-bold text-xs text-teal-800">
                    {grimAgeRisk === 'low' ? '低危' : grimAgeRisk === 'moderate' ? '中度基线' : '高危升高'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setGrimAgeRisk('low')}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium transition-colors ${
                      grimAgeRisk === 'low'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    低危抗病状态
                  </button>
                  <button
                    type="button"
                    onClick={() => setGrimAgeRisk('moderate')}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium transition-colors ${
                      grimAgeRisk === 'moderate'
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    标准人群基线
                  </button>
                  <button
                    type="button"
                    onClick={() => setGrimAgeRisk('elevated')}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium transition-colors ${
                      grimAgeRisk === 'elevated'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    促炎指标升高
                  </button>
                </div>
              </div>

              {/* 2-Column Grid for Cellular & Vascular Biomarkers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {/* ApoB */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">载脂蛋白 B (ApoB)</span>
                    <span
                      className={`font-mono tabular-nums font-bold ${
                        apoB <= 65 ? 'text-emerald-700' : apoB <= 90 ? 'text-teal-700' : 'text-rose-600'
                      }`}
                    >
                      {apoB} mg/dL
                    </span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="150"
                    step="2"
                    value={apoB}
                    onChange={(e) => setApoB(parseInt(e.target.value, 10))}
                    className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    {apoB <= 65 ? '长寿黄金标准 (<65 mg/dL)' : apoB <= 90 ? '尚可，仍有下降空间' : '动脉斑块致衰负荷偏高'}
                  </span>
                </div>

                {/* hs-CRP */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">高敏 C 反应蛋白 (hs-CRP)</span>
                    <span
                      className={`font-mono tabular-nums font-bold ${
                        hsCrp < 1.0 ? 'text-emerald-700' : hsCrp <= 2.5 ? 'text-teal-700' : 'text-rose-600'
                      }`}
                    >
                      {hsCrp.toFixed(2)} mg/L
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="6.0"
                    step="0.05"
                    value={hsCrp}
                    onChange={(e) => setHsCrp(parseFloat(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    {hsCrp < 0.8 ? '极低全身微炎症' : hsCrp <= 2.0 ? '一般安全区间' : '存在慢性 SASP 炎性负担'}
                  </span>
                </div>

                {/* Telomere Ratio */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">白细胞端粒 T/S 相对比值</span>
                    <span className="font-mono tabular-nums font-bold text-teal-800">{telomereRatio.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.60"
                    max="1.40"
                    step="0.02"
                    value={telomereRatio}
                    onChange={(e) => setTelomereRatio(parseFloat(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    {telomereRatio >= 1.15 ? '优质青年端粒储备' : telomereRatio >= 0.95 ? '正常生理衰退' : '端粒磨损过快'}
                  </span>
                </div>

                {/* Intracellular NAD+ */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">细胞内 NAD+ 辅酶储备</span>
                    <span className="font-mono tabular-nums font-bold text-teal-800">{nadLevel} μmol/L</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="65"
                    step="1"
                    value={nadLevel}
                    onChange={(e) => setNadLevel(parseInt(e.target.value, 10))}
                    className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    {nadLevel >= 45 ? 'Sirtuin 通路充盈激活' : nadLevel >= 30 ? '中位水平' : '严重耗竭'}
                  </span>
                </div>

                {/* HOMA-IR */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">胰岛素抵抗指数 (HOMA-IR)</span>
                    <span
                      className={`font-mono tabular-nums font-bold ${
                        homaIr < 1.4 ? 'text-emerald-700' : homaIr <= 2.2 ? 'text-teal-700' : 'text-rose-600'
                      }`}
                    >
                      {homaIr.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="4.5"
                    step="0.1"
                    value={homaIr}
                    onChange={(e) => setHomaIr(parseFloat(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    {homaIr < 1.2 ? '极佳胰岛素敏感性' : homaIr <= 2.0 ? '正常范围' : '存在胰岛素抵抗风险'}
                  </span>
                </div>

                {/* VO2 Max */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">最大摄氧量 (VO2 Max)</span>
                    <span className="font-mono tabular-nums font-bold text-teal-800">{vo2Max} mL/kg/min</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="65"
                    step="1"
                    value={vo2Max}
                    onChange={(e) => setVo2Max(parseInt(e.target.value, 10))}
                    className="w-full accent-teal-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                  <span className="text-[10px] text-slate-500 block">
                    {vo2Max >= 45 ? '全因死亡率低风险梯队' : vo2Max >= 35 ? '标准健康水平' : '偏低，需强化有氧耐力'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {calculatorInputMode === 'lifestyle' && (
            <div className="space-y-4">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                <Sliders className="w-4 h-4 text-teal-600" />
                <span>表观生活方式问卷（未作临床化验时估算）</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-xs font-bold text-slate-800 block">昼夜节律与深度睡眠时长</span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setHabitSleep(-1.5)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitSleep === -1.5 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    7-8.5h 规律深睡 (-1.5岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitSleep(0)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitSleep === 0 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    6-7h 偶有熬夜 (0.0岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitSleep(2.2)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitSleep === 2.2 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    &lt;6h 长期失眠 (+2.2岁)
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-xs font-bold text-slate-800 block">Zone 2 有氧与抗阻训练频率</span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setHabitExercise(-2.0)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitExercise === -2.0 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    每周≥150分抗阻+耐力 (-2.0岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitExercise(-0.5)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitExercise === -0.5 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    轻度散步/每周1-2次 (-0.5岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitExercise(2.5)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitExercise === 2.5 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    完全久坐缺乏运动 (+2.5岁)
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-xs font-bold text-slate-800 block">地中海多酚饮食与间歇性节律禁食</span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setHabitDiet(-1.8)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitDiet === -1.8 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    低碳地中海+16:8断食 (-1.8岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitDiet(0)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitDiet === 0 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    日常普通三餐均衡 (0.0岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitDiet(2.4)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitDiet === 2.4 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    高糖油炸精加工 (+2.4岁)
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-xs font-bold text-slate-800 block">心理压力与皮质醇应激负荷</span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setHabitStress(-1.2)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitStress === -1.2 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    心态从容/冥想抗压 (-1.2岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitStress(0.3)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitStress === 0.3 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    适度职业挑战 (+0.3岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitStress(2.0)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitStress === 2.0 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    长期高压焦虑过载 (+2.0岁)
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-xs font-bold text-slate-800 block">高阶长寿科技干预使用情况</span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setHabitIntervention(-2.2)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitIntervention === -2.2 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    尿石素A/NAD+/高压氧 (-2.2岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitIntervention(-0.6)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitIntervention === -0.6 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    常规综合维生素调理 (-0.6岁)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHabitIntervention(0)}
                    className={`cursor-pointer py-1.5 px-2 rounded-lg border text-center font-medium ${
                      habitIntervention === 0 ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'
                    }`}
                  >
                    未采用额外科技干预 (0.0岁)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Score, AI Protocol & Recommendations (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Main Epigenetic Score Card */}
          <div className="rounded-2xl p-6 bg-slate-900 text-white border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                  表观遗传生理年龄推算
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {calculatorInputMode === 'biomarker' ? 'DamAge · SystemsAge 模型' : '7维生活方式模型'}
              </span>
            </div>

            {/* Score Big Display */}
            <div className="flex items-baseline justify-between pt-1">
              <div>
                <span className="text-[11px] text-slate-400 block">推算表观生理年龄</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-4xl sm:text-5xl font-black font-mono tabular-nums text-emerald-400">
                    {biomarkerResults.estimatedBioAge}
                  </span>
                  <span className="text-sm font-bold text-slate-300">岁</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">逆龄偏转幅度</span>
                <div className="mt-0.5 flex items-baseline justify-end gap-1">
                  <span
                    className={`text-2xl sm:text-3xl font-black font-mono tabular-nums ${
                      biomarkerResults.delta < 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {biomarkerResults.delta > 0
                      ? `+${biomarkerResults.delta}`
                      : biomarkerResults.delta}
                  </span>
                  <span className="text-xs font-bold text-slate-300">岁</span>
                </div>
                <div className="text-[10px] text-teal-400 font-mono tabular-nums mt-0.5">
                  PACE: {biomarkerResults.pace.toFixed(2)}x · DamAge: {biomarkerResults.damAgeScore > 0 ? `+${biomarkerResults.damAgeScore}` : biomarkerResults.damAgeScore}
                </div>
              </div>
            </div>

            {/* Quick Verdict bar */}
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/70 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-200">
                {biomarkerResults.delta < 0 ? (
                  <>
                    <TrendingDown className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300">
                      生理状态优异：比实际历法年轻 {Math.abs(biomarkerResults.delta)} 岁
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span className="text-rose-300">
                      存在表观加速：表观时钟超龄 +{biomarkerResults.delta} 岁
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                {biomarkerResults.pace < 0.85
                  ? `身体正以每年消耗 ${(biomarkerResults.pace * 12).toFixed(1)} 个月的慢速生物时间运行，显著跑赢自然衰老。`
                  : biomarkerResults.pace <= 1.05
                  ? `身体老化流速接近自然历法基准，优化 ApoB 与因果 DamAge 指标可进一步开启逆龄空间。`
                  : `身体老化速率正在加快（每年消耗 ${(biomarkerResults.pace * 12).toFixed(1)} 个月生物时间），建议尽快介入干预。`}
              </p>
            </div>

            {/* Four SystemsAge Organ Sub-Ages */}
            <div className="space-y-2 pt-1 border-t border-slate-800">
              <span className="text-[11px] font-bold text-slate-300 block">
                SystemsAge 四大核心生理系统生物年龄：
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-baseline justify-between">
                  <span className="text-[10px] text-slate-400">免疫防御</span>
                  <span className="font-mono tabular-nums font-bold text-teal-300">
                    {biomarkerResults.immunoAge} 岁
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-baseline justify-between">
                  <span className="text-[10px] text-slate-400">血管弹性</span>
                  <span className="font-mono tabular-nums font-bold text-teal-300">
                    {biomarkerResults.vascularAge} 岁
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-baseline justify-between">
                  <span className="text-[10px] text-slate-400">神经认知</span>
                  <span className="font-mono tabular-nums font-bold text-teal-300">
                    {biomarkerResults.cognitiveAge} 岁
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-baseline justify-between">
                  <span className="text-[10px] text-slate-400">代谢与肝肾</span>
                  <span className="font-mono tabular-nums font-bold text-teal-300">
                    {biomarkerResults.metabolicAge} 岁
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons: Save + AI Synthesis */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleGenerateAiProtocol}
                disabled={isGeneratingProtocol}
                className="w-full cursor-pointer py-2.5 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                {isGeneratingProtocol ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Gemini 4 正在演算您的 2026 长寿处方...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>AI 生成 2026 精准三阶段抗衰方案</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSaveResult}
                className="w-full cursor-pointer py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>保存本次测定至生物年龄历史曲线</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                {onGoToHistory && (
                  <button
                    type="button"
                    onClick={onGoToHistory}
                    className="cursor-pointer py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <TrendingDown className="w-3.5 h-3.5" />
                    <span>查看历史走势图</span>
                  </button>
                )}
                {onGoToMilestones && (
                  <button
                    type="button"
                    onClick={onGoToMilestones}
                    className="cursor-pointer py-2 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>查看长寿勋章</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* AI Synthesized 2026 Phased Protocol (when triggered) */}
          {aiProtocol && (
            <div className="bg-white rounded-2xl p-5 border border-cyan-300 space-y-4 animate-fade-in">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-600" />
                  <h4 className="text-xs font-bold text-slate-900">
                    2026 精准长寿医学三阶段演进方案
                  </h4>
                </div>
                <span className="text-[10px] font-mono text-cyan-700">
                  {aiProtocolSource === 'gemini-4-hydrogen' ? 'Gemini 4 循证推演' : '临床模型推演'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 text-white text-xs space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-cyan-300 font-semibold">
                  <span>核心风险轴：{aiProtocol.primaryRiskAxis}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {aiProtocol.phenotypeSummary}
                </p>
                <div className="text-[11px] font-mono text-emerald-400 pt-1">
                  预期收益：{aiProtocol.projectedBioAgeReduction}
                </div>
              </div>

              {/* Phased Timeline */}
              <div className="space-y-2.5">
                {aiProtocol.phases.map((phase, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{phase.phaseName}</span>
                      <span className="text-[10px] font-mono text-teal-700 font-semibold shrink-0">
                        {phase.timeframe}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500">核心靶点：{phase.focusTarget}</div>
                    <ul className="space-y-1 pt-1">
                      {phase.actions.map((act, aIdx) => (
                        <li key={aIdx} className="flex items-start gap-1.5 text-[11px] text-slate-700">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Biomarker Target Matrix */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-800">关键标志物优化目标：</div>
                <div className="grid grid-cols-2 gap-2">
                  {aiProtocol.biomarkerTargets.map((bt, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px]"
                    >
                      <div className="font-semibold text-slate-800 truncate">{bt.marker}</div>
                      <div className="font-mono tabular-nums text-[10px] text-slate-600 mt-0.5">
                        {bt.current} → <span className="text-emerald-700 font-bold">{bt.target}</span>
                      </div>
                      <div className="text-[10px] text-teal-700 mt-0.5">{bt.modality}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Matched Hospital Action */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-slate-700 min-w-0">
                  <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="truncate font-semibold">{aiProtocol.recommendedHospitalName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const matched =
                      HOSPITALS_DATA.find((h) => h.id === aiProtocol.recommendedHospitalId) || HOSPITALS_DATA[0];
                    if (onSelectHospital) onSelectHospital(matched);
                    else onBookHospital?.(matched);
                  }}
                  className="cursor-pointer shrink-0 text-[11px] font-bold text-teal-700 hover:underline"
                >
                  查看匹配中心 &gt;
                </button>
              </div>

              <p className="text-[10px] text-slate-400 leading-relaxed">{aiProtocol.disclaimer}</p>
            </div>
          )}

          {/* Personalized Lifestyle & Clinical Recommendations Section */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-600" />
                <h4 className="text-xs font-bold text-slate-900">
                  即时生物标志物个性化建议
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsReportOpen(true)}
                className="cursor-pointer text-[11px] text-teal-700 font-bold hover:underline flex items-center gap-1"
              >
                <FileText className="w-3 h-3" />
                <span>生成完整档案</span>
              </button>
            </div>

            <div className="space-y-3">
              {personalizedRecommendations.map((rec, index) => (
                <div
                  key={`rec-${index}`}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-900 leading-snug">{rec.title}</span>
                    <span
                      className={`text-[10px] font-mono font-bold shrink-0 ${
                        rec.priority === 'high' ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {rec.badge}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">{rec.description}</p>

                  <div className="space-y-1 pt-1 border-t border-slate-200/70">
                    {rec.actionItems.map((item, itemIdx) => (
                      <div key={`item-${itemIdx}`} className="flex items-start gap-1.5 text-[11px] text-slate-700">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-[10px] text-slate-500 pt-1">
                    <span className="font-semibold text-slate-700">循证依据：</span>
                    {rec.scientificRationale}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">需要医疗专家介入进行处方级表观干预？</span>
              <button
                type="button"
                onClick={() => onBookHospital?.(HOSPITALS_DATA[0])}
                className="cursor-pointer py-1.5 px-3 rounded-lg bg-teal-600 text-white font-semibold text-xs hover:bg-teal-700 transition-colors shrink-0"
              >
                预约海外长寿专科
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Epigenetic Evaluation Report Modal */}
      {isReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold font-mono uppercase tracking-widest text-teal-700">
                  ChronoGene 2026 Epigenetic Dossier
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  个人表观遗传生物年龄与长寿健康处方报告
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">
                  日期：{new Date().toISOString().split('T')[0]} · 模型：DamAge / SystemsAge / DunedinPACE
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReportOpen(false)}
                className="cursor-pointer text-slate-400 hover:text-slate-600 p-1.5 rounded-lg bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 text-white">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-800">
                  <span className="text-[10px] text-slate-400 block">实际历法年龄</span>
                  <span className="font-mono tabular-nums text-base font-bold text-slate-200">{chronoAge} 岁</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800">
                  <span className="text-[10px] text-slate-400 block">表观生理年龄</span>
                  <span className="font-mono tabular-nums text-base font-bold text-emerald-400">
                    {biomarkerResults.estimatedBioAge} 岁
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800">
                  <span className="text-[10px] text-slate-400 block">逆龄偏转幅度</span>
                  <span
                    className={`font-mono tabular-nums text-base font-bold ${
                      biomarkerResults.delta < 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {biomarkerResults.delta > 0 ? `+${biomarkerResults.delta}` : biomarkerResults.delta} 岁
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-800">
                  <span className="text-[10px] text-slate-400 block">DunedinPACE 流速</span>
                  <span className="font-mono tabular-nums text-base font-bold text-teal-300">
                    {biomarkerResults.pace.toFixed(2)}x
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900">个性化长寿生活方式与临床建议清单：</h4>
              {personalizedRecommendations.map((rec, i) => (
                <div key={`modal-rec-${i}`} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5 text-xs">
                  <div className="font-bold text-slate-800 flex items-center justify-between gap-2">
                    <span>{rec.title}</span>
                    <span className="text-[10px] text-teal-700 font-mono shrink-0">{rec.badge}</span>
                  </div>
                  <p className="text-[11px] text-slate-600">{rec.description}</p>
                  <ul className="list-disc pl-4 text-[11px] text-slate-700 space-y-0.5">
                    {rec.actionItems.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDownloadDossier}
                className="cursor-pointer px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>下载 Markdown 电子档案</span>
              </button>
              <button
                type="button"
                onClick={() => setIsReportOpen(false)}
                className="cursor-pointer px-5 py-2 rounded-xl bg-teal-600 text-white hover:bg-teal-700 text-xs font-bold"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
