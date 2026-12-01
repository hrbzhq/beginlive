import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Search,
  ExternalLink,
  RefreshCw,
  Award,
  Globe,
  Dna,
  ShieldCheck,
  Building2,
  Calendar,
  ArrowRight,
  MessageSquareHeart,
  BookOpenCheck,
  Bookmark,
  Download,
  CheckCircle2,
} from 'lucide-react';

export interface LongevityArticle {
  id: string;
  title: string;
  englishTitle?: string;
  source: string;
  date: string;
  category: '表观重编程' | 'Senolytics抗衰' | 'DNA甲基化时钟' | '端粒与线粒体' | '临床人体试验';
  summary: string;
  impactScore: number;
  keyBiomarkers?: string;
  institution?: string;
  url?: string;
  verified: boolean;
}

export interface LongevityNewsData {
  sourceType: 'live_grounded' | 'curated_benchmark';
  lastUpdated: string;
  overviewSynthesis?: string;
  searchQueries?: string[];
  groundingSources?: { title: string; url: string }[];
  articles: LongevityArticle[];
}

interface LongevityNewsProps {
  onOpenConsultWithTopic?: (topic: string) => void;
  onGoToHospitalBooking?: () => void;
}

const CATEGORIES = ['全部', '表观重编程', 'Senolytics抗衰', 'DNA甲基化时钟', '端粒与线粒体', '临床人体试验'] as const;

const STORAGE_KEY_SAVED_ARTICLES = 'chronogene_saved_news_articles_v1';

