import React, { useState, useEffect, useMemo } from 'react';
import {
  CHRONICLE_CHAPTERS,
  STARSHIP_PATIENT_PROFILE,
} from '../data/starshipChronicle';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Play,
  Pause,
  MessageSquareHeart,
  MapPin,
  Dna,
  Activity,
  Video,
} from 'lucide-react';
import { YouTubePublishStudioModal } from './YouTubePublishStudioModal';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';

interface StarshipStoryTheaterProps {
  onOpenConsultWithTopic?: (topic: string) => void;
}

export const StarshipStoryTheater: React.FC<StarshipStoryTheaterProps> = ({
  onOpenConsultWithTopic,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isYoutubeStudioOpen, setIsYoutubeStudioOpen] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const chapter = CHRONICLE_CHAPTERS[activeIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= CHRONICLE_CHAPTERS.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const trajectoryData = useMemo(
    () =>
      CHRONICLE_CHAPTERS.map((ch, idx) => ({
        stage: `第${ch.chapterNumber}章`,
        shortLabel: ch.dayTag.split(' · ')[0],
        表观生物年龄: ch.telemetry.bioAge,
        身份证实龄: ch.telemetry.chronologicalAge,
        DunedinPACE: ch.telemetry.dunedinPace,
        isCurrent: idx === activeIndex,
      })),
    [activeIndex]
  );

  const handleExportStoryMarkdown = () => {
    const lines: string[] = [
      `# ${STARSHIP_PATIENT_PROFILE.name} — 冲绳那霸「仙女座克莉丝号」飞船年轻化医疗全录`,
      ``,
      `- **患者背景**：${STARSHIP_PATIENT_PROFILE.heritage}`,
      `- **出发地**：${STARSHIP_PATIENT_PROFILE.origin}`,
      `- **就诊基地**：${STARSHIP_PATIENT_PROFILE.destination}`,
      `- **总逆龄轨迹**：身份证年龄 ${STARSHIP_PATIENT_PROFILE.chronologicalAge} 岁 · 干预前 ${STARSHIP_PATIENT_PROFILE.baselineBioAge} 岁 ➔ 第 90 天 ${STARSHIP_PATIENT_PROFILE.finalBioAge} 岁（净逆转 ${STARSHIP_PATIENT_PROFILE.totalReversal} 岁）`,
      ``,
      `---`,
      ``,
    ];

    CHRONICLE_CHAPTERS.forEach((ch) => {
      lines.push(`## 第 ${ch.chapterNumber} 章 · ${ch.title}`);
      lines.push(`*${ch.dayTag} · ${ch.location} · ${ch.facilityDeck}*`);
      lines.push(``);
      ch.narrative.forEach((p) => {
        lines.push(p);
        lines.push(``);
      });
      lines.push(`> **医疗记录 (${ch.medicalLog.physician})**`);
      lines.push(`> 方案：${ch.medicalLog.protocol}`);
      lines.push(`> 观察：${ch.medicalLog.observation}`);
      lines.push(``);
      lines.push(
        `关键指标：表观年龄 ${ch.telemetry.bioAge} 岁 | DunedinPACE ${ch.telemetry.dunedinPace}x/年 | IL-6 ${ch.telemetry.il6} pg/mL | ApoB ${ch.telemetry.apob} mg/dL | VO2 Max ${ch.telemetry.vo2Max} mL/kg/min | 端粒增幅 +${ch.telemetry.telomereDeltaPct}%`
      );
      lines.push(``);
      lines.push(`---`);
      lines.push(``);
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '德克萨斯爱尔兰人-冲绳那霸克莉丝号飞船返老纪实.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const ageDeltaFromStart = Number(
    (chapter.telemetry.bioAge - STARSHIP_PATIENT_PROFILE.baselineBioAge).toFixed(1)
  );

  return (
    <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Section Header */}
      <div className="p-6 sm:p-8 border-b border-slate-200 bg-slate-950 text-white">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-300">
              <span>跨星系长寿医疗纪实</span>
              <span aria-hidden="true">·</span>
              <span>仙女座克莉丝星座飞船医院</span>
              <span aria-hidden="true">·</span>
              <span>冲绳岛那霸基地泊位</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
              德州丘陵到那霸港：一位爱尔兰裔牧场主的克莉丝号返老全记录
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {STARSHIP_PATIENT_PROFILE.name} · {STARSHIP_PATIENT_PROFILE.heritage}。从美国德克萨斯州弗雷德里克斯堡出发，跨太平洋前往停靠在冲绳岛那霸湾的仙女系克莉丝星座生态飞船中心，经历因果时钟解耦、微重力血浆净滤与可控表观重编程，完成 90 天逆龄蜕变。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? '暂停自动推演' : '连续播放全剧'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsYoutubeStudioOpen(true)}
              className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Video className="w-3.5 h-3.5" />
              <span>生成 YouTube 视频与封面</span>
            </button>

            <button
              type="button"
              onClick={handleExportStoryMarkdown}
              className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出全篇故事病历</span>
            </button>

            {onOpenConsultWithTopic && (
              <button
                type="button"
                onClick={() =>
                  onOpenConsultWithTopic(
                    `克莉丝号飞船那霸基地医疗全录：${chapter.title}（${chapter.medicalLog.protocol}）`
                  )
                }
                className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquareHeart className="w-3.5 h-3.5" />
                <span>咨询本章医疗技术</span>
              </button>
            )}
          </div>
        </div>

        {/* Summary KPIs Strip */}
        <div className="mt-6 pt-5 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              出发地 → 停靠基地
            </div>
            <div className="text-sm font-semibold text-white mt-1">
              德州弗雷德里克斯堡 → 冲绳那霸
            </div>
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              启程前表观生理年龄
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-amber-300 mt-0.5">
              68.4 <span className="text-xs font-normal text-slate-400">岁 (实龄 64 岁)</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              第 90 天出舱复测
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-emerald-400 mt-0.5">
              56.2 <span className="text-xs font-normal text-slate-400">岁 (净逆转 -12.2 岁)</span>
            </div>
          </div>
          <div>
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              白细胞端粒总增幅
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-cyan-300 mt-0.5">
              +19.6 <span className="text-xs font-normal text-slate-400">% (Q-FISH 复核)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Console: Left 7-Chapter Rail + Right Story & Telemetry Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Navigation Column */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-2">
          <div className="px-2 pb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>全七章医疗旅程序列</span>
            <span className="font-mono tabular-nums">
              {activeIndex + 1} / {CHRONICLE_CHAPTERS.length}
            </span>
          </div>

          <div className="space-y-1.5">
            {CHRONICLE_CHAPTERS.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIndex(idx);
                  }}
                  className={`cursor-pointer w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-3 ${
                    selected
                      ? 'bg-white border-teal-500 shadow-xs text-slate-900'
                      : 'bg-transparent border-transparent hover:bg-white hover:border-slate-200 text-slate-600'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold tabular-nums shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${
                      selected
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {item.chapterNumber}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-teal-700 truncate">
                        {item.dayTag}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-500 shrink-0">
                        {item.telemetry.bioAge} 岁
                      </span>
                    </div>
                    <div
                      className={`text-sm font-bold mt-0.5 leading-snug ${
                        selected ? 'text-slate-900' : 'text-slate-800'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {item.location}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Narrative & Biomarker Stage */}
        <div className="lg:col-span-8 p-6 sm:p-8 space-y-6">
          {/* Chapter Artwork Viewport */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 aspect-16/9">
            {!failedImages[chapter.image] ? (
              <img
                src={chapter.image}
                alt={chapter.imageAlt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [chapter.image]: true }))
                }
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 flex flex-col items-center justify-center p-6 text-center text-slate-300">
                <Dna className="w-10 h-10 text-teal-400 mb-3" />
                <div className="text-sm font-semibold">{chapter.title}</div>
                <div className="text-xs text-slate-400 mt-1">{chapter.facilityDeck}</div>
              </div>
            )}

            {/* Measured Scrim Overlay */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-teal-300">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{chapter.location}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-300">{chapter.facilityDeck}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-1.5 leading-snug">
                {chapter.chapterNumber}. {chapter.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 mt-1">
                {chapter.subtitle}
              </p>
            </div>
          </div>

          {/* Narrative Prose */}
          <div className="space-y-4 text-[15px] leading-relaxed text-slate-700">
            {chapter.narrative.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {/* Clinical Deck Note (1px hairline border, no thick left bar) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-teal-700" />
                <span>随航医疗日志 · {chapter.medicalLog.physician}</span>
              </span>
              <span className="font-mono text-teal-700">{chapter.dayTag}</span>
            </div>
            <div className="text-xs text-slate-600">
              <strong className="text-slate-800">执行协议：</strong>
              {chapter.medicalLog.protocol}
            </div>
            <div className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-800">临床观察：</strong>
              {chapter.medicalLog.observation}
            </div>
          </div>

          {/* Live Stage Biomarker Metrics Grid */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2.5">
              <span>当前阶段实时生理指标 (Stage Telemetry)</span>
              <span className="font-mono tabular-nums text-teal-700">
                较启程变化: {ageDeltaFromStart > 0 ? `+${ageDeltaFromStart}` : ageDeltaFromStart} 岁
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              <div className="p-3 rounded-xl border border-slate-200 bg-white">
                <div className="text-[11px] text-slate-500">表观生物年龄</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {chapter.telemetry.bioAge}
                  <span className="text-[11px] font-normal text-slate-400 ml-1">岁</span>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-white">
                <div className="text-[11px] text-slate-500">衰老速率</div>
                <div className="text-lg font-bold font-mono tabular-nums text-teal-700 mt-0.5">
                  {chapter.telemetry.dunedinPace.toFixed(2)}
                  <span className="text-[11px] font-normal text-slate-400 ml-1">x/年</span>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-white">
                <div className="text-[11px] text-slate-500">炎性因子 IL-6</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {chapter.telemetry.il6.toFixed(1)}
                  <span className="text-[11px] font-normal text-slate-400 ml-1">pg/mL</span>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-white">
                <div className="text-[11px] text-slate-500">载脂蛋白 ApoB</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {chapter.telemetry.apob}
                  <span className="text-[11px] font-normal text-slate-400 ml-1">mg/dL</span>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-white">
                <div className="text-[11px] text-slate-500">最大摄氧量</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {chapter.telemetry.vo2Max}
                  <span className="text-[11px] font-normal text-slate-400 ml-1">mL/kg</span>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 bg-white">
                <div className="text-[11px] text-slate-500">端粒延长幅度</div>
                <div className="text-lg font-bold font-mono tabular-nums text-emerald-600 mt-0.5">
                  +{chapter.telemetry.telomereDeltaPct.toFixed(1)}
                  <span className="text-[11px] font-normal text-slate-400 ml-0.5">%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trajectory Curve Chart */}
          <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 sm:p-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider">
                  CH.01 → CH.07 EPIGENETIC AGE REVERSAL CURVE
                </div>
                <div className="text-sm font-semibold text-white mt-0.5">
                  德克兰全程七阶段表观生物年龄走势（虚线为实龄 64 岁基准）
                </div>
              </div>
              <span className="text-xs font-mono text-emerald-400 tabular-nums">
                终点净逆转 -12.4 岁 (相对启程)
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trajectoryData}
                  margin={{ top: 8, right: 16, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="bioAgeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="stage" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[52, 72]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <ReferenceLine
                    y={64}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{
                      value: '实龄 64 岁',
                      fill: '#fbbf24',
                      fontSize: 10,
                      position: 'insideTopRight',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="表观生物年龄"
                    stroke="#2dd4bf"
                    strokeWidth={2.5}
                    fill="url(#bioAgeFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Stepper Controls */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex((i) => Math.max(0, i - 1));
              }}
              className="cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>上一章</span>
            </button>

            <div className="hidden sm:flex items-center gap-1.5">
              {CHRONICLE_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIndex(idx);
                  }}
                  aria-label={`跳转至第${ch.chapterNumber}章`}
                  className={`cursor-pointer h-2 rounded-full transition-all ${
                    idx === activeIndex
                      ? 'w-7 bg-teal-600'
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              disabled={activeIndex === CHRONICLE_CHAPTERS.length - 1}
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex((i) => Math.min(CHRONICLE_CHAPTERS.length - 1, i + 1));
              }}
              className="cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-xs font-semibold text-white transition-colors"
            >
              <span>下一章</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <YouTubePublishStudioModal
        isOpen={isYoutubeStudioOpen}
        onClose={() => setIsYoutubeStudioOpen(false)}
      />
    </section>
  );
};
