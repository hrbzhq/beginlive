# ChronoGene 核心保留基线清单 (Protected Baseline Manifest)

- **基线标记代号 (Baseline Tag)**: `CHRONOGENE-BASELINE-2026-11-15`
- **建立日期**: `2026-11-15`
- **完整性校验清单**: `baseline-checksums.sha256`（含核心配置、前后端源码与 15 张定制视觉插画的精确 SHA-256 哈希）

> **未来升级保护规则**：今后每次进行版本迭代或功能升级前，请先阅读本文件并执行 `sha256sum -c baseline-checksums.sha256` 对比变更范围；严禁在未明确要求的情况下删除、改写或破坏下方标记为 **LOCKED / PROTECTED** 的核心数据、界面入口、存储键名及后端契约。

---

## 一、永久保留身份与核心静态资产 (LOCKED ASSETS)

| 资产 / 文件 | 保留内容说明 | 修改规则 |
| :--- | :--- | :--- |
| `metadata.json` | 应用名称 `"ChronoGene: Global Longevity & Epigenetics Interactive Map"` 与能力声明 | **禁止重命名** |
| `src/assets/images/*` (15 张) | 梅奥、哈佛、巴克、瑞士 La Prairie、夏里特、东大、协和、新加坡 NUHS、希巴、克里克、莫纳什实景与实验室卡通插画 + Dr. Chrono 医生头像 | **只增不删，禁止覆盖原始路径** |
| `src/data/hospitals.ts` | 11 所全球核心抗衰医学中心 ID、经纬度/地图坐标 (`mapX`, `mapY`)、科室带头人、技术标签及基线指标 | **保留全部 11 所中心 ID 与原始坐标系** |
| `src/data/hospitalFloorPlans.ts` | 医院 VR/AR 空间导航与三维楼层导览结构数据 | **保留对应 hospitalId 映射关系** |

---

## 二、七大主导航版块与保留功能契约 (`src/components/Navbar.tsx`)

1. **`map` · 仿真互动地图 (`CartoonWorldMap.tsx`)**
   - 保留 2D 卡通手绘世界地图定位与 11 家医院气泡联动 (`onSelectHospital`, `onBookHospital`, `onToggleCompare`)
   - 保留 Three.js 空间模式：`世界镜像` (Digital Twin Globe)、`元宇宙` (Navigable Spatial Campus)、`虚拟显示` (Stereo VR/Parallax/X-Ray)（`src/components/spatial/LongevitySpatialCanvas.tsx`）
   - 保留桌面级 WebGL **三维全息交互图层** (`HolographicMapLayer.tsx`)
   - 保留 **VR/AR HUD 高对比度抬头显示切换开关** (`VrArHudOverlay.tsx`)
   - 保留单院 **AR 空间导览** (`HospitalARViewer.tsx`)

2. **`comparison` · 多院横向对比 (`HospitalComparison.tsx`)**
   - 保留最多 3 院同屏对比槽位与三大经典区域对比预设
   - 保留六维能力叠加雷达图 (Recharts `RadarChart`)、个体化就医权重推荐评分、优胜指标高亮开关与 Markdown 简报导出

3. **`stories` · 逆龄实证案例 (`SuccessStoriesSection.tsx`)**
   - 保留按疗法分类/年龄段/关键词筛选与排序、队列前后表观年龄对比柱状图 (Recharts `BarChart`)
   - 保留 **AI 临床表观逆龄实证生成器**（对接 `POST /api/generate-story`）及单病例 `.md` 档案导出

