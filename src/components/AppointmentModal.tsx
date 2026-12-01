import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Hospital, HOSPITALS_DATA } from '../data/hospitals';
import { X, Check, ArrowRight, ArrowLeft, ShieldCheck, Calendar, Plane, User, FileText, Download, Printer, PartyPopper, Sparkles } from 'lucide-react';

interface AppointmentModalProps {
  initialHospital?: Hospital | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  initialHospital,
  isOpen,
  onClose,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(
    initialHospital?.id || HOSPITALS_DATA[0].id
  );

  // Form State
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [patientAge, setPatientAge] = useState(52);
  const [healthGoal, setHealthGoal] = useState('全面逆转DNA甲基化生物年龄');
  const [hasPriorTest, setHasPriorTest] = useState<'yes' | 'no'>('no');
  const [consultType, setConsultType] = useState<'onsite' | 'telehealth'>('onsite');
  const [needVisaLetter, setNeedVisaLetter] = useState(true);
  const [needInterpreter, setNeedInterpreter] = useState(true);
  const [preferredDate, setPreferredDate] = useState('2026-11-15');
  const [bookingPassCode, setBookingPassCode] = useState<string>('');

  const triggerCelebrationConfetti = () => {
    const colors = ['#0D9488', '#06B6D4', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#FBBF24'];

    // Center burst
    confetti({
      particleCount: 80,
      spread: 90,
      origin: { y: 0.6 },
      colors,
      disableForReducedMotion: true,
    });

    // Left cannon
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 60,
        origin: { x: 0.15, y: 0.65 },
        colors,
        disableForReducedMotion: true,
      });
    }, 160);

    // Right cannon
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 60,
        origin: { x: 0.85, y: 0.65 },
        colors,
        disableForReducedMotion: true,
      });
    }, 320);

    // Star burst
    setTimeout(() => {
      confetti({
        particleCount: 45,
        spread: 110,
        origin: { y: 0.5 },
        scalar: 1.2,
        colors,
        disableForReducedMotion: true,
      });
    }, 480);
  };

  if (!isOpen) return null;

  const currentHospital =
    HOSPITALS_DATA.find((h) => h.id === selectedHospitalId) || HOSPITALS_DATA[0];

  const handleNext = () => {
    if (currentStep === 4) {
      // Generate booking passport code
      const code = 'CG-' + Math.floor(100000 + Math.random() * 900000);
      setBookingPassCode(code);
      setCurrentStep(5);
      triggerCelebrationConfetti();
    } else {
      setCurrentStep((prev) => Math.min(5, prev + 1));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
        {/* Header Ribbon */}
        <div className="bg-slate-900 text-white p-5 px-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <div className="text-[11px] font-bold text-teal-400 uppercase tracking-wider">
              全球抗衰老与表观遗传医学中心
            </div>
            <h2 className="text-lg font-bold">国际患者五步标准化预约分诊系统</h2>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5-Step Indicator Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3">
          <div className="flex items-center justify-between max-w-xl mx-auto">
            {[
              { num: 1, title: '健康诉求' },
              { num: 2, title: '医院专科' },
              { num: 3, title: '表观档案' },
              { num: 4, title: '跨国礼宾' },
              { num: 5, title: '通行护照' },
            ].map((step) => {
              const isPassed = currentStep > step.num;
              const isCurrent = currentStep === step.num;

              return (
                <div key={step.num} className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      isPassed
                        ? 'bg-teal-600 text-white'
                        : isCurrent
                        ? 'bg-slate-900 text-white ring-2 ring-teal-500'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isPassed ? <Check className="w-3.5 h-3.5" /> : step.num}
                  </div>
                  <span
                    className={`text-xs hidden sm:inline ${
                      isCurrent ? 'font-bold text-slate-900' : 'text-slate-500'
                    }`}
                  >
                    {step.title}
                  </span>
                  {step.num < 5 && (
                    <div className="w-4 sm:w-8 h-0.5 bg-slate-200 hidden xs:block" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Form Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* STEP 1: Patient Basic Info & Goal */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  第一步：就诊人基本信息与核心抗衰诉求
                </h3>
                <p className="text-slate-500 text-[11px]">
                  为确保医学委员会精准评估适应症，请填写真实健康诉求
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-700 font-medium block mb-1">就诊人姓名 / 护照英文拼音 *</label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="例如：ZHANG WEI / 张伟"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-medium block mb-1">生理实际年龄 (周岁) *</label>
                  <input
                    type="number"
                    min="20"
                    max="95"
                    value={patientAge}
                    onChange={(e) => setPatientAge(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-medium block mb-1">联系电话 (含国家代码) *</label>
                  <input
                    type="tel"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="+86 138-0000-0000"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-slate-700 font-medium block mb-1">接收预约函的电子邮箱 *</label>
                  <input
                    type="email"
                    required
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="vip_patient@domain.com"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-medium block mb-1.5">核心抗衰医学干预目标</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    '全面逆转DNA甲基化生物年龄 (DNAm Clock Reversal)',
                    '靶向清除全身衰老“僵尸细胞”与慢性微炎症 (Senolytics)',
                    '心血管微循环内皮保护与血管年龄年轻化',
                    '认知记忆力改善与脑部阿尔茨海默前瞻预防',
                    '线粒体生物能活化与深度体能/精力回春',
                    '高压氧深层组织修复与端粒长度延长',
                  ].map((goal) => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => setHealthGoal(goal)}
                      className={`cursor-pointer p-2.5 rounded-lg border text-left transition-colors ${
                        healthGoal === goal
                          ? 'border-teal-500 bg-teal-50 text-teal-900 font-semibold shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {goal}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Hospital & Department Selection */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  第二步：意向全球医学中心与特色科室
                </h3>
                <p className="text-slate-500 text-[11px]">
                  选择最适合您干预目标的全球顶尖衰老研究基地
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-slate-700 font-medium block">选择意向医学中心</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto p-1">
                  {HOSPITALS_DATA.map((h) => (
                    <div
                      key={h.id}
                      onClick={() => setSelectedHospitalId(h.id)}
                      className={`cursor-pointer p-3 rounded-xl border transition-all ${
                        selectedHospitalId === h.id
                          ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{h.name}</span>
                        <span className="text-[10px] text-teal-800 font-semibold">{h.city}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                        科室: {h.department.name}
                      </div>
                      <div className="text-[10px] text-teal-700 font-mono mt-0.5">
                        平均表观时钟回拨: {h.metrics.bioAgeDeltaAvg} 岁 · 排期约 {h.appointmentLeadTime}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Matched Specialist Display */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="font-bold text-slate-900">为您匹配的接诊科室与专家委员会</div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {currentHospital.department.leadScientist}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {currentHospital.department.name} · {currentHospital.department.leadTitle}
                    </div>
                    <div className="text-[11px] text-teal-700 font-medium mt-1">
                      优势技术: {currentHospital.advantages[0]}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Epigenetic & Biomarker Records */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  第三步：表观多组学档案与既往体检资料初审
                </h3>
                <p className="text-slate-500 text-[11px]">
                  可上传您近6个月内的血液生化或表观时钟商业检测报告
                </p>
              </div>

              <div className="space-y-3">
                <label className="text-slate-700 font-medium block">
                  您是否已做过商业化表观年龄检测？ (如TruAge, Elysium, Horvath Clock等)
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="priorTest"
                      checked={hasPriorTest === 'yes'}
                      onChange={() => setHasPriorTest('yes')}
                      className="accent-teal-600"
                    />
                    <span>是，已有检测数据 (可上传或携带报告)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="priorTest"
                      checked={hasPriorTest === 'no'}
                      onChange={() => setHasPriorTest('no')}
                      className="accent-teal-600"
                    />
                    <span>否，由医院现场建立第一份基线档案</span>
                  </label>
                </div>
              </div>

              {/* Upload Simulation Card */}
              <div className="p-6 border-2 border-dashed border-teal-200 rounded-xl bg-teal-50/30 text-center space-y-2">
                <FileText className="w-8 h-8 text-teal-600 mx-auto" />
                <div className="font-semibold text-slate-800">
                  点击模拟上传近6个月体检报告 / DNA甲基化报告 (PDF / JPG)
                </div>
                <div className="text-[11px] text-slate-500">
                  支持血液常规、高敏CRP、空腹胰岛素、甲状腺功能及心脑血管多模态报告 (单文件最大50MB)
                </div>
                <div className="pt-2">
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-teal-300 text-teal-700 font-medium text-[11px] inline-block shadow-xs">
                    ✓ 已自动关联个人健康数据加密保险箱
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
                提示：中心严格遵循HIPAA/GDPR国际医疗隐私保护标准，所有上传的基因与临床数据经不可逆散列加密，仅供本次会诊医生查阅。
              </div>
            </div>
          )}

          {/* STEP 4: Concierge & Telehealth */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  第四步：就诊方式选择与国际患者专属礼宾支持
                </h3>
                <p className="text-slate-500 text-[11px]">
                  提供全流程无障碍就医辅助，确保海外就诊高效安心
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  onClick={() => setConsultType('onsite')}
                  className={`cursor-pointer p-4 rounded-xl border transition-all ${
                    consultType === 'onsite'
                      ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-slate-900">前往海外医院现地深度就医 (On-site)</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    在中心专属实验室现场进行活细胞输注、高压氧仓治疗、深度单细胞测序采样。
                  </p>
                </div>

                <div
                  onClick={() => setConsultType('telehealth')}
                  className={`cursor-pointer p-4 rounded-xl border transition-all ${
                    consultType === 'telehealth'
                      ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold text-slate-900">远程跨国多学科视频会诊 (Telehealth MDT)</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    与首席科学家45分钟1对1双语视频会诊，出具表观干预方案与指导处方。
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <label className="text-slate-700 font-medium block">专属国际礼宾服务选项</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-lg border border-slate-200 bg-white">
                    <input
                      type="checkbox"
                      checked={needVisaLetter}
                      onChange={(e) => setNeedVisaLetter(e.target.checked)}
                      className="accent-teal-600 rounded"
                    />
                    <div>
                      <span className="font-semibold text-slate-900 block">
                        官方医疗就医邀请函 (Medical Visa Invitation Letter)
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        协助办理美国B2、瑞士/德国申根就医签或日本医疗滞在签证
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-lg border border-slate-200 bg-white">
                    <input
                      type="checkbox"
                      checked={needInterpreter}
                      onChange={(e) => setNeedInterpreter(e.target.checked)}
                      className="accent-teal-600 rounded"
                    />
                    <div>
                      <span className="font-semibold text-slate-900 block">
                        全程专业医学同声翻译与陪诊专员 (Bilingual Medical Interpreter)
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        消除任何语言障碍，精准传达复杂的分子生物学名词
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-slate-700 font-medium block mb-1">期望就诊日期</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>
          )}

          {/* STEP 5: Booking Confirmation & Digital Longevity Passport */}
          {currentStep === 5 && (
            <div className="space-y-4">
              {/* Celebratory Feedback Banner */}
              <div className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-md flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 shadow-inner">
                    <PartyPopper className="w-6 h-6 text-white animate-bounce" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base tracking-tight">
                        🎉 恭喜！国际抗衰诊疗申请提交成功！
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/25 text-[10px] font-bold tracking-wider uppercase backdrop-blur-xs">
                        已建档
                      </span>
                    </div>
                    <div className="text-xs text-emerald-50 leading-relaxed">
                      中心医学委员会与国际事务处已完成初审接收，将于24小时内通过加密邮件与您联系日程。
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={triggerCelebrationConfetti}
                  className="cursor-pointer hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold backdrop-blur-xs transition-colors shrink-0 shadow-xs"
                  title="再次燃放庆祝彩花"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>庆祝特效</span>
                </button>
              </div>

              {/* Digital Longevity Passport Card */}
              <div className="rounded-2xl border-2 border-teal-500 overflow-hidden shadow-lg bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-white p-6 space-y-4 relative">
                <div className="flex items-center justify-between border-b border-teal-500/30 pb-3">
                  <div>
                    <span className="text-[10px] text-teal-400 font-mono tracking-widest uppercase block">
                      CHRONOGENE GLOBAL PASSPORT
                    </span>
                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                      <span>国际长寿医学诊疗通行卡 (Digital Longevity Pass)</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    </h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block">通行码 / PASS ID</span>
                    <span className="text-base font-bold font-mono text-teal-300">
                      {bookingPassCode}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">就诊人</span>
                    <span className="font-bold text-white">{patientName || 'VIP 患者'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">就诊医院</span>
                    <span className="font-bold text-teal-300 truncate block">{currentHospital.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">专科医生</span>
                    <span className="font-bold text-white">{currentHospital.department.leadScientist}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">预定日期</span>
                    <span className="font-bold text-white font-mono">{preferredDate}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-300 space-y-1">
                  <div className="text-teal-200 font-semibold">就诊专科方向:</div>
                  <div>{currentHospital.department.name} · {healthGoal}</div>
                  <div className="text-slate-400 text-[10px]">
                    礼宾配套: {needVisaLetter ? '官方就医签证函已申请' : '无签证需求'} · {needInterpreter ? '全程医学同传已锁定' : '无需翻译'}
                  </div>
                </div>
              </div>

              {/* Action Buttons: Confetti / Print / Save */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={triggerCelebrationConfetti}
                  className="cursor-pointer px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 flex items-center gap-1.5 transition-colors"
                >
                  <PartyPopper className="w-3.5 h-3.5 text-teal-600" />
                  <span>燃放庆祝彩花 (Celebration)</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="cursor-pointer px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>打印预约确认函</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 px-6 flex items-center justify-between">
          <div>
            {currentStep > 1 && currentStep < 5 && (
              <button
                type="button"
                onClick={handleBack}
                className="cursor-pointer px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>上一步</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {currentStep < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="cursor-pointer px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
              >
                <span>{currentStep === 4 ? '提交并生成通行证' : '下一步'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer px-6 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs transition-colors"
              >
                完成并返回地图
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
