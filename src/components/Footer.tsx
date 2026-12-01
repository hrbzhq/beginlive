import React from 'react';
import { Globe, Shield, BookOpen, Newspaper, ArrowRight, Sparkles, Download, FileCode2, Video } from 'lucide-react';

interface FooterProps {
  onGoToNews?: () => void;
  onGoToStories?: () => void;
  onOpenOverviewVideo?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onGoToNews,
  onGoToStories,
  onOpenOverviewVideo,
}) => {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs mt-16">
      {/* Longevity News Preview Wire Banner */}
      <div className="bg-slate-950/90 border-b border-slate-800 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-300 min-w-0">
            <span className="font-mono text-[11px] font-semibold text-teal-400 uppercase tracking-wider shrink-0">
              ● 2026 前沿快讯
            </span>
            <span className="hidden md:inline text-slate-600" aria-hidden="true">·</span>
            <span className="truncate max-w-2xl text-slate-200 font-medium">
              ER-100 (OSK) 人体眼科重编程给药、DamAge 因果时钟与巴克 TPE+IVIG 逆龄临床突破
            </span>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            {onGoToStories && (
              <button
                onClick={onGoToStories}
                className="cursor-pointer inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-semibold transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>逆龄实证案例库</span>
              </button>
            )}

            {onGoToNews && (
              <button
                onClick={onGoToNews}
                className="cursor-pointer inline-flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 font-semibold transition-colors whitespace-nowrap"
              >
                <Newspaper className="w-3.5 h-3.5" />
                <span>长寿前沿资讯</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Globe className="w-4 h-4 text-teal-400" />
              <span>ChronoGene Global</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              全球基因表观遗传与长寿转化医学中心图鉴平台。连接国际患者与衰老生物学先驱实验室，呈现可量化的多组学长寿科研与就医路径。
            </p>
          </div>

          {/* Academic References */}
          <div className="space-y-2">
            <div className="text-white font-bold text-xs flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-teal-400" />
              <span>循证医学文献来源</span>
            </div>
            <ul className="space-y-1 text-slate-400 font-mono text-[11px]">
              <li>Nature Aging (2020–2026)</li>
              <li>Cell Metabolism · Epigenetics</li>
              <li>Aging Cell & GeroScience</li>
              <li>The Lancet Healthy Longevity</li>
            </ul>
          </div>

          {/* Core Terminology */}
          <div className="space-y-2">
            <div className="text-white font-bold text-xs">2026 前沿长寿医学词典</div>
            <ul className="space-y-1 text-slate-400">
              <li>• 因果时钟解耦 (DamAge vs AdaptAge)</li>
              <li>• 多系统评估 (SystemsAge 11-Organ / OMICmAge)</li>
              <li>• 人体可控重编程 (ER-100 AAV2-OSK Tet-On)</li>
              <li>• 血浆稀释与线粒体自噬 (TPE+IVIG / Urolithin A)</li>
            </ul>
          </div>

          {/* Legal / Medical Notice */}
          <div className="space-y-2">
            <div className="text-white font-bold text-xs flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-teal-400" />
              <span>医疗合规与隐私免责</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              科普互动与 AI 推演内容基于公开同行评议学术期刊及各大医院对外临床研究白皮书整理，仅用于健康知识普及与国际就诊引导，不作为个体化临床用药处方。
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div className="font-mono">
            © 2026 ChronoGene Global Longevity Center. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="/global-longevity-centers.html"
              download="环球抗衰老医学中心-静态版.html"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-teal-900/60 text-teal-300 border border-slate-700 hover:border-teal-600/60 transition-colors font-medium"
            >
              <Download className="w-3 h-3" />
              <span>下载静态单页版 (.html)</span>
            </a>
            <a
              href="/global-longevity-centers.html"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800/70 hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors font-medium"
            >
              <FileCode2 className="w-3 h-3" />
              <span>浏览独立静态网页</span>
            </a>
            {onOpenOverviewVideo && (
              <button
                type="button"
                onClick={onOpenOverviewVideo}
                className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-600/20 hover:bg-teal-600/35 text-teal-300 border border-teal-500/40 transition-colors font-medium"
              >
                <Video className="w-3 h-3" />
                <span>生成英文医学介绍视频 (.webm)</span>
              </button>
            )}
            <span className="hidden md:inline text-slate-700" aria-hidden="true">|</span>
            <span>HIPAA / GDPR 隐私合规</span>
            <span aria-hidden="true">·</span>
            <span>十四大衰老标志物循证框架</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