4. **`lab` · 表观科普实验室 (`EpigeneticsLabSimulator.tsx`) — 下设 6 大保留子版块**
   - **`calculator` · 表观年龄测算 (标志物)** (`EpigeneticAgeCalculator.tsx`)：支持标志物滑块录入、`DamAge/AdaptAge` 与 `DunedinPACE` 计算、AI 方案推演 (`POST /api/longevity-protocol`) 及一键保存至历史趋势
   - **`risk-profiler` · 基因风险剖析 (DNA)** (`EpigeneticRiskProfiler.tsx`)：支持 4 套模拟 WGS/EPICv2 预设、`23andMe/VCF` 原始文本解析、9 大长寿 SNP 基因型实时切换、六通路 Recharts 雷达图、AI 基因组推演 (`POST /api/epigenetic-risk-protocol`) 及 `.md` 报告导出
   - **`history` · 逆龄历史趋势图** (`BiologicalAgeHistory.tsx` + `LongevityRechartsVisualizer.tsx`)：保留 Recharts 长期趋势图与历史记录增删改查
   - **`milestones` · 长寿里程碑与目标** (`LongevityMilestones.tsx`)：保留逆龄目标进度条、每日六项长寿习惯打卡及解锁勋章体系
   - **`quiz` · 抗衰知识闯关 (兑徽章)** (`LongevityKnowledgeQuiz.tsx` + `longevityQuizData.ts`)：保留 4 赛道 16 题科普题库、首次答对积分与连胜奖励、`8 枚虚拟徽章` 兑换/佩戴/证书导出
   - **`sandbox` · 前沿分子沙盘**：保留十四大衰老标志物与分子修饰交互探索

5. **`news` · 长寿前沿资讯 (`LongevityNews.tsx`)**
   - 保留 `GET /api/longevity-news`（含 Google Search Grounding 与 2025–2026 权威基准兜底）
   - 保留分类/关键词检索、科研影响分/日期排序、文献收藏夹及精读笔记 `.md` 导出

6. **`booking` · 五步就医流程 (`BookingConciergeSection.tsx` + `AppointmentModal.tsx`)**
   - 保留五步国际转诊交互步进工作台、院方排期评估器、行前检验清单勾选及 `.md` 导出，并与 `AppointmentModal` 预约弹窗无缝衔接

7. **`reviews` · 患者实证评价 (`PatientReviewsSection.tsx`)**
   - 保留动态聚合统计、五大疗法平均逆龄幅度 Recharts 横向柱状图、多维筛选排序、临床参考点赞及实名评价发布表单

8. **全局浮动顾问与医院详情 (`LiveConsultationDrawer.tsx` + `HospitalDetailModal.tsx` + `Footer.tsx`)**
   - 保留 Dr. Chrono 右下角实时咨询抽屉与医院专科详情模态窗

---

## 三、受保护的浏览器持久化存储键 (LOCKED `localStorage` KEYS)

未来升级**严禁更改或废弃**以下键名，以免丢失用户已有测量曲线、习惯打卡、闯关积分、徽章及自定义评价：

- `chronogene_bio_age_history_v1` — 表观生物年龄历史测量曲线数据
- `chronogene_lifestyle_habit_logs_v1` — 每日长寿生活方式打卡记录
- `chronogene_longevity_goal_v1` — 个人生理年龄逆转目标设定
- `chronogene_longevity_quiz_state_v1` — 知识闯关可用积分、累计声望、掌握题库与已兑换/佩戴虚拟徽章
- `chronogene_previsit_checklist_v1` — 五步国际就医行前生物标志物检验核对清单
- `chronogene_helpful_reviews_v1` — 患者实证评价「临床参考价值」点赞状态
- `chronogene_saved_news_articles_v1` — 长寿前沿资讯文献收藏夹
- `chronogene_custom_reviews_v1` — 用户自主提交的公开随访评价档案

---

## 四、受保护的服务端 API 路由 (`server.ts`)

- `POST /api/consult` — Dr. Chrono 实时咨询与医院上下文问答
- `GET /api/longevity-news` — 2025–2026 长寿前沿文献实时 Grounding / 精选基准接口
- `POST /api/generate-story` — 个性化逆龄实证案例生成器
- `POST /api/longevity-protocol` — 生物标志物表观长寿方案 AI 推演
- `POST /api/epigenetic-risk-protocol` — DNA SNP 风险剖析预防协议 AI 推演

---

## 五、基线核验命令

当未来准备进行功能修改或升级后，可在终端运行以下命令验证保留核心资产是否被意外修改：

```bash
sha256sum -c baseline-checksums.sha256
```
