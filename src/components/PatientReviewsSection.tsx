import React, { useState, useMemo, useEffect } from 'react';
import { Hospital, PatientReview } from '../data/hospitals';
import {
  MessageSquarePlus,
  CheckCircle2,
  User,
  Search,
  ThumbsUp,
  ArrowUpDown,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface PatientReviewsSectionProps {
  hospitals: Hospital[];
  onAddReview: (hospitalId: string, review: Omit<PatientReview, 'id' | 'date' | 'verified'>) => void;
  onBookHospital: (hospital: Hospital) => void;
}

const STORAGE_KEY_HELPFUL_REVIEWS = 'chronogene_helpful_reviews_v1';

const CATEGORY_LABELS: Record<PatientReview['category'], string> = {
  epigenetics: 'DNA甲基化重塑',
  senolytics: 'Senolytics清除',
  stemcell: '细胞外泌体活化',
  hbot: '高压氧端粒延展',
  mitochondria: '线粒体自噬代谢',
};

export const PatientReviewsSection: React.FC<PatientReviewsSectionProps> = ({
  hospitals,
  onAddReview,
  onBookHospital,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedHospitalFilter, setSelectedHospitalFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'reversal' | 'newest' | 'rating' | 'helpful'>('reversal');
  const [isAddingReview, setIsAddingReview] = useState<boolean>(false);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HELPFUL_REVIEWS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HELPFUL_REVIEWS, JSON.stringify(helpfulVotes));
    } catch {
      // Ignore quota errors
    }
  }, [helpfulVotes]);

  // Form states
  const [targetHospitalId, setTargetHospitalId] = useState<string>(hospitals[0]?.id || 'mayo-clinic');
  const [authorName, setAuthorName] = useState('');
  const [authorCountry, setAuthorCountry] = useState('中国');
  const [authorAge, setAuthorAge] = useState(50);
  const [reviewCategory, setReviewCategory] = useState<PatientReview['category']>('epigenetics');
  const [treatmentName, setTreatmentName] = useState('DNA甲基化时钟评估与干预');
  const [bioDelta, setBioDelta] = useState(-3.8);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  // Collect all reviews enriched with hospital info & deterministic base helpful count
  const allReviews = useMemo(() => {
    const list: Array<
      PatientReview & {
        hospitalName: string;
        hospitalId: string;
        baseHelpful: number;
      }
    > = [];
    hospitals.forEach((h, hIdx) => {
      h.reviews.forEach((r, rIdx) => {
        list.push({
          ...r,
          hospitalName: h.name,
          hospitalId: h.id,
          baseHelpful: 14 + ((hIdx * 7 + rIdx * 5) % 23),
        });
      });
    });
    return list;
  }, [hospitals]);

  // Live computed aggregate stats
  const aggregateStats = useMemo(() => {
    const totalReviewsRecorded = hospitals.reduce((acc, h) => acc + h.reviewsCount, 0);
    const avgSatisfaction = (
      hospitals.reduce((acc, h) => acc + h.metrics.patientSatisfaction, 0) / hospitals.length
    ).toFixed(1);
    const avgDelta =
      allReviews.length > 0
        ? (allReviews.reduce((acc, r) => acc + r.bioAgeDelta, 0) / allReviews.length).toFixed(1)
        : '-3.8';
    const avgStar =
      allReviews.length > 0
        ? (allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length).toFixed(2)
        : '4.95';

    // Category breakdown for Recharts
    const catStats = (Object.keys(CATEGORY_LABELS) as PatientReview['category'][]).map((cat) => {
      const items = allReviews.filter((r) => r.category === cat);
      const meanReversal =
        items.length > 0
          ? Number(
              (
                items.reduce((acc, item) => acc + Math.abs(item.bioAgeDelta), 0) / items.length
              ).toFixed(2)
            )
          : 0;
      return {
        category: CATEGORY_LABELS[cat],
        meanReversalYears: meanReversal,
        sampleCount: items.length,
      };
    });

    return {
      totalReviewsRecorded,
      avgSatisfaction,
      avgDelta,
      avgStar,
      catStats,
    };
  }, [hospitals, allReviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allReviews.filter((r) => {
      const matchCat = selectedCategory === 'all' || r.category === selectedCategory;
      const matchHosp = selectedHospitalFilter === 'all' || r.hospitalId === selectedHospitalFilter;
      const matchQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q) ||
        r.treatmentTaken.toLowerCase().includes(q) ||
        r.hospitalName.toLowerCase().includes(q) ||
        r.author.toLowerCase().includes(q);
      return matchCat && matchHosp && matchQuery;
    });

    return list.sort((a, b) => {
      if (sortBy === 'reversal') return a.bioAgeDelta - b.bioAgeDelta; // more negative = larger reversal
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'helpful') {
        const aVotes = a.baseHelpful + (helpfulVotes[a.id] ? 1 : 0);
        const bVotes = b.baseHelpful + (helpfulVotes[b.id] ? 1 : 0);
        return bVotes - aVotes;
      }
      return b.date.localeCompare(a.date);
    });
  }, [allReviews, selectedCategory, selectedHospitalFilter, searchQuery, sortBy, helpfulVotes]);

  const toggleHelpful = (reviewId: string) => {
    setHelpfulVotes((prev) => ({
      ...prev,
      [reviewId]: !prev[reviewId],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;

    onAddReview(targetHospitalId, {
      author: authorName.trim(),
      country: authorCountry,
      age: Number(authorAge),
      treatmentTaken: treatmentName.trim() || CATEGORY_LABELS[reviewCategory],
      bioAgeDelta: Number(bioDelta),
      rating: Number(rating),
      title: title.trim() || '患者临床实证体验分享',
      comment: comment.trim(),
      category: reviewCategory,
    });

    setIsAddingReview(false);
    setAuthorName('');
    setTitle('');
    setComment('');
    setSubmitNotice('您的实名随访评价已发布并永久保存至本地病例点评档案！');
    window.setTimeout(() => setSubmitNotice(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono font-semibold text-teal-700 uppercase tracking-wider block">
            REAL-WORLD MULTI-CENTER CLINICAL OUTCOMES
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            全球患者表观遗传抗衰实证与多维评价
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
            汇总北美、欧洲与亚太中心随访患者的真实 DNA 甲基化时钟逆转数据、服务满意度评分及分疗法疗效分布。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddingReview((v) => !v)}
          className="cursor-pointer px-4 py-2.5 text-xs font-semibold rounded-xl bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center gap-2 whitespace-nowrap self-start md:self-center transition-colors"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>{isAddingReview ? '收起填写表单' : '分享您的抗衰就医经历'}</span>
        </button>
      </div>

      {submitNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{submitNotice}</span>
        </div>
      )}

      {/* Live Aggregate Metrics + Therapy Efficacy Recharts BarChart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 5 Cols: Live Computed KPI Grid */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
            <span className="text-xs text-slate-500">全中心综合好评率</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-teal-700 tabular-nums mt-2">
              {aggregateStats.avgSatisfaction}%
            </span>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums mt-1">
              累计 {aggregateStats.totalReviewsRecorded}+ 随访
            </span>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
            <span className="text-xs text-slate-500">样本平均生物时钟逆转</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-cyan-700 tabular-nums mt-2">
              {aggregateStats.avgDelta} 岁
            </span>
            <span className="text-[11px] text-slate-400 mt-1">
              全血 DNA 甲基化芯片实测
            </span>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
            <span className="text-xs text-slate-500">随访病例平均评分</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-amber-600 tabular-nums mt-2">
              {aggregateStats.avgStar} ★
            </span>
            <span className="text-[11px] text-slate-400 mt-1">
              覆盖 {hospitals.length} 大全球重点中心
            </span>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between">
            <span className="text-xs text-slate-500">真实随访详评档案</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-emerald-700 tabular-nums mt-2">
              {allReviews.length} 份
            </span>
            <span className="text-[11px] text-slate-400 mt-1">支持按疗法/中心交叉筛选</span>
          </div>
        </div>

        {/* Right 7 Cols: Obsidian Recharts Efficacy Distribution */}
        <div className="lg:col-span-7 bg-slate-900 text-white rounded-2xl border border-slate-800 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <div className="text-[11px] font-mono text-teal-400 uppercase tracking-wider">
                MEAN BIO-AGE REVERSAL BY MODALITY
              </div>
              <h3 className="text-sm font-bold text-white mt-0.5 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-teal-400" />
                <span>各类干预疗法患者实测平均逆龄幅度 (年)</span>
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-400">实测 ΔYears</span>
          </div>

          <div className="h-44 w-full mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={aggregateStats.catStats}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 'dataMax + 1']}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  unit="y"
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={108}
                  tick={{ fill: '#cbd5e1', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value: unknown) => [`-${value} 岁`, '平均表观逆转']}
                />
                <Bar dataKey="meanReversalYears" fill="#14b8a6" radius={[0, 6, 6, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Write Review Form */}
      {isAddingReview && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 border border-teal-300 space-y-4 text-xs"
        >
          <div className="font-bold text-sm text-slate-900">
            实名患者随访评价提交表单（保存至本地档案并实时计入中心统计）
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="text-slate-700 font-medium block mb-1">就诊医学中心</label>
              <select
                value={targetHospitalId}
                onChange={(e) => setTargetHospitalId(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              >
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-700 font-medium block mb-1">疗法所属分类</label>
              <select
                value={reviewCategory}
                onChange={(e) => setReviewCategory(e.target.value as PatientReview['category'])}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              >
                {(Object.keys(CATEGORY_LABELS) as PatientReview['category'][]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-700 font-medium block mb-1">就诊人称呼</label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="例如：王女士 (资深投资人)"
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              />
            </div>
            <div>
              <label className="text-slate-700 font-medium block mb-1">所在地 & 实际年龄</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={authorCountry}
                  onChange={(e) => setAuthorCountry(e.target.value)}
                  className="w-1/2 p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
                <input
                  type="number"
                  min="20"
                  max="90"
                  value={authorAge}
                  onChange={(e) => setAuthorAge(Number(e.target.value))}
                  className="w-1/2 p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-slate-700 font-medium block mb-1">接受的核心干预方案</label>
              <input
                type="text"
                value={treatmentName}
                onChange={(e) => setTreatmentName(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              />
            </div>
            <div>
              <label className="text-slate-700 font-medium block mb-1">实测表观时钟变化 (岁)</label>
              <input
                type="number"
                step="0.1"
                value={bioDelta}
                onChange={(e) => setBioDelta(Number(e.target.value))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono"
              />
            </div>
            <div>
              <label className="text-slate-700 font-medium block mb-1">总体体验评分</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              >
                <option value="5">★★★★★ 5星 远超预期</option>
                <option value="4">★★★★☆ 4星 满意推荐</option>
                <option value="3">★★★☆☆ 3星 一般</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-slate-700 font-medium block mb-1">评价标题</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="概括您的核心改善，例如：精力明显改善，深睡比例提升，生化指标年轻化"
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
            />
          </div>

          <div>
            <label className="text-slate-700 font-medium block mb-1">详细心得与生理改善细节</label>
            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="请分享海外医院接待、医学专家会诊耐心度、随访报告详尽程度等..."
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsAddingReview(false)}
              className="cursor-pointer px-4 py-2 rounded-lg border border-slate-200 text-slate-700"
            >
              取消
            </button>
            <button
              type="submit"
              className="cursor-pointer px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold"
            >
              正式提交公开评价
            </button>
          </div>
        </form>
      )}

      {/* Multi-Facet Filter & Sort Console */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: '全部干预疗法' },
            { id: 'epigenetics', label: 'DNA甲基化时钟重塑' },
            { id: 'senolytics', label: 'Senolytics清除' },
            { id: 'stemcell', label: '细胞活化与外泌体' },
            { id: 'hbot', label: '高压氧端粒延展' },
            { id: 'mitochondria', label: '线粒体代谢活化' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id)}
              className={`cursor-pointer px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                selectedCategory === tab.id
                  ? 'bg-teal-600 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索症状改善、干预方案或患者关键字..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-500"
            />
          </div>

          <select
            value={selectedHospitalFilter}
            onChange={(e) => setSelectedHospitalFilter(e.target.value)}
            className="cursor-pointer p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium"
          >
            <option value="all">全部国际医学中心 ({hospitals.length})</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="cursor-pointer flex-1 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium"
            >
              <option value="reversal">按表观时钟逆龄幅度排序 (最显著优先)</option>
              <option value="helpful">按临床认同数排序</option>
              <option value="newest">按最新随访日期排序</option>
              <option value="rating">按综合评分排序</option>
            </select>
          </div>
        </div>
      </div>

      {/* Patient Review Cards Grid */}
      {filteredReviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500 space-y-2">
          <div>当前筛选条件下暂无匹配的患者实证评价</div>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedHospitalFilter('all');
              setSearchQuery('');
            }}
            className="cursor-pointer text-teal-700 font-semibold hover:underline"
          >
            清空全部筛选条件
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.map((rev) => {
            const matchedHospital = hospitals.find((h) => h.id === rev.hospitalId);
            const hasVoted = Boolean(helpfulVotes[rev.id]);
            const voteTotal = rev.baseHelpful + (hasVoted ? 1 : 0);

            return (
              <div
                key={rev.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Author Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center text-xs shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs">{rev.author}</span>
                          {rev.verified && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>真实随访认证</span>
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {rev.country} · {rev.age}岁 · {rev.date}
                        </div>
                      </div>
                    </div>

                    <div className="text-amber-500 text-sm font-bold shrink-0">
                      {'★'.repeat(rev.rating)}
                    </div>
                  </div>

                  {/* Treatment & Bio Age Metric */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono text-slate-400 block">
                        {CATEGORY_LABELS[rev.category]}
                      </span>
                      <span className="font-semibold text-slate-900 block truncate">
                        {rev.hospitalName}
                      </span>
                      <span className="text-[11px] text-slate-600 block truncate">
                        {rev.treatmentTaken}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] text-teal-800 block">表观时钟回退</span>
                      <span className="text-base font-bold font-mono text-teal-700 tabular-nums">
                        {rev.bioAgeDelta} 岁
                      </span>
                    </div>
                  </div>

                  {/* Review Body */}
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{rev.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleHelpful(rev.id)}
                    className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      hasVoted
                        ? 'bg-teal-50 border-teal-300 text-teal-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>临床参考价值</span>
                    <span className="font-mono tabular-nums font-semibold">({voteTotal})</span>
                  </button>

                  {matchedHospital && (
                    <button
                      type="button"
                      onClick={() => onBookHospital(matchedHospital)}
                      className="cursor-pointer text-xs font-semibold text-teal-700 hover:text-teal-800"
                    >
                      预约同款中心 →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