export const LongevityNews: React.FC<LongevityNewsProps> = ({
  onOpenConsultWithTopic,
  onGoToHospitalBooking,
}) => {
  const [data, setData] = useState<LongevityNewsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'impact' | 'date'>('impact');
  const [savedOnly, setSavedOnly] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVED_ARTICLES);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SAVED_ARTICLES, JSON.stringify(savedIds));
    } catch {
      // Ignore quota errors
    }
  }, [savedIds]);

  const fetchNews = async (showRefreshAnimation = false) => {
    if (showRefreshAnimation) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch('/api/longevity-news');
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }
      const json: LongevityNewsData = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to load longevity news:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const articles = data?.articles || [];

  const toggleSaveArticle = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = articles.filter((art) => {
      const matchesCat = selectedCategory === '全部' || art.category === selectedCategory;
      const matchesSaved = !savedOnly || savedIds.includes(art.id);
      const matchesSearch =
        q === '' ||
        art.title.toLowerCase().includes(q) ||
        (art.englishTitle && art.englishTitle.toLowerCase().includes(q)) ||
        art.summary.toLowerCase().includes(q) ||
        (art.institution && art.institution.toLowerCase().includes(q)) ||
        (art.keyBiomarkers && art.keyBiomarkers.toLowerCase().includes(q));
      return matchesCat && matchesSaved && matchesSearch;
    });

    return list.sort((a, b) => {
      if (sortBy === 'date') return b.date.localeCompare(a.date);
      return b.impactScore - a.impactScore;
    });
  }, [articles, selectedCategory, savedOnly, savedIds, searchQuery, sortBy]);

  const handleExportReadingNotes = () => {
    const exportList = savedOnly || savedIds.length > 0
      ? articles.filter((a) => savedIds.includes(a.id))
      : filteredArticles;
    const lines = [
      `# ChronoGene 2026 长寿前沿文献精读摘要 (${exportList.length} 篇)`,
      ``,
      `- **生成时间**：${new Date().toLocaleString('zh-CN')}`,
      ...(data?.overviewSynthesis ? [`- **全局研究趋势**：${data.overviewSynthesis}`, ``] : []),
      ...exportList.flatMap((art) => [
        `## ${art.title}`,
        `- **来源与机构**：${art.source} · ${art.institution || '国际合作队列'} · ${art.date} · 科研影响分 ${art.impactScore}`,
        `- **重点靶点/标志物**：${art.keyBiomarkers || '多组学时钟'}`,
        `- **研究摘要**：${art.summary}`,
        art.url ? `- **溯源链接**：${art.url}` : '',
        ``,
      ]),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ChronoGene-Longevity-Research-Notes.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setExportNotice(`已导出 ${exportList.length} 篇前沿文献摘要笔记 (.md)`);
    window.setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header & Search Grounding Status */}
      <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-teal-900/50 relative overflow-hidden">
        {/* Decorative background grid and glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-1/3 w-80 h-80 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>Google Search Grounding 实时循证医学检索 · 同行评议学术源</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans">
              全球基因表观遗传与长寿前沿突破资讯
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              汇聚 Nature、Nature Aging、Cell 等期刊及哈佛、梅奥、巴克研究所 2025–2026 最新进展：涵盖 ER-100 人体表观重编程试验、DamAge/SystemsAge 因果与多器官时钟、TPE+IVIG 血浆置换、Urolithin A 线粒体自噬及 GLP-1/SGLT2i 保护循证数据。
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => fetchNews(true)}
              disabled={isRefreshing || loading}
              className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600/80 hover:bg-teal-600 active:bg-teal-700 text-white text-xs font-semibold shadow-md border border-teal-400/30 transition-all duration-200 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? '检索全球前沿文献中...' : '刷新最新长寿突破'}</span>
            </button>
          </div>
        </div>

        {/* Synthesis Overview Callout */}
        {data?.overviewSynthesis && (
          <div className="mt-6 pt-6 border-t border-teal-800/40 relative z-10">
            <div className="flex items-start gap-3 bg-teal-900/30 backdrop-blur-xs p-4 rounded-2xl border border-teal-700/40">
              <BookOpenCheck className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <span className="font-bold text-teal-300 block">AI 循证全球长寿趋势洞察：</span>
                <p className="text-slate-200 leading-relaxed font-sans">
                  {data.overviewSynthesis}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Grounding Web Search Badges */}
        {data?.searchQueries && data.searchQueries.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="text-[11px] text-teal-400 font-medium flex items-center gap-1">
              <Search className="w-3 h-3" />
              实时检索索引:
            </span>
            {data.searchQueries.map((query, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 bg-slate-800/80 border border-slate-700 text-slate-300 rounded-lg text-[11px] font-mono"
              >
                {query}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Verified Grounding Citations Banner */}
      {data?.groundingSources && data.groundingSources.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>检索溯源文献平台 (Verified Academic Grounding Chunks)：</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {data.groundingSources.map((source, index) => (
              <a
                key={index}
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg text-xs font-medium transition-colors"
              >
                <Globe className="w-3 h-3 text-teal-600" />
                <span className="max-w-[200px] truncate">{source.title}</span>
                <ExternalLink className="w-3 h-3 text-teal-500" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Filter, Bookmark & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                savedOnly
                  ? 'bg-amber-50 border-amber-400 text-amber-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="tabular-nums">仅看收藏 ({savedIds.length})</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="cursor-pointer px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium"
            >
              <option value="impact">按科研影响值排序</option>
              <option value="date">按最新发表时间排序</option>
            </select>

            <button
              type="button"
              onClick={handleExportReadingNotes}
              className="cursor-pointer px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-teal-400" />
              <span>导出文献笔记 (.md)</span>
            </button>

            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索靶点、期刊、机构..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {exportNotice && (
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>

      {/* Loading Skeleton (clean static placeholder without animate-pulse) */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-5 w-24 bg-slate-100 rounded-lg" />
                <div className="h-4 w-16 bg-slate-100 rounded" />
              </div>
              <div className="h-6 w-3/4 bg-slate-100 rounded" />
              <div className="h-4 w-full bg-slate-100 rounded" />
              <div className="h-4 w-5/6 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Articles Grid */}
      {!loading && (
        <>
          {filteredArticles.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-slate-600 font-medium text-sm">未找到与关键词相关的文献突破</p>
              <button
                onClick={() => {
                  setSelectedCategory('全部');
                  setSearchQuery('');
                }}
                className="text-xs text-teal-600 font-semibold hover:underline"
              >
                清空筛选条件并查看全部
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group hover:border-teal-300 relative"
                >
                  <div className="space-y-4">
                    {/* Meta row: Category, Impact score, Date */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                            article.category === '表观重编程'
                              ? 'bg-purple-100 text-purple-700'
                              : article.category === 'Senolytics抗衰'
                              ? 'bg-amber-100 text-amber-800'
                              : article.category === 'DNA甲基化时钟'
                              ? 'bg-cyan-100 text-cyan-800'
                              : article.category === '端粒与线粒体'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {article.category}
                        </span>

                        <span className="flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200/60 tabular-nums">
                          <Award className="w-3.5 h-3.5 text-teal-600" />
                          <span>科研影响值 {article.impactScore}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-slate-400 text-xs tabular-nums">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{article.date}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors leading-snug">
                        {article.title}
                      </h3>
                      {article.englishTitle && (
                        <p className="text-slate-400 text-xs mt-1 italic font-sans leading-tight">
                          {article.englishTitle}
                        </p>
                      )}
                    </div>

                    {/* Institution and Journal badge */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {article.institution && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                          <Building2 className="w-3.5 h-3.5 text-slate-500" />
                          <span>{article.institution}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                        <Globe className="w-3.5 h-3.5 text-teal-600" />
                        <span>{article.source}</span>
                      </span>
                    </div>

                    {/* Scientific Summary */}
                    <p className="text-xs text-slate-600 leading-relaxed font-sans bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                      {article.summary}
                    </p>

                    {/* Key Biomarkers */}
                    {article.keyBiomarkers && (
                      <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                        <Dna className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-slate-700">关键生物学靶点/指标：</strong>{' '}
                          {article.keyBiomarkers}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onOpenConsultWithTopic?.(article.title)}
                        className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 transition-colors"
                      >
                        <MessageSquareHeart className="w-3.5 h-3.5 text-teal-600" />
                        <span>咨询此疗法进展</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSaveArticle(article.id)}
                        className={`cursor-pointer inline-flex items-center gap-1 text-xs font-medium transition-colors ${
                          savedIds.includes(article.id)
                            ? 'text-amber-700 font-semibold'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{savedIds.includes(article.id) ? '已收藏' : '收藏'}</span>
                      </button>
                    </div>

                    {article.url && (
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-medium transition-colors"
                      >
                        <span>查看学术原文</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Clinical Trial & Hospital Bridge Callout */}
      <div className="bg-gradient-to-r from-teal-50 via-cyan-50 to-emerald-50 rounded-2xl p-6 border border-teal-200/80 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Dna className="w-4 h-4 text-teal-700 shrink-0" />
            <h4 className="text-sm font-bold text-teal-900">
              如何将前沿文献转化为您的个性化干预方案？
            </h4>
          </div>
          <p className="text-xs text-teal-800/80 max-w-2xl leading-relaxed">
            上述科研突破均已在本平台收录的全球十大抗衰医学中心（梅奥、哈佛、巴克、瑞士La Prairie等）建立了对应的特色科室或人体临床招募通道。通过国际就诊流程，可直接对接对应实验室专家团队。
          </p>
        </div>

        <button
          onClick={onGoToHospitalBooking}
          className="cursor-pointer shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
        >
          <span>申请国际临床通道预约</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
