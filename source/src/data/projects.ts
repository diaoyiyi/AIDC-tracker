// ============================================================
// 美国 AIDC 追踪数据库
// 采集日期：2026-09-01
// 核对规则：
//  - verified      两个及以上独立来源一致，或有一级来源（官方公告/SEC/政府文件）
//  - single-source 仅单一来源
//  - estimated     基于公开信息的推算，字段内注明口径
// 所有数据均可追溯至 sources 中的链接。
// ============================================================

export interface Source {
  label: string;
  url?: string;
  date?: string;
}

export type Tone = 'support' | 'oppose' | 'mixed' | 'neutral';

export interface SentimentEvent {
  date: string;
  tone: Tone;
  title: string;
}

export interface TimelineEvent {
  date: string;
  event: string;
}

export type Phase = 0 | 1 | 2 | 3 | 4;
// 0 并网申请 | 1 许可审批 | 2 主体施工 | 3 设备进场/部分投产 | 4 全面投运

export type Verification = 'verified' | 'single-source' | 'estimated';

export interface Project {
  id: string;
  name: string;
  operator: string;          // 运营/建设方
  ultimateOwner: string;     // 最终归属/受益方
  phase: Phase;
  statusLabel: string;
  city: string;
  county: string;
  state: string;
  lat: number;
  lng: number;
  operationalMW?: number;    // 已投运容量（MW）
  plannedMW?: number;        // 规划总容量（MW）
  capacityNote?: string;
  investmentNote: string;    // 投资规模说明（含口径）
  committedUSD?: number;     // 承诺投资额（美元，用于汇总；无可靠数字则留空）
  financingTags: string[];   // 融资方式标签
  financingDetail: string;
  // 债务 / 股权拆分（美元）。无公开精确数字时只写 note 作结构性描述，不编造比例
  financingBreakdown?: { debtUSD?: number; equityUSD?: number; otherUSD?: number; note: string; sources?: Source[] };
  chips?: string;
  power: string;             // 电力来源
  grid: string;              // 所在电网/公用事业
  timeline: TimelineEvent[];
  sentiment: SentimentEvent[];
  verification: Verification;
  sources: Source[];
}

export const PHASE_LABELS: Record<Phase, string> = {
  0: '并网申请',
  1: '许可审批',
  2: '主体施工',
  3: '设备进场 / 部分投产',
  4: '全面投运',
};

export const VERIFICATION_LABELS: Record<Verification, string> = {
  verified: '已核实（多源）',
  'single-source': '单一信源',
  estimated: '推算值',
};

export const projects: Project[] = [
  {
    id: 'stargate-abilene',
    name: 'Stargate · Abilene 园区',
    operator: 'Crusoe / Lancium（建设运营），Oracle（云服务）',
    ultimateOwner: 'Stargate 合资公司：OpenAI、SoftBank、Oracle、MGX',
    phase: 3,
    statusLabel: '部分投产，持续扩建',
    city: 'Abilene',
    county: 'Taylor County',
    state: 'TX',
    lat: 32.4487,
    lng: -99.7331,
    operationalMW: 824,
    plannedMW: 1200,
    capacityNote: '园区规划 1.2 GW；Epoch AI 估算 2026-11-01 时点已达 1.02M H100 等效 / 824 MW IT / $31.2B，园区按 Epoch 口径基本建成。2026-03 OpenAI/Oracle 取消 600 MW 扩建计划（融资谈判未果）。',
    investmentNote: 'Stargate 项目整体承诺 4 年最高 $500B / 10 GW（2025-01 白宫公告）；至 2026 年中已扩展至 7 个美国站点、承诺投资超 $400B。Abilene 园区单体投资未单独披露，业界估算在数百亿美元级（推算值）。',
    committedUSD: 400_000_000_000,
    financingTags: ['合资股权 (JV)', '项目融资', '债务融资'],
    financingDetail: 'Stargate 为独立合资实体，OpenAI 承担运营责任、SoftBank 承担财务责任；初始股权出资方含 SoftBank、OpenAI、Oracle、MGX，并叠加项目层面债务融资。Oracle 另与 OpenAI 签署约 $300B / 5 年算力合同（2027 起）。NVIDIA 另承诺最高 $100B 投资 OpenAI 绑定芯片采购。',
    financingBreakdown: {
      equityUSD: 52_000_000_000,
      debtUSD: 7_100_000_000,
      note: 'JV 级初始股权合计约 $52B：SoftBank 约 $19B（40%）、OpenAI 约 $19B（40%）、Oracle 约 $7B、MGX 约 $7B；其余资金为 LP 出资 + 项目层面债务，未披露精确拆分。站点层面（Abilene 专属）：Crusoe/Blue Owl/Primary Digital JV 总额 $15B（一期股权 $3.4B + 二期约 $11.6B，2025-05），另由 JPMorgan 牵头银团提供 $7.1B 二期建设贷款（Newmark 安排，2025-05-22 新闻稿）。注意区分合资公司层面与站点层面两套口径。',
      sources: [
        { label: 'OpenAI 官方公告：Announcing The Stargate Project', url: 'https://openai.com/index/announcing-the-stargate-project/', date: '2025-01' },
        { label: 'Introl：Stargate JV 股权结构解析', url: 'https://introl.com/blog/stargate-project-ai-infrastructure-investment', date: '2025' },
        { label: 'Newmark 新闻稿：$7.1B 建设贷款（Abilene JV 二期）', url: 'https://www.nmrk.com/insights/press-releases/newmark-facilitates-7-1-billion-construction-loan-to-develop-ai-data-center', date: '2025-05' },
        { label: 'Savrn：North American Data Center Capital Atlas', url: 'https://savrn.com/data-center-capital-atlas', date: '2026-08-27' },
      ],
    },
    chips: '规划容纳 45 万+ NVIDIA GB200；2025 年中起运行早期训练负载',
    power: '现场燃气发电 + 电网混合',
    grid: 'ERCOT',
    timeline: [
      { date: '2025-01', event: '白宫官宣 Stargate 项目，$500B / 10 GW 承诺' },
      { date: '2025 年中', event: '首批建筑通电，运行 GB200 早期训练负载' },
      { date: '2026-03', event: '取消 Abilene 600 MW 扩建（融资未果），存量 1.2 GW 按计划推进' },
      { date: '2026 年中', event: '已投运约 0.59 GW；全美站点扩至 7 个、规划超 7 GW' },
      { date: '2026-08', event: '报道：Meta 洽谈承接园区剩余容量（NVIDIA 已付 $1.5 亿定金锁定潜在租约）；Oracle 计划 2026 年发债+股权融资最高 $50B' },
      { date: '2026-11', event: 'Epoch AI 估算园区算力达 1.02M H100 等效 / 824 MW IT（2026-11-01 时点），1.2 GW 园区基本建成' },
    ],
    sentiment: [
      { date: '2025', tone: 'support', title: 'Abilene 地方政府提供税收减免，社区整体欢迎投资与就业' },
      { date: '2025–2026', tone: 'mixed', title: '当地对用水量与电价上涨存在担忧（德州干旱背景）' },
      { date: '2026', tone: 'mixed', title: '独立卫星追踪指出部分建筑进度落后于官宣口径' },
      { date: '2026', tone: 'mixed', title: '冬季多日停电曾影响液冷设备，报道 OpenAI 与 Crusoe 关系趋紧、新增容量转向其他站点' },
    ],
    verification: 'verified',
    sources: [
      { label: 'OpenAI 官方公告：Announcing The Stargate Project', url: 'https://openai.com/index/announcing-the-stargate-project/', date: '2025-01' },
      { label: 'Introl：Stargate JV 股权结构解析', url: 'https://introl.com/blog/stargate-project-ai-infrastructure-investment', date: '2025' },
      { label: 'Data Center Knowledge：FLOPS vs Megawatts 2026', url: 'https://www.datacenterknowledge.com/supercomputers/flops-vs-megawatts-who-s-winning-in-2026-supercomputing-', date: '2026-07' },
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
      { label: 'Sterling Charts：AI Data Center Buildout 2026', url: 'https://sterlingcharts.com/sectors/data-centers/buildout', date: '2026-07' },
      { label: 'The Compute Wire：Stargate Abilene 融资与伙伴动态', url: 'https://thecomputewire.com/blog/stargate-in-abilene-openai-oracle-financing-the-largest-us-ai-data-center/', date: '2026-08-16' },
      { label: 'CTAIO：The Largest AI Data Centers in 2026', url: 'https://ctaio.dev/en/ai-infrastructure/largest-ai-data-centers/', date: '2026-10-20' },
    ],
  },
  {
    id: 'meta-hyperion',
    name: 'Meta Hyperion',
    operator: 'Meta（自建自营）',
    ultimateOwner: 'Meta Platforms（与 Blue Owl 合资 SPV 持有资产）',
    phase: 2,
    statusLabel: '主体施工中',
    city: 'Delhi（Richland Parish）',
    county: 'Richland Parish',
    state: 'LA',
    lat: 32.4554,
    lng: -91.4929,
    plannedMW: 5000,
    operationalMW: 0,
    capacityNote: '初期约 2 GW，规划数年内容量提升至 5 GW；占地约 2,250 英亩。',
    investmentNote: 'Meta 披露园区完全扩建后投资将超 $50B（2026-07 口径）；2025-10 与 Blue Owl 达成约 $27B 合资融资（Blue Owl 基金持 80%、Meta 持 20%）。配套 Entergy 新建 3 座燃气联合循环电厂约 2.3 GW 已获批；一期 2027 部分供电、2028 全面建成。',
    committedUSD: 27_000_000_000,
    financingTags: ['合资 SPV', '债务融资', '表外融资'],
    financingDetail: '约 $27B 合资结构：Blue Owl 管理基金持股约 80%，Meta 保留约 20% 股权及运营权，资产置于表外 SPV；债务为 A+ 评级私募证券（PIMCO 锚定约 $18B、BlackRock 约 $3B，票面 +225bp），Morgan Stanley 独家顾问；Meta 提供 16 年剩余价值担保（RVG），建成后以经营租赁回租。配套 Entergy Louisiana 新建燃气机组供电。',
    financingBreakdown: {
      debtUSD: 27_000_000_000,
      equityUSD: 9_500_000_000,
      note: '债务：A+ 评级私募证券约 $27B（PIMCO / BlackRock 等认购）；股权：Blue Owl 现金出资约 $7B + 约 $2.5B 股权层，Meta 以土地+在建工程出资并获一次性约 $3B 分配。注意：公开报道中 "$27B" 同时被用作 JV 总开发成本与债务规模，两种口径存在重叠，此处按官方披露口径拆分（Meta IR 2025-10-21）。',
      sources: [
        { label: 'Meta 官方新闻稿：Hyperion 合资（IR）', url: 'https://investor.atmeta.com/investor-news/press-release-details/2025/Meta-Announces-Joint-Venture-with-Blue-Owl-Capital-to-Develop-Hyperion-Data-Center/default.aspx', date: '2025-10' },
        { label: 'Global Data Center Hub：Hyperion 融资结构解析', url: 'https://globaldatacenterhub.com/en/news/29-billion-hyperion-financing-redefines-ai-infrastructure', date: '2025-10' },
      ],
    },
    power: 'Entergy 新建燃气电厂（规划中核电选项）',
    grid: 'MISO / Entergy Louisiana',
    timeline: [
      { date: '2024-12', event: '官宣路易斯安那园区，初始投资 $10B+' },
      { date: '2025-07', event: 'Meta 命名 Hyperion，披露 5 GW 远期规划' },
      { date: '2025-10', event: '与 Blue Owl 完成约 $27B 合资融资' },
      { date: '2026', event: '主体施工中，Entergy 配套燃气机组获批' },
    ],
    sentiment: [
      { date: '2024–2025', tone: 'support', title: '州政府与 Richland Parish 大力支持，提供税收优惠（乡村地区就业）' },
      { date: '2025–2026', tone: 'oppose', title: '居民与消费者权益组织担忧 Entergy 新建燃气机组成本转嫁至电费' },
      { date: '2025', tone: 'mixed', title: '环保组织关注湿地用水与排放问题' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Meta 官方新闻稿：Hyperion 合资融资（IR）', url: 'https://investor.atmeta.com/investor-news/press-release-details/2025/Meta-Announces-Joint-Venture-with-Blue-Owl-Capital-to-Develop-Hyperion-Data-Center/default.aspx', date: '2025-10' },
      { label: 'AI Data Center Index：Under Construction 2026', url: 'https://aidatacenterindex.com/status/under-construction/', date: '2026-06' },
      { label: 'Axis Intelligence：AI Data Center Cost per MW 2026', url: 'https://axis-intelligence.com/ai-data-center-cost-per-mw/', date: '2026-07' },
      { label: 'IB Interview：Data Center Real Estate（Blue Owl $27B 结构）', url: 'https://ibinterviewquestions.com/guides/real-estate-investment-banking/data-center-real-estate-ai-demand-surge', date: '2026-06' },
    ],
  },
  {
    id: 'meta-prometheus',
    name: 'Meta Prometheus',
    operator: 'Meta（自建自营）',
    ultimateOwner: 'Meta Platforms',
    phase: 4,
    statusLabel: '已投运',
    city: 'New Albany',
    county: 'Licking County',
    state: 'OH',
    lat: 40.0811,
    lng: -82.8087,
    operationalMW: 820,
    plannedMW: 1000,
    capacityNote: '约 1 GW 训练集群，公司口径已投运约 820 MW（2026 年）；Epoch AI 2026-10-30 时点估算 536k H100 等效 / 471 MW IT（较其 9 月口径下调，两口径并列），远期规划上调至 1,164k / 1,022 MW（2028-07 时点）。',
    investmentNote: '未单独披露；Meta 2026 年资本开支指引收窄至 $130–145B（2026 Q2 财报，此前 $125–145B），大部分投向 GPU 与自建数据中心。',
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: 'Meta 资产负债表内资本开支；2026-01 与 TerraPower、Oklo、Vistra 签署核电供电协议支持该站点。',
    power: '电网 + 核电 PPA（TerraPower / Oklo / Vistra）',
    grid: 'PJM / AEP Ohio',
    timeline: [
      { date: '2025-07', event: 'Meta 官宣 Prometheus，目标 2026 年上线' },
      { date: '2026-01', event: '签署多项核电供电协议' },
      { date: '2026', event: '投运，约 820 MW 容量' },
    ],
    sentiment: [
      { date: '2025–2026', tone: 'support', title: 'New Albany 已有 Intel/ Google 等集群，地方对数据中心接受度较高' },
      { date: '2026', tone: 'mixed', title: '俄亥俄州居民电价上涨引发对数据中心用电的公共讨论' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Data Center Knowledge：FLOPS vs Megawatts 2026', url: 'https://www.datacenterknowledge.com/supercomputers/flops-vs-megawatts-who-s-winning-in-2026-supercomputing-', date: '2026-07' },
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
      { label: 'HostingSeekers：Best GPU Clusters 2026', url: 'https://www.hostingseekers.com/blog/best-gpu-clusters-for-ai-training/', date: '2026-07' },
    ],
  },
  {
    id: 'xai-colossus-1',
    name: 'xAI Colossus 1',
    operator: 'xAI',
    ultimateOwner: 'xAI（私有；2026 年并入 SpaceX 体系，报道口径不一）',
    phase: 4,
    statusLabel: '已投运',
    city: 'Memphis',
    county: 'Shelby County',
    state: 'TN',
    lat: 35.0474,
    lng: -90.0263,
    operationalMW: 425,
    plannedMW: 425,
    capacityNote: '2024-09 上线 10 万块 H100，122 天建成（前 Electrolux 工厂改造）；后扩至 20 万+ GPU。',
    investmentNote: '未披露；xAI 通过多轮股权+债务融资筹资（2025 年报道合计超 $100 亿），芯片支出业界估算数十亿美元（推算值）。',
    financingTags: ['私募股权', '债务融资'],
    financingDetail: '私有公司：股权融资（a16z、红杉等参投报道）+ 约 $5B 债务融资（2025 年报道）；无 SEC 披露义务，透明度低。',
    financingBreakdown: {
      debtUSD: 5_000_000_000,
      equityUSD: 5_000_000_000,
      note: 'xAI 公司层面 2025 年报道口径：约 $5B 债务（Morgan Stanley 牵头发债，遭部分机构冷遇报道）+ 约 $5B 股权轮；为公司层面融资、非 Colossus 1 站点专属，且无 SEC 披露，属单一信源口径。',
    },
    chips: '10 万 H100 起步，扩至 20 万+（H100/H200）',
    power: '现场燃气轮机（曾因许可问题引发争议）+ 电网',
    grid: 'TVA / MLGW',
    timeline: [
      { date: '2024-06', event: '官宣孟菲斯选址' },
      { date: '2024-09', event: 'Colossus 上线，10 万 GPU，122 天建成' },
      { date: '2025', event: '扩容至 20 万+ GPU；燃气轮机许可争议发酵' },
    ],
    sentiment: [
      { date: '2024–2025', tone: 'oppose', title: 'Boxtown 社区与环保组织抗议未许可燃气轮机造成的空气污染' },
      { date: '2025', tone: 'oppose', title: 'Earthjustice / SELC 代表 NAACP 就未许可燃气轮机排放提起诉讼（约 18 台机组 / 495 MW，密西西比侧另获批 41 台）' },
      { date: '2024–2025', tone: 'support', title: '孟菲斯市政府与商会支持，强调就业与税基' },
    ],
    verification: 'verified',
    sources: [
      { label: 'HostingSeekers：Best GPU Clusters 2026', url: 'https://www.hostingseekers.com/blog/best-gpu-clusters-for-ai-training/', date: '2026-07' },
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
      { label: 'Datavault：AI Data Centers in 2026', url: 'https://datavault.com.pk/ai-data-centers-in-2026/', date: '2026-07' },
    ],
  },
  {
    id: 'xai-colossus-2',
    name: 'xAI Colossus 2（MACROHARDRR）',
    operator: 'xAI',
    ultimateOwner: 'xAI（私有）',
    phase: 3,
    statusLabel: '部分投产，激进扩建',
    city: 'Southaven / Greater Memphis',
    county: 'DeSoto County',
    state: 'MS',
    lat: 34.9889,
    lng: -90.0126,
    operationalMW: 661,
    plannedMW: 2000,
    capacityNote: '目标 2 GW、规划达 100 万 GPU 级；至 2026 年初 Memphis/Southaven 综合体约 55.5 万块 GPU、近 2 GW 用电，为 Epoch AI 追踪的全球最大单点 AI 集群（1.4M H100 等效）。',
    investmentNote: '未披露；仅芯片支出估算约 $18B（推算值）。',
    financingTags: ['私募股权', '债务融资', '母公司注资'],
    financingDetail: '延续 xAI 股权+债务融资结构；2026 年 SpaceX 与 xAI 合并报道后资金安排口径待官方确认（单一信源）。',
    financingBreakdown: {
      note: '无站点级公开拆分；资金来自 xAI 公司层面股权+债务轮次（见 Colossus 1 条目），2026 年并入 SpaceX 体系报道后口径待确认（单一信源，未录入数字）。2026-08 报道 xAI 寻求约 $12B 债务融资支持扩建（DCD 口径，单一信源，未录入数字）；2026-07 报道 xAI 发债票息约 12.5%（TechTimes 引述，单一信源，未录入数字）。',
    },
    chips: 'H100/H200 + Blackwell GB200/GB300，NVIDIA Spectrum-X 网络',
    power: '现场燃气轮机自发电为主（绕开并网排队）',
    grid: 'TVA / Entergy Mississippi',
    timeline: [
      { date: '2025', event: '收购 Southaven 场地，启动 Colossus 2' },
      { date: '2026-01', event: '综合体达约 55.5 万 GPU、近 2 GW' },
      { date: '2026 年中', event: '持续扩建，目标百万 GPU 级' },
      { date: '2026-08', event: '报道：Anthropic 与 SpaceXAI 签署全期约 $45B 算力合同（含提前终止条款，单一信源）' },
      { date: '2026 H2', event: 'Epoch 目录归属口径改为 SpaceXAI；第三栋楼 MACROHARDRR 在 Southaven 持续改造（媒体报道）' },
    ],
    sentiment: [
      { date: '2025–2026', tone: 'oppose', title: '跨州空气质量争议延续，密西西比侧环评审查受关注' },
      { date: '2026', tone: 'support', title: '密西西比州政府提供激励并欢迎扩张' },
      { date: '2026', tone: 'mixed', title: '报道 $80M 灰水处理厂项目暂停，环保议题持续' },
    ],
    verification: 'verified',
    sources: [
      { label: 'TechTimes：Fed 前瞻与 AI 发债成本', url: 'https://www.techtimes.com/articles/319827/20260707/fed-minutes-due-wednesday-nine-hawkish-dots-warshs-deliberate-silence.htm', date: '2026-07-07' },
      { label: 'HostingSeekers：Best GPU Clusters 2026', url: 'https://www.hostingseekers.com/blog/best-gpu-clusters-for-ai-training/', date: '2026-07' },
      { label: 'Data Center Knowledge：FLOPS vs Megawatts 2026', url: 'https://www.datacenterknowledge.com/supercomputers/flops-vs-megawatts-who-s-winning-in-2026-supercomputing-', date: '2026-07' },
      { label: 'AI Data Center Index：Under Construction 2026', url: 'https://aidatacenterindex.com/status/under-construction/', date: '2026-06' },
      { label: 'Sahm Capital：Anthropic 长约与 Neocloud 盘点', url: 'https://www.sahmcapital.com/news/content/anthropic-secures-riot-for-20-years-coreweaves-backlog-explodeswhich-neocloud-stocks-should-traders-watch-now-2026-08-13', date: '2026-08' },
      { label: 'Savrn：North American Data Center Capital Atlas', url: 'https://savrn.com/data-center-capital-atlas', date: '2026-08-27' },
    ],
  },
  {
    id: 'msft-fairwater-wi',
    name: 'Microsoft Fairwater · Wisconsin',
    operator: 'Microsoft（自建自营）',
    ultimateOwner: 'Microsoft',
    phase: 3,
    statusLabel: '首期投运，园区在建',
    city: 'Mount Pleasant',
    county: 'Racine County',
    state: 'WI',
    lat: 42.7203,
    lng: -87.8504,
    operationalMW: 442,
    plannedMW: 3300,
    capacityNote: '园区规划总容量约 3.3 GW（4 栋 Fairwater 建筑，2027 年末建成）；首栋约 1 GW 已上线；2026-01 县批准新增 15 栋建筑。',
    investmentNote: '初始公告 $3.3B，后追加至 $4B+（园区扩建）；Epoch AI  Frontier Data Centers Hub 估算全部建成后总资本开支超 $100B（推算值，含多期扩建）。',
    committedUSD: 4_000_000_000,
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: '微软资产负债表内资本开支；公司层面 FY2025 AI 数据中心投资约 $80B（公司披露）。',
    chips: 'NVIDIA GB200/GB300 集群，数十万 GPU 级',
    power: '电网 + 闭环液冷（号称运营期近零耗水）',
    grid: 'PJM / We Energies',
    timeline: [
      { date: '2023-2024', event: '官宣 Mount Pleasant 园区（原 Foxconn 地块），$3.3B' },
      { date: '2025', event: '部分工程一度暂停后恢复；追加投资' },
      { date: '2026-06', event: '首期上线（首栋设施建成投运），与 Atlanta 园区以专用 AI 网络互联' },
      { date: '2028（计划）', event: '第二栋 Fairwater 设施预计建成' },
    ],
    sentiment: [
      { date: '2023–2025', tone: 'mixed', title: 'Foxconn 项目失败前科使当地对大型科技承诺持审慎态度' },
      { date: '2025', tone: 'oppose', title: '部分居民反对输电线与变电站扩建，担忧电价' },
      { date: '2026', tone: 'support', title: '州政府肯定实际建设与就业落地' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Axis Intelligence：AI Data Center Cost per MW 2026', url: 'https://axis-intelligence.com/ai-data-center-cost-per-mw/', date: '2026-07' },
      { label: 'Data Center Knowledge：FLOPS vs Megawatts 2026', url: 'https://www.datacenterknowledge.com/supercomputers/flops-vs-megawatts-who-s-winning-in-2026-supercomputing-', date: '2026-07' },
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
    ],
  },
  {
    id: 'msft-fairwater-atlanta',
    name: 'Microsoft Fairwater · Atlanta',
    operator: 'Microsoft（自建自营）',
    ultimateOwner: 'Microsoft',
    phase: 4,
    statusLabel: '已投运',
    city: 'Fayetteville',
    county: 'Fayette County',
    state: 'GA',
    lat: 33.4487,
    lng: -84.4549,
    operationalMW: 859,
    plannedMW: 1000,
    capacityNote: '已投运约 859 MW（Epoch AI），2026 年底预计超 700 MW–1 GW IT 容量；与 Wisconsin 园区通过专用 AI 广域网组成"超级工厂"。',
    investmentNote: '未单独披露（计入微软整体 capex）。',
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: '微软资产负债表内资本开支。',
    power: '电网（无现场发电）',
    grid: 'SERC / Georgia Power',
    timeline: [
      { date: '2025', event: '园区分期建设并陆续投运' },
      { date: '2026', event: '达 859 MW，与 Fairwater WI 互联成网' },
    ],
    sentiment: [
      { date: '2025–2026', tone: 'mixed', title: '佐治亚州公用事业委员会就数据中心导致的电价上涨展开审查' },
    ],
    verification: 'verified',
    sources: [
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
      { label: 'Datavault：AI Data Centers in 2026', url: 'https://datavault.com.pk/ai-data-centers-in-2026/', date: '2026-07' },
    ],
  },
  {
    id: 'aws-rainier',
    name: 'Amazon Project Rainier',
    operator: 'AWS（为 Anthropic 建设）',
    ultimateOwner: 'Amazon（Anthropic 为锚定租户）',
    phase: 3,
    statusLabel: '首期投运，分期扩建',
    city: 'New Carlisle',
    county: 'St. Joseph County',
    state: 'IN',
    lat: 41.7003,
    lng: -86.5095,
    operationalMW: 1037,
    plannedMW: 2200,
    capacityNote: '已投运约 1.04 GW IT（Epoch AI 2026-10-28 时点：818k H100 等效 / 1,037 MW，Epoch 追踪口径全球最大在运 AI 站点）；ITK 2026-05 估算为约 500 MW（7/30 栋上线）——两来源存在口径差异，并列呈现。规划 30 栋、2.2 GW；2026-03 报道突破 1 GW。',
    investmentNote: '$11B（AWS 官方口径）；2026-04 Anthropic 承诺未来十年在 AWS 支出超 $100B，换取最高 5 GW 专属容量。',
    committedUSD: 11_000_000_000,
    financingTags: ['企业自有资金 (capex)', '长期租约绑定'],
    financingDetail: 'Amazon 资产负债表内投资；Anthropic 长期算力采购合同（$100B+ / 10 年）构成收入端绑定。',
    chips: 'AWS Trainium 2 自研芯片，数十万颗（非 NVIDIA 路线的最大集群）',
    power: '电网',
    grid: 'PJM / AEP (Indiana Michigan Power)',
    timeline: [
      { date: '2024', event: '官宣 New Carlisle 园区，$11B' },
      { date: '2025 年末', event: '首期投运，Claude 模型训练负载上线' },
      { date: '2026-03', event: '突破 1 GW 电力容量' },
      { date: '2026-04', event: 'Anthropic 承诺 $100B+ AWS 支出 / 5 GW 专属容量' },
    ],
    sentiment: [
      { date: '2024–2025', tone: 'mixed', title: '农田转工业用地引发部分居民反对；县议会最终批准税优' },
      { date: '2026', tone: 'support', title: '地方肯定建设进度与就业兑现' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Datavault：AI Data Centers in 2026', url: 'https://datavault.com.pk/ai-data-centers-in-2026/', date: '2026-07' },
      { label: 'Sterling Charts：AI Data Center Buildout 2026', url: 'https://sterlingcharts.com/sectors/data-centers/buildout', date: '2026-07' },
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
    ],
  },
  {
    id: 'aws-pennsylvania',
    name: 'AWS · 宾州 AI 园区群（Susquehanna）',
    operator: 'AWS / Talen Energy（场地）',
    ultimateOwner: 'Amazon',
    phase: 2,
    statusLabel: '主体施工中',
    city: 'Salem Township 等',
    county: 'Luzerne County',
    state: 'PA',
    lat: 41.08,
    lng: -76.19,
    plannedMW: 1920,
    capacityNote: 'Susquehanna 核电站旁园区 + 宾州其他规划园区合计约 1.92 GW。Epoch AI 2026-08 新增收录 "AWS Berwick" 站点（应为 Susquehanna 旁园区）：当前 81k H100 等效 / 108 MW（IT），规划 145k / 169 MW。',
    investmentNote: 'AWS 宣布宾州投资 $20B+（含多个园区）；Epoch 模型估算 Berwick 站点当前 $4.1B、规划 $6.4B（推算值）。',
    committedUSD: 20_000_000_000,
    financingTags: ['企业自有资金 (capex)', '核电 PPA'],
    financingDetail: 'Amazon 收购 Talen 核电旁数据中心场地并签署核电 PPA（960 MW 级，FERC 审批后扩容）。',
    power: 'Susquehanna 核电站直供 PPA',
    grid: 'PJM / PPL',
    timeline: [
      { date: '2024-03', event: 'AWS 以 $6.5 亿收购 Talen Cumulus 园区' },
      { date: '2025', event: '官宣宾州 $20B 投资计划' },
      { date: '2026', event: '园区建设中' },
    ],
    sentiment: [
      { date: '2024–2025', tone: 'mixed', title: '核电直供协议引发 FERC 层面对电网公平性的争议（其他用户分摊输电费）' },
      { date: '2025', tone: 'support', title: '宾州政府大力招商，强调核能+AI 产业组合' },
    ],
    verification: 'verified',
    sources: [
      { label: 'AI Data Center Index：Under Construction 2026', url: 'https://aidatacenterindex.com/status/under-construction/', date: '2026-06' },
      { label: 'Epoch AI：AI Data Centers Directory（AWS Berwick）', url: 'https://epoch.ai/data/ai-data-centers/directory', date: '2026-08' },
    ],
  },
  {
    id: 'vantage-frontier',
    name: 'Vantage "Frontier"（Stargate 站点）',
    operator: 'Vantage Data Centers',
    ultimateOwner: 'Vantage（Stargate 体系客户：OpenAI / Oracle）',
    phase: 2,
    statusLabel: '主体施工中',
    city: 'Shackelford County',
    county: 'Shackelford County',
    state: 'TX',
    lat: 32.73,
    lng: -99.35,
    plannedMW: 1400,
    capacityNote: '规划 1.4 GW（10 栋建筑）；首栋计划 2026 下半年交付。',
    investmentNote: 'Vantage 官宣投资 $25B+。',
    committedUSD: 25_000_000_000,
    financingTags: ['开发商股权', '项目融资', '长期租约'],
    financingDetail: 'Vantage（DigitalBridge 旗下）以开发商股权+项目层面债务建设，绑定 Stargate 体系长期算力租约。',
    financingBreakdown: {
      debtUSD: 22_000_000_000,
      equityUSD: 3_000_000_000,
      note: '总投资约 $25B = JPMorgan + MUFG 牵头债务融资约 $22B + Silver Lake / DigitalBridge 股权约 $3B（Black Ridge Research 2026 年报道口径）。',
      sources: [
        { label: 'Black Ridge Research：Data Center Major Projects 2026', url: 'https://blackridgeresearch.com/blog/data-center-market-analysis-and-major-projects-report-2026', date: '2026' },
      ],
    },
    power: '现场燃气微电网 + 电网',
    grid: 'ERCOT',
    timeline: [
      { date: '2025-08', event: '官宣 Frontier 园区，$25B+ / 1.4 GW' },
      { date: '2026', event: '首栋建筑施工，预计 H2 交付' },
    ],
    sentiment: [
      { date: '2025–2026', tone: 'support', title: '乡村县欢迎税基与就业；用水议题有讨论但反对声浪有限' },
    ],
    verification: 'verified',
    sources: [
      { label: 'AI Data Center Index：Under Construction 2026', url: 'https://aidatacenterindex.com/status/under-construction/', date: '2026-06' },
      { label: 'Black Ridge Research：Vantage Frontier $25B 融资结构', url: 'https://blackridgeresearch.com/blog/data-center-market-analysis-and-major-projects-report-2026', date: '2026' },
      { label: 'NextBigFuture：Major AI Data Center Builds 2026–2028', url: 'https://www.nextbigfuture.com/2026/06/major-ai-data-center-build-projects-timelines-status-2026-2028.html', date: '2026-06' },
    ],
  },
  {
    id: 'qts-richmond',
    name: 'QTS Richmond（Sandston）',
    operator: 'QTS Data Centers',
    ultimateOwner: 'QTS（Blackstone 旗下）',
    phase: 4,
    statusLabel: '已投运',
    city: 'Sandston',
    county: 'Henrico County',
    state: 'VA',
    lat: 37.5235,
    lng: -77.3189,
    operationalMW: 854,
    capacityNote: '已投运约 854 MW（Epoch AI 追踪），为弗吉尼亚最大单体园区之一。',
    investmentNote: '未单独披露（计入 Blackstone/QTS 整体投资；QTS 管线投资规模为数百亿美元级）。',
    financingTags: ['私募基金持有', '开发商融资'],
    financingDetail: 'Blackstone 2021 年以约 $10B 私有化 QTS；后续以私募资本+开发商债务滚动开发。',
    power: '电网',
    grid: 'PJM / Dominion Energy',
    timeline: [{ date: '2026', event: '达 854 MW 投运容量' }],
    sentiment: [
      { date: '2025–2026', tone: 'mixed', title: '弗吉尼亚全州范围对数据中心扩张与输电成本的立法审查加强' },
    ],
    verification: 'single-source',
    sources: [
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
    ],
  },
  {
    id: 'google-pryor',
    name: 'Google Pryor（北园区）',
    operator: 'Google（自建自营）',
    ultimateOwner: 'Alphabet',
    phase: 4,
    statusLabel: '已投运',
    city: 'Pryor',
    county: 'Mayes County',
    state: 'OK',
    lat: 36.3084,
    lng: -95.3169,
    operationalMW: 454,
    capacityNote: '已投运约 454 MW；Google 在俄克拉荷马持续扩建（MidAmerica 工业园）。Epoch 目录口径：当前 637k H100 等效 / 368 MW（IT）/ $13.9B（2026-11 H100 当量换算自 763k 修订；与本行 454 MW 口径不同，并列注明）。',
    investmentNote: 'Google 2025 宣布美国 AI 数据中心投资 $75B（公司层面口径）。',
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: 'Alphabet 资产负债表内资本开支。',
    power: '电网 + 可再生能源采购',
    grid: 'SPP / GRDA',
    timeline: [{ date: '2026', event: '北园区达 454 MW' }],
    sentiment: [
      { date: '2025', tone: 'support', title: '俄克拉荷马州以低成本电力与税收优惠吸引投资，地方关系融洽' },
    ],
    verification: 'single-source',
    sources: [
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
    ],
  },
  {
    id: 'google-new-albany',
    name: 'Google New Albany',
    operator: 'Google（自建自营）',
    ultimateOwner: 'Alphabet',
    phase: 4,
    statusLabel: '已投运',
    city: 'New Albany',
    county: 'Licking County',
    state: 'OH',
    lat: 40.0845,
    lng: -82.8234,
    operationalMW: 333,
    capacityNote: '已投运约 333 MW IT（Epoch AI 目录 2026-10-30 时点；算力约 324k H100 等效，Epoch 2026-11 修订，此前为 616k/453MW——口径调整，并列注明）。',
    investmentNote: '未单独披露（计入 Alphabet capex）。',
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: 'Alphabet 资产负债表内资本开支。',
    power: '电网',
    grid: 'PJM / AEP Ohio',
    timeline: [{ date: '2026-08', event: 'Epoch 口径达 616k H100 等效 / 453 MW（IT）' }],
    sentiment: [
      { date: '2025–2026', tone: 'mixed', title: '俄亥俄数据中心集群带来的电价议题持续发酵' },
    ],
    verification: 'single-source',
    sources: [
      { label: 'AI CapEx Tracker（Epoch AI 数据）', url: 'https://www.nextgig.rocks/dash/ai-tracker/', date: '2026' },
      { label: 'Epoch AI：AI Data Centers Directory', url: 'https://epoch.ai/data/ai-data-centers/directory', date: '2026-08' },
    ],
  },
  {
    id: 'coreweave-polaris-forge-1',
    name: 'CoreWeave @ Polaris Forge 1（Ellendale）',
    operator: 'Applied Digital（业主），CoreWeave（承租运营）',
    ultimateOwner: 'Applied Digital（NASDAQ: APLD）；锚定租户 CoreWeave',
    phase: 3,
    statusLabel: '分期交付中',
    city: 'Ellendale',
    county: 'Dickey County',
    state: 'ND',
    lat: 46.0,
    lng: -98.53,
    operationalMW: 250,
    plannedMW: 1000,
    capacityNote: 'CoreWeave 已锁定全部 400 MW：100 MW（2025 Q4 交付）+ 150 MW（2026 中）+ 150 MW（2027）；园区远期可扩至 1 GW。',
    investmentNote: 'CoreWeave 15 年租约总额约 $11B（初始 $7B + 2025-08 追加，为租约合同额而非建设投资）；Applied Digital 层面配套多轮设备/项目债务融资（SMBC $375M 信贷等）。',
    financingTags: ['长期租约', '项目债务', '上市公司股权'],
    financingDetail: 'Applied Digital 作为业主以租约现金流融资；CoreWeave 承担 GPU 投资。北达科他冷气候+可再生电力为卖点。',
    financingBreakdown: {
      debtUSD: 650_000_000,
      note: 'Applied Digital 项目层面债务工具：CIM Group $125M → Macquarie $150M → SMBC $375M 信贷额度（CCIR 口径，合计约 $6.5 亿）；租约现金流支持后续债务置换。CoreWeave 侧 GPU 投资为其自身融资（GPU 抵押债+可转债），不计入本项目拆分。',
    },
    chips: 'NVIDIA GB200/GB300（CoreWeave 部署）',
    power: '风电为主电网',
    grid: 'MISO / MDU·Otter Tail',
    timeline: [
      { date: '2025-05/06', event: '初始 250 MW 租约（约 $7B / 15 年）' },
      { date: '2025-08', event: '追加 150 MW，CoreWeave 锁定全园区 400 MW，总额约 $11B' },
      { date: '2025 Q4', event: '首栋 100 MW 交付' },
      { date: '2027（计划）', event: '第三栋 150 MW 满配' },
    ],
    sentiment: [
      { date: '2025–2026', tone: 'support', title: '北达科他州将 AI 基建列为招商重点，地方普遍欢迎' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Applied Digital 官方新闻稿（IR）', url: 'https://ir.applieddigital.com/news-events/press-releases/detail/128/applied-digital-finalizes-additional-150mw-lease-with', date: '2025-08' },
      { label: 'Capacity Global：Applied Digital finalises CoreWeave lease', url: 'https://capacityglobal.com/news/applied-digital-coreweave-data-centre-lease/', date: '2025-09' },
    ],
  },
  {
    id: 'stargate-jupiter',
    name: 'Stargate "Project Jupiter" · 新墨西哥',
    operator: 'STACK Infrastructure / BorderPlex（建设），Oracle（云）',
    ultimateOwner: 'Stargate 体系：OpenAI / Oracle',
    phase: 2,
    statusLabel: '主体施工中',
    city: 'Santa Teresa',
    county: 'Doña Ana County',
    state: 'NM',
    lat: 31.855,
    lng: -106.64,
    plannedMW: 2200,
    capacityNote: '一期 4 栋建筑、2.2 GW；2026-04 电力方案由燃气轮机改为 Bloom Energy 固体氧化物燃料电池微电网；2026-08 报道 Bloom 与 Oracle 签署主服务协议、燃料电池容量扩至最高 2.8 GW；首批供电预计 2026 年末。',
    investmentNote: '县级债券发行规模达 $165B 报道口径（含多期、含设备，地方 IDB 结构）；园区单体投资未单独披露（单一信源，谨慎引用）。',
    financingTags: ['工业发展债券 (IDB)', '开发商融资', '长期租约'],
    financingDetail: 'Doña Ana County 批准大规模工业收入债券（税收豁免结构）；STACK 承建，绑定 Oracle/OpenAI 长期租约。',
    power: 'Bloom Energy 燃料电池微电网（离网方案）',
    grid: 'WECC / El Paso Electric',
    timeline: [
      { date: '2025-09', event: 'OpenAI 官宣五个新 Stargate 站点之一' },
      { date: '2026-04', event: '供电方案改为 Bloom 燃料电池微电网' },
      { date: '2026-08', event: '报道 Bloom × Oracle 主服务协议扩至最高 2.8 GW' },
      { date: '2026 年末（计划）', event: '首批建筑供电' },
    ],
    sentiment: [
      { date: '2025–2026', tone: 'mixed', title: '县议会批准债劵与税优，但水资源与补贴规模引发当地辩论' },
    ],
    verification: 'verified',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
      { label: 'OpenAI：Five new Stargate sites', url: 'https://openai.com/index/five-new-stargate-sites/', date: '2025-09' },
      { label: 'Savrn：AI Data Center Natural Gas Turbines 2026 运营商简报', url: 'https://savrn.com/blog/ai-data-center-natural-gas-turbines', date: '2026-08-26' },
    ],
  },
  {
    id: 'stargate-saline',
    name: 'Stargate · Saline Township',
    operator: 'Related Digital（建设），Oracle（云）',
    ultimateOwner: 'Stargate 体系：OpenAI / Oracle',
    phase: 2,
    statusLabel: '主体施工中',
    city: 'Saline Township',
    county: 'Washtenaw County',
    state: 'MI',
    lat: 42.16,
    lng: -83.78,
    plannedMW: 1400,
    capacityNote: '3 栋建筑、1.4 GW；DTE 电网 + 电池储能；首批供电 2027–28。',
    investmentNote: '报道总投资约 $56B：Related Digital 建设开发承诺约 $16B（由最初约 $7B 追加）+ Oracle 约 $40B 计算设备投资（2026-06 奠基报道口径，单一信源）。',
    financingTags: ['开发商融资', '长期租约'],
    financingDetail: 'Related Digital 开发，绑定 Oracle/OpenAI 长期租约；密歇根州税收优惠支持；施工由 Walbridge 承包，Blackstone 房地产部门参与。',
    power: 'DTE 电网 + 电池储能',
    grid: 'MISO / DTE',
    timeline: [
      { date: '2025-09', event: '官宣为五个新 Stargate 站点之一' },
      { date: '2026-06-01', event: 'Altman / Magouyrk / Blau / Whitmer 出席奠基（昵称 "The Saline Barn"）；1 GW 园区目标 2027 年底建成、2028 年初投运' },
      { date: '2026', event: '施工中，首批供电预计 2027–28' },
    ],
    sentiment: [
      { date: '2025', tone: 'mixed', title: '农田转用与税收减免在当地引发讨论，乡镇最终批准' },
      { date: '2025–2026', tone: 'mixed', title: 'Related 曾因地方否决起诉乡镇排他性区划，最终以和解推进（SemiAnalysis 口径）' },
    ],
    verification: 'verified',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
      { label: 'OpenAI：Five new Stargate sites', url: 'https://openai.com/index/five-new-stargate-sites/', date: '2025-09' },
      { label: 'The AI Consulting Network：Stargate Michigan $56B 解读', url: 'https://www.theaiconsultingnetwork.com/blog/stargate-michigan-data-center-cre-investors-2026', date: '2026-06-03' },
      { label: 'SemiAnalysis：Datacenter Moratoriums 测绘', url: 'https://newsletter.semianalysis.com/p/everyone-says-datacenter-moratoriums', date: '2026-09-15' },
    ],
  },
  {
    id: 'stargate-port-washington',
    name: 'Stargate · Port Washington',
    operator: 'Vantage Data Centers（建设），Oracle（云）',
    ultimateOwner: 'Stargate 体系：OpenAI / Oracle',
    phase: 2,
    statusLabel: '主体施工中',
    city: 'Port Washington',
    county: 'Ozaukee County',
    state: 'WI',
    lat: 43.3872,
    lng: -87.8756,
    plannedMW: 1300,
    capacityNote: '1.3 GW；远期威斯康星州内合计规划至 3.5 GW；约 70% 电力来自风光储 PPA；首批供电 2027。',
    investmentNote: 'Vantage 官宣威斯康星投资 $15B 级（含多园区，口径含远期）。',
    committedUSD: 15_000_000_000,
    financingTags: ['开发商股权', '项目融资', '长期租约'],
    financingDetail: 'Vantage（DigitalBridge）开发，绑定 Stargate 租约；约 70% 绿电 PPA 配套。',
    power: 'We Energies 电网 + 风光储 PPA（约 70%）',
    grid: 'MISO / We Energies',
    timeline: [
      { date: '2025 末', event: '官宣 Port Washington 园区' },
      { date: '2026', event: '施工中，首批供电预计 2027' },
      { date: '2026-08', event: '钢梁架设启动（OpenAI 高管对外口径，报道）' },
    ],
    sentiment: [
      { date: '2025–2026', tone: 'mixed', title: '湖畔选址引发环境与景观担忧；市议会看重税基' },
    ],
    verification: 'verified',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
      { label: 'The Compute Wire：Stargate Abilene 融资与伙伴动态', url: 'https://thecomputewire.com/blog/stargate-in-abilene-openai-oracle-financing-the-largest-us-ai-data-center/', date: '2026-08-16' },
    ],
  },
  {
    id: 'stargate-milam',
    name: 'Stargate · Milam County',
    operator: 'SB Energy（SoftBank 旗下，建设）',
    ultimateOwner: 'Stargate 体系：SoftBank / OpenAI / Oracle',
    phase: 2,
    statusLabel: '主体施工中',
    city: 'Milam County',
    county: 'Milam County',
    state: 'TX',
    lat: 30.79,
    lng: -96.98,
    plannedMW: 1200,
    capacityNote: '1.2 GW；现场发电（类型未披露）+ ERCOT 电网；首栋建筑 2026-10 计划交付。',
    investmentNote: '未单独披露（计入 Stargate 整体承诺）。',
    financingTags: ['开发商融资', '长期租约'],
    financingDetail: 'SoftBank 旗下 SB Energy 开发运营，为 Stargate 体系中 SoftBank 主导的旗舰站点。',
    power: '现场发电 + ERCOT',
    grid: 'ERCOT / Oncor',
    timeline: [
      { date: '2025-09', event: '官宣为五个新 Stargate 站点之一' },
      { date: '2026-10（计划）', event: '首栋建筑交付' },
    ],
    sentiment: [
      { date: '2025–2026', tone: 'support', title: '乡村县欢迎投资，反对声浪有限' },
    ],
    verification: 'verified',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
      { label: 'OpenAI：Five new Stargate sites', url: 'https://openai.com/index/five-new-stargate-sites/', date: '2025-09' },
    ],
  },
  {
    id: 'anthropic-fluidstack',
    name: 'Anthropic × Fluidstack 站点群',
    operator: 'Fluidstack（建设运营）',
    ultimateOwner: 'Anthropic（锚定租户）',
    phase: 1,
    statusLabel: '许可/早期建设',
    city: 'Mitchell County TX / Niagara County NY 等',
    county: '多县',
    state: 'TX/NY/LA',
    lat: 32.35,
    lng: -100.9,
    plannedMW: 2000,
    capacityNote: '2025-11 官宣 $50B 美国基建计划；站点含 Mitchell County TX、Niagara County NY、路易斯安那东南部、Haskell County TX；2026 年起滚动投运（截至 2026-05 仅部分站点确认开工）。',
    investmentNote: 'Anthropic 官宣 $50B 美国基础设施承诺；另与 Google/Broadcom 合作规划约 3.5 GW 下一代 TPU 容量（2027 起，Broadcom SEC 文件口径）。',
    committedUSD: 50_000_000_000,
    financingTags: ['长期租约', '开发商融资', '战略方担保'],
    financingDetail: 'Fluidstack 承建并融资，Anthropic 长约锁定；报道 Google 为部分融资提供担保（成为财务兜底方）。',
    chips: 'TPU（Google 合作线）+ GPU 混合',
    power: '各站点分别接入当地电网',
    grid: 'ERCOT / NYISO 等',
    timeline: [
      { date: '2025-11', event: '官宣 $50B 基建计划，TX/NY 站点 2026 年投运' },
      { date: '2026-04', event: '与 Google/Broadcom 扩大合作，约 3.5 GW TPU（2027 起）' },
      { date: '2026-07/08', event: '新增长期托管：TeraWulf 肯塔基 401 MW / 20 年约 $19B（含延期至 $33B）、Riot Rockdale 191 MW / $9.1B（至 2028 分期交付）' },
      { date: '2026', event: '站点滚动建设与投运' },
    ],
    sentiment: [
      { date: '2026', tone: 'mixed', title: '纽约州一度出现数据中心许可暂停动议；地方层面对选址审查趋严' },
    ],
    verification: 'verified',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
      { label: 'Remio：Anthropic’s $15B Texas Bet', url: 'https://www.remio.ai/post/anthropics-15-billion-texas-bet-makes-google-its-financial-backstop', date: '2026-07' },
      { label: 'Capital & Compute：AI Data Center Stocks（Q2 2026 财报汇编，核对至 2026-08-13）', url: 'https://capitalandcompute.net/blog/ai-data-center-stocks/', date: '2026-08' },
      { label: 'Sahm Capital：Anthropic 长约与 Neocloud 盘点', url: 'https://www.sahmcapital.com/news/content/anthropic-secures-riot-for-20-years-coreweaves-backlog-explodeswhich-neocloud-stocks-should-traders-watch-now-2026-08-13', date: '2026-08' },
    ],
  },
  {
    id: 'crusoe-jade',
    name: 'Crusoe "Project Jade" · Cheyenne',
    operator: 'Crusoe',
    ultimateOwner: 'Crusoe（客户报道指向 Google，未经官方确认）',
    phase: 1,
    statusLabel: '许可获批，待开工',
    city: 'Cheyenne',
    county: 'Laramie County',
    state: 'WY',
    lat: 41.14,
    lng: -104.82,
    plannedMW: 2700,
    capacityNote: '县级许可与 2.7 GW 专用燃气电厂 2026-01 获批；首批建筑预计 2027。行业报道将 Google 指认为 2.7 GW "Project Tembo" 幕后客户（单一信源）。',
    investmentNote: '未披露。',
    financingTags: ['开发商融资', '私募股权'],
    financingDetail: 'Crusoe 私有公司，股权（Founders Fund 等）+ 项目债务；2026-07 报道寻求约 $3B 新一轮融资、估值约 $30B（Bloomberg/SiliconANGLE，单一信源）。',
    power: '2.7 GW 专用燃气电厂（自备）',
    grid: 'WECC（离网自备为主）',
    timeline: [
      { date: '2026-01', event: '县级许可与 2.7 GW 燃气电厂获批' },
      { date: '2027（计划）', event: '首批建筑交付' },
    ],
    sentiment: [
      { date: '2026', tone: 'mixed', title: '怀俄明欢迎能源投资，但大型燃气电厂的排放与水耗引发关注' },
    ],
    verification: 'verified',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
      { label: 'Data Center Frontier：AI Infrastructure Split Screen', url: 'https://www.datacenterfrontier.com/machine-learning/news/55391799/the-ai-infrastructure-split-screen', date: '2026-07' },
      { label: 'SiliconANGLE：Crusoe 报道寻求约 $3B 融资', url: 'https://siliconangle.com/2026/07/03/ai-data-center-builder-crusoe-reportedly-raising-3b-30b-valuation/', date: '2026-07' },
    ],
  },
  {
    id: 'crusoe-lancium-childress',
    name: 'Crusoe × Lancium · Childress',
    operator: 'Crusoe（设计/建设/运营），Lancium（土地与电力）',
    ultimateOwner: 'Crusoe / Lancium（客户未披露）',
    phase: 1,
    statusLabel: '许可/待开工',
    city: 'Childress',
    county: 'Childress County',
    state: 'TX',
    lat: 34.43,
    lng: -100.2,
    plannedMW: 1000,
    capacityNote: '270 英亩园区、1 GW；闭环非蒸发液冷 + 储能；计划 2026 Q3 开工。',
    investmentNote: '未披露。',
    financingTags: ['开发商融资'],
    financingDetail: '平台分工模式：Lancium 供土地/并网/能源调度，Crusoe 建设运营；Lancium 持有 $6 亿债务额度（2025-10）支持园区开发，2026-08 与 NVIDIA 达成千兆瓦级 AI 工厂合作（含 NVIDIA 入股与 2027 IPO 筹划报道）。',
    power: '电网 + 储能（Lancium 能源调度）',
    grid: 'ERCOT',
    timeline: [{ date: '2026-07', event: '官宣，计划 Q3 开工' }, { date: '2026-08', event: 'NVIDIA × Lancium AI 工厂合作官宣（报道）' }],
    sentiment: [
      { date: '2026', tone: 'support', title: '当地体量小、反对声浪有限' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Data Center Frontier：AI Infrastructure Split Screen', url: 'https://www.datacenterfrontier.com/machine-learning/news/55391799/the-ai-infrastructure-split-screen', date: '2026-07' },
      { label: 'Unite.AI：Lancium × NVIDIA 千兆瓦级 AI 工厂合作', url: 'https://www.unite.ai/lancium-and-nvidia-partner-to-deploy-gigawatt-scale-ai-factories/', date: '2026-08-24' },
    ],
  },
  {
    id: 'qts-lancium-hall',
    name: 'QTS × Lancium · Hall County',
    operator: 'QTS（建设运营），Lancium（土地与电力）',
    ultimateOwner: 'QTS（Blackstone 旗下）',
    phase: 1,
    statusLabel: '许可/待开工',
    city: 'Turkey',
    county: 'Hall County',
    state: 'TX',
    lat: 34.39,
    lng: -100.9,
    plannedMW: 1000,
    capacityNote: 'Lancium Clean Campus 上多达 11 栋数据中心、1 GW 并网。',
    investmentNote: '报道投资超 $10B。',
    committedUSD: 10_000_000_000,
    financingTags: ['私募基金持有', '开发商融资'],
    financingDetail: 'Blackstone 体系 QTS 开发；与 Lancium 电力就绪园区绑定。',
    power: '电网（1 GW 并网）+ Lancium 能源调度',
    grid: 'ERCOT',
    timeline: [{ date: '2026-07', event: '官宣合作开发' }],
    sentiment: [
      { date: '2026', tone: 'support', title: '乡村社区整体欢迎' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Data Center Frontier：AI Infrastructure Split Screen', url: 'https://www.datacenterfrontier.com/machine-learning/news/55391799/the-ai-infrastructure-split-screen', date: '2026-07' },
    ],
  },
  {
    id: 'meta-el-paso',
    name: 'Meta El Paso',
    operator: 'Meta（自建自营）',
    ultimateOwner: 'Meta Platforms',
    phase: 1,
    statusLabel: '已官宣，早期推进',
    city: 'El Paso',
    county: 'El Paso County',
    state: 'TX',
    lat: 31.76,
    lng: -106.49,
    plannedMW: 1000,
    capacityNote: '初始 $1.5B 投资；规划 813 台模块化燃气发电机组、现场 366 MW；远期 GW 级扩展选项。',
    investmentNote: '初始投资 $1.5B（Meta 官宣，2025-10）。',
    committedUSD: 1_500_000_000,
    financingTags: ['企业自有资金 (capex)', '合资 SPV（报道）'],
    financingDetail: 'Meta 资产负债表内资本开支；2026-08 报道 Meta 引入 BlackRock 支持的新合资载体参与本 1 GW 园区开发（表外化路径）。',
    power: '现场燃气发电（813 台模块机组 / 366 MW）',
    grid: 'WECC / El Paso Electric',
    timeline: [{ date: '2025-10', event: 'Meta 官宣 El Paso 园区（"Hello, El Paso!"）' }],
    sentiment: [
      { date: '2025–2026', tone: 'mixed', title: '边境城市就业受期待；现场燃气发电的排放引发环保关注' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Meta 官方：Hello, El Paso!', url: 'https://datacenters.atmeta.com/2025/10/hello-el-paso/', date: '2025-10' },
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
      { label: 'TMT Finance：2026 hyperscaler capex tops US$700bn', url: 'https://www.tmtfinance.com/intel/2026-hyperscaler-capex-tops-us700bn-analysis', date: '2026-08-18' },
    ],
  },
  {
    id: 'meta-altoona',
    name: 'Meta Altoona',
    operator: 'Meta（自建自营）',
    ultimateOwner: 'Meta Platforms',
    phase: 4,
    statusLabel: '已投运（持续扩建）',
    city: 'Altoona',
    county: 'Polk County',
    state: 'IA',
    lat: 41.65,
    lng: -93.47,
    operationalMW: 1400,
    plannedMW: 1400,
    capacityNote: '10 栋建筑、约 500 万平方英尺，总体规划上限约 1.4 GW（混合云+AI 负载）。',
    investmentNote: '累计投资数十亿美元级（Meta 未披露园区口径）。',
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: 'Meta 资产负债表内资本开支。',
    power: 'MidAmerican 电网 + Meta 风光 PPA（100% 可再生匹配）',
    grid: 'MISO / MidAmerican Energy',
    timeline: [{ date: '2014', event: '首期上线，此后持续扩建' }],
    sentiment: [
      { date: '多年', tone: 'support', title: '长期运营园区，地方关系稳定' },
    ],
    verification: 'single-source',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
    ],
  },
  {
    id: 'meta-prineville',
    name: 'Meta Prineville',
    operator: 'Meta（自建自营）',
    ultimateOwner: 'Meta Platforms',
    phase: 4,
    statusLabel: '已投运（持续扩建）',
    city: 'Prineville',
    county: 'Crook County',
    state: 'OR',
    lat: 44.3,
    lng: -120.85,
    operationalMW: 1290,
    plannedMW: 1290,
    capacityNote: '约 460 万平方英尺，总体规划上限约 1.29 GW；Meta 首个自建数据中心（2011）。',
    investmentNote: '累计投资 $2B+（Meta 园区信息页口径）。',
    committedUSD: 2_000_000_000,
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: 'Meta 资产负债表内资本开支。',
    power: 'PacifiCorp + 977 MW Meta 配套可再生项目',
    grid: 'WECC / PacifiCorp',
    timeline: [{ date: '2011', event: '首期上线' }],
    sentiment: [
      { date: '多年', tone: 'support', title: '长期运营园区，地方关系稳定' },
    ],
    verification: 'verified',
    sources: [
      { label: 'Meta：Prineville Data Center 信息页', url: 'https://datacenters.atmeta.com/wp-content/uploads/2025/02/Metas-Prineville-Data-Center.pdf', date: '2025-02' },
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
    ],
  },
  {
    id: 'google-council-bluffs',
    name: 'Google Council Bluffs',
    operator: 'Google（自建自营）',
    ultimateOwner: 'Alphabet',
    phase: 4,
    statusLabel: '已投运（持续扩建）',
    city: 'Council Bluffs',
    county: 'Pottawattamie County',
    state: 'IA',
    lat: 41.26,
    lng: -95.86,
    operationalMW: 600,
    capacityNote: 'Google 全球最大园区，估算 600+ MW（未官方披露，推算值）。',
    investmentNote: '未单独披露（计入 Alphabet capex）。',
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: 'Alphabet 资产负债表内资本开支。',
    power: 'MidAmerican 电网 + 风电 PPA',
    grid: 'MISO / MidAmerican Energy',
    timeline: [{ date: '2009', event: '首期上线' }],
    sentiment: [
      { date: '多年', tone: 'support', title: '长期运营园区，地方关系稳定' },
    ],
    verification: 'estimated',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
    ],
  },
  {
    id: 'switch-las-vegas',
    name: 'Switch Core Campus · Las Vegas',
    operator: 'Switch',
    ultimateOwner: 'Switch（DigitalBridge/IFM 私有化持有；2026 报道筹划 IPO）',
    phase: 4,
    statusLabel: '已投运',
    city: 'Las Vegas',
    county: 'Clark County',
    state: 'NV',
    lat: 36.08,
    lng: -115.17,
    operationalMW: 495,
    capacityNote: '批发托管旗舰园区，约 495 MW 运营负载。',
    investmentNote: '未单独披露；Switch 2022 年以 $11B 私有化，2026 年报道筹划约 $10B 级 IPO。',
    financingTags: ['私募基金持有', 'IPO（筹划中）'],
    financingDetail: 'DigitalBridge + IFM 2022 私有化；2026 年报道推进 IPO 以为 AI 扩张融资。',
    power: 'NV Energy + 可再生 PPA',
    grid: 'WECC / NV Energy',
    timeline: [{ date: '2026-07', event: '报道筹划约 $10B 级 IPO' }],
    sentiment: [
      { date: '多年', tone: 'neutral', title: '成熟托管市场，舆情平稳' },
    ],
    verification: 'verified',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
      { label: 'Data Center Frontier：AI Infrastructure Split Screen', url: 'https://www.datacenterfrontier.com/machine-learning/news/55391799/the-ai-infrastructure-split-screen', date: '2026-07' },
    ],
  },
  {
    id: 'avaio-little-rock',
    name: 'AVAIO "Leo" · Little Rock',
    operator: 'AVAIO Digital Partners',
    ultimateOwner: 'AVAIO Digital',
    phase: 0,
    statusLabel: '已官宣',
    city: 'Little Rock',
    county: 'Pulaski County',
    state: 'AR',
    lat: 34.75,
    lng: -92.29,
    plannedMW: 1000,
    capacityNote: '初始 $6B 投资，远期可扩至 $21B+；GW 级园区规划。',
    investmentNote: '初始 $6B，远期 $21B+（官宣口径）。',
    committedUSD: 6_000_000_000,
    financingTags: ['开发商融资'],
    financingDetail: '开发商主导，租户尚未公开。',
    power: '电网（Entergy Arkansas）',
    grid: 'MISO / Entergy Arkansas',
    timeline: [{ date: '2026-03 前', event: '官宣 Little Rock 园区' }],
    sentiment: [
      { date: '2026', tone: 'support', title: '州政府积极招商' },
    ],
    verification: 'single-source',
    sources: [
      { label: 'US AI Data Center Map 2026-03', url: 'https://spillcontainment.com/wp-content/uploads/2026/03/US-AI-Data-Center-Map.html', date: '2026-03' },
    ],
  },
  {
    id: 'qts-pw-gateway',
    name: 'QTS PW Digital Gateway（已终止案例）',
    operator: 'QTS / Compass',
    ultimateOwner: 'QTS（Blackstone 旗下）',
    phase: 0,
    statusLabel: '重划被法院撤销，项目实质终止',
    city: 'Gainesville',
    county: 'Prince William County',
    state: 'VA',
    lat: 38.79,
    lng: -77.61,
    plannedMW: 0,
    capacityNote: '原规划 2,000+ 英亩大型园区；重划许可 2025-08 被巡回法院撤销，2026-03-31 州上诉法院维持，县政府 2026-04-15 全票退出辩护，QTS 上诉至州最高法院（2026-04-30），项目实质死亡。',
    investmentNote: '原规划投资数百亿美元级，未落地。',
    financingTags: ['（未落地）'],
    financingDetail: '因司法程序终止，未进入融资阶段；为舆情/社区反对导致项目失败的典型案例。',
    power: '—',
    grid: 'PJM / Dominion',
    timeline: [
      { date: '2025-08', event: '巡回法院撤销重划许可' },
      { date: '2026-03-31', event: '弗吉尼亚上诉法院维持原判' },
      { date: '2026-04-15', event: '县议会全票退出辩护' },
      { date: '2026-04-30', event: 'QTS 上诉州最高法院，项目实质终止' },
    ],
    sentiment: [
      { date: '2023–2026', tone: 'oppose', title: '居民与环保组织长期强烈反对（临近国家公园），最终通过司法途径阻止项目' },
    ],
    verification: 'verified',
    sources: [
      { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' },
    ],
  },
  {
    id: 'google-columbus',
    name: 'Google Columbus',
    operator: 'Google（自建自营）',
    ultimateOwner: 'Alphabet',
    phase: 4,
    statusLabel: '已投运',
    city: 'Columbus',
    county: 'Franklin County',
    state: 'OH',
    lat: 39.96,
    lng: -83.0,
    operationalMW: 303,
    capacityNote: 'Epoch AI 目录收录：算力约 332k H100 等效（2026-11-04 采集，自 409k 修订），对应 IT 功率约 303 MW（Epoch 口径）。',
    investmentNote: '未单独披露（计入 Alphabet capex）。',
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: 'Alphabet 资产负债表内资本开支。',
    power: '电网',
    grid: 'PJM / AEP Ohio',
    timeline: [{ date: '2026', event: 'Epoch 目录收录，算力约 409k H100 等效' }, { date: '2026-11', event: 'Epoch 修订算力口径至 332k H100 等效' }],
    sentiment: [
      { date: '2025–2026', tone: 'mixed', title: '俄亥俄数据中心集群带来的电价议题持续发酵' },
    ],
    verification: 'single-source',
    sources: [
      { label: 'Epoch AI：AI Data Centers Directory', url: 'https://epoch.ai/data/ai-data-centers/directory', date: '2026-08' },
    ],
  },
  {
    id: 'google-lincoln',
    name: 'Google Lincoln',
    operator: 'Google（自建自营）',
    ultimateOwner: 'Alphabet',
    phase: 4,
    statusLabel: '已投运',
    city: 'Lincoln',
    county: 'Lancaster County',
    state: 'NE',
    lat: 40.81,
    lng: -96.68,
    operationalMW: 141,
    capacityNote: 'Epoch AI 目录收录：算力约 198k H100 等效（2026-11-04 采集，自 288k 修订），对应 IT 功率约 141 MW（Epoch 口径）；规划 672k / 283 MW。',
    investmentNote: '未单独披露（计入 Alphabet capex）。',
    financingTags: ['企业自有资金 (capex)'],
    financingDetail: 'Alphabet 资产负债表内资本开支。',
    power: '电网 + 可再生 PPA',
    grid: 'SPP / LES·OPPD',
    timeline: [{ date: '2026', event: 'Epoch 目录收录，算力约 288k H100 等效' }, { date: '2026-11', event: 'Epoch 修订算力口径至 198k H100 等效' }],
    sentiment: [
      { date: '多年', tone: 'support', title: '长期运营园区，地方关系稳定' },
    ],
    verification: 'single-source',
    sources: [
      { label: 'Epoch AI：AI Data Centers Directory', url: 'https://epoch.ai/data/ai-data-centers/directory', date: '2026-08' },
    ],
  },
];

// ============================================================
// 批量补录（2026-08-11）：CoreWeave 站点系 / 矿工转型托管 / 超大规模运营园区 / 已官宣新项目
// 紧凑录入：仅核心字段，来源与核实等级逐条标注
// ============================================================

type ExtraInput = Partial<Project> &
  Pick<Project, 'id' | 'name' | 'operator' | 'ultimateOwner' | 'phase' | 'statusLabel' | 'city' | 'county' | 'state' | 'lat' | 'lng' | 'investmentNote'>;

function mk(p: ExtraInput): Project {
  return { financingTags: [], financingDetail: '', power: '', grid: '', timeline: [], sentiment: [], verification: 'single-source', sources: [], ...p };
}

const SRC_USDM: Source = { label: 'USDataMap：CoreWeave Data Centers 2026', url: 'https://usdatamap.com/company/coreweave', date: '2026-08' };
const SRC_FTW: Source = { label: 'FollowTheWatts：Timeline', url: 'https://followthewatts.com/timeline', date: '2026-07' };
const SRC_LGB: Source = { label: 'Is the AI hype cooling down?（交易结构汇总）', url: 'https://laurentiugabriel.github.io/is-ai-hype-cooling-down/', date: '2026-08' };
const SRC_ITK: Source = { label: 'ITK Research：US data centres 2026', url: 'https://itkservices3.com/background/data_centres_usa', date: '2026-05' };
const SRC_SCM: Source = { label: 'US AI Data Center Map 2026-03', url: 'https://spillcontainment.com/wp-content/uploads/2026/03/US-AI-Data-Center-Map.html', date: '2026-03' };
const SRC_EPOCH: Source = { label: 'Epoch AI：AI Data Centers Directory', url: 'https://epoch.ai/data/ai-data-centers/directory', date: '2026-08' };
const SRC_CNC: Source = { label: 'Capital & Compute：AI Data Center Stocks（Q2 2026 财报汇编，核对至 2026-08-13）', url: 'https://capitalandcompute.net/blog/ai-data-center-stocks/', date: '2026-08' };
const SRC_SAHM: Source = { label: 'Sahm Capital：Anthropic 长约与 Neocloud 盘点', url: 'https://www.sahmcapital.com/news/content/anthropic-secures-riot-for-20-years-coreweaves-backlog-explodeswhich-neocloud-stocks-should-traders-watch-now-2026-08-13', date: '2026-08' };
const SRC_CCIR: Source = { label: 'CCIR Compute Credit Tracker（as-filed 债务工具台账）', url: 'https://ccir.io/credit', date: '2026-08-11' };
const SRC_GLXY: Source = { label: 'Galaxy 官方新闻稿：Helios 一期完成交付', url: 'https://www.galaxy.com/newsroom/galaxy-completes-phase-i-of-its-helios-data-center-campus', date: '2026-08' };
const SRC_SAVRN: Source = { label: 'Savrn：North American Data Center Capital Atlas', url: 'https://savrn.com/data-center-capital-atlas', date: '2026-08-27' };
const SRC_SAVRN_DELAY: Source = { label: 'Savrn：Nationwide Data Center Delay Watchlist', url: 'https://savrn.com/data-center-delay-tracker', date: '2026-08-24' };
const SRC_SEC_NBIS: Source = { label: 'SEC：Nebius Form 6-K（$5.0B 可转债定价）', url: 'https://www.sec.gov/Archives/edgar/data/0001513845/000110465926098924/tm2623617d1_6k.htm', date: '2026-08-20' };

const CW_OWNER = 'CoreWeave（NASDAQ: CRWV）';
const CW_FIN = 'CoreWeave「轻壳重芯」模式：机房租赁/合作开发，资本集中于 GPU，以 GPU 抵押债务+IPO 后股权融资；2026 Q2 公司层面：收入 $2.58B（+112%）、backlog 约 $104B、总债务约 $35.1B（追索 $31.4B + 无追索 $3.7B）、在运电力 1.5 GW / 签约 4.2 GW（2026-08 官网口径）。2026 年发债节奏加快：3 月 $8.5B 延迟提取定期贷款、4 月 $3.5B 1.75% 可转债（2032 到期）、6 月 $1.25B 9.625% + €2B 8.5% 高级债（2032 到期）；Q2 起新增 Meta $21B（至 2032）、Jane Street $6B 等长约（公司公告/Reuters 汇总口径）。';

projects.push(
  // ---------- CoreWeave 站点系（单一信源：USDataMap） ----------
  mk({ id: 'cw-denton', name: 'CoreWeave Denton（达拉斯）', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建', city: 'Denton', county: 'Denton County', state: 'TX', lat: 33.21, lng: -97.13, plannedMW: 600, investmentNote: '未披露（CoreWeave 最大在建站点，600 MW）。', financingTags: ['GPU 抵押债务', '上市公司股权'], financingDetail: CW_FIN, grid: 'ERCOT', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-lancaster', name: 'CoreWeave Lancaster', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建（预计 2026）', city: 'Lancaster', county: 'Lancaster County', state: 'PA', lat: 40.04, lng: -76.31, plannedMW: 250, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'PJM', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-houston', name: 'CoreWeave Houston', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建（预计 2026）', city: 'Houston', county: 'Harris County', state: 'TX', lat: 29.76, lng: -95.37, plannedMW: 200, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'ERCOT', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-manassas', name: 'CoreWeave 北弗吉尼亚（Manassas）', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建（预计 2027）', city: 'Manassas', county: 'Prince William County', state: 'VA', lat: 38.75, lng: -77.48, plannedMW: 150, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'PJM / Dominion', sentiment: [{ date: '2025–2026', tone: 'mixed', title: '弗吉尼亚州对数据中心扩张与输电成本的立法审查加强' }], sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-phoenix', name: 'CoreWeave Phoenix', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建（预计 2026）', city: 'Phoenix', county: 'Maricopa County', state: 'AZ', lat: 33.45, lng: -112.07, plannedMW: 120, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'WECC / SRP·APS', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-edison', name: 'CoreWeave Edison', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建（预计 2026）', city: 'Edison', county: 'Middlesex County', state: 'NJ', lat: 40.52, lng: -74.41, plannedMW: 100, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'PJM / PSE&G', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-lehigh', name: 'CoreWeave Lehigh Valley', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建（预计 2027）', city: 'Allentown', county: 'Lehigh County', state: 'PA', lat: 40.6, lng: -75.47, plannedMW: 100, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'PJM / PPL', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-independence', name: 'CoreWeave Independence', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建（预计 2026）', city: 'Independence', county: 'Jackson County', state: 'MO', lat: 39.09, lng: -94.42, plannedMW: 80, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'SPP / Evergy', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-boston', name: 'CoreWeave Boston', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建（预计 2027）', city: 'Boston', county: 'Suffolk County', state: 'MA', lat: 42.36, lng: -71.06, plannedMW: 60, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'ISO-NE', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-plano', name: 'CoreWeave Plano（两处）', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 4, statusLabel: '已投运', city: 'Plano', county: 'Collin County', state: 'TX', lat: 33.02, lng: -96.7, operationalMW: 170, investmentNote: '未披露（两处合计约 170 MW）。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'ERCOT / Oncor', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-chicago', name: 'CoreWeave Chicago', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 4, statusLabel: '已投运', city: 'Chicago', county: 'Cook County', state: 'IL', lat: 41.88, lng: -87.63, operationalMW: 100, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'PJM / ComEd', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-atlanta', name: 'CoreWeave Atlanta', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 4, statusLabel: '已投运', city: 'Atlanta', county: 'Fulton County', state: 'GA', lat: 33.75, lng: -84.39, operationalMW: 100, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'SERC / Georgia Power', sources: [SRC_USDM, SRC_CNC] }),
  mk({ id: 'cw-las-vegas', name: 'CoreWeave Las Vegas', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 4, statusLabel: '已投运', city: 'Las Vegas', county: 'Clark County', state: 'NV', lat: 36.17, lng: -115.14, operationalMW: 80, investmentNote: '未披露。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, grid: 'WECC / NV Energy', sources: [SRC_USDM, SRC_CNC] }),

  // ---------- 矿工转型 / 新型云托管（多源核实） ----------
  mk({
    id: 'terawulf-lake-mariner', name: 'TeraWulf Lake Mariner', operator: 'TeraWulf（NASDAQ: WULF）', ultimateOwner: 'TeraWulf；锚定租户 Fluidstack（Google 兜底）', phase: 3, statusLabel: '分期交付中', city: 'Barker', county: 'Niagara County', state: 'NY', lat: 43.31, lng: -78.55,
    plannedMW: 368, investmentNote: 'Fluidstack 三份 10 年托管协议（200 MW + 168 MW JV），合同收入约 $6.7B（含延期最高 $16B）；Google 兜底约 $3.2B 租约义务并获约 8–14% 股权（认股权证）。',
    financingTags: ['长期租约', '战略方担保', '高收益债'], financingDetail: '比特币矿场转 AI 托管：租约现金流 + Google 兜底支持项目融资；2026-03 另有 Morgan Stanley $500M 桥贷（Hawesville KY 项目）。',
    financingBreakdown: {
      debtUSD: 5_725_000_000, equityUSD: 1_000_000_000,
      note: '公司层面已备案债务工具（CCIR as-filed 台账，2026-08-11）：$3.2B 7.75% 担保债（2030 年到期，Morgan Stanley 144A）+ 可转债三期合计约 $2.53B（$500M 2.75% 2030 / $1.0B 1.00% 2031 / $1.025B 0% 2032）；2026-03 Morgan Stanley $500M 桥贷（Hawesville KY 项目）其后以约 $10 亿股权增发（54.51M 股 @$19）置换偿还；Google 以认股权证获 8–14% 股权属战略股权层。站点级债务未单独披露。',
      sources: [SRC_CCIR],
    },
    power: '水电为主（尼亚加拉）', grid: 'NYISO', verification: 'verified',
    timeline: [{ date: '2025-08', event: '签署 Fluidstack 协议 + Google 兜底' }, { date: '2026 H1', event: '首批交付' }, { date: '2026-11', event: 'Epoch 目录：当前 293k H100 等效 / 210 MW IT（2026-11-01 时点，交付显著爬坡）' }],
    sentiment: [{ date: '2025–2026', tone: 'support', title: '利用既有水电站点改造，地方接受度较高' }],
    sources: [SRC_FTW, SRC_LGB, SRC_CCIR],
  }),
  mk({
    id: 'cipher-barber-lake', name: 'Cipher Barber Lake', operator: 'Cipher Digital（NASDAQ: CIFR）', ultimateOwner: 'Cipher Digital；锚定租户 Fluidstack（Google 兜底）', phase: 2, statusLabel: '在建', city: 'Colorado City', county: 'Mitchell County', state: 'TX', lat: 32.4, lng: -100.86,
    plannedMW: 300, investmentNote: 'Fluidstack 300 MW / 10 年租约（约 $3B）；Google 兜底约 $1.7B 义务；公司另发 $3.73B 高收益债（含 Black Pearl/AWS 项目，TCV 合计 $9.3B）。Epoch 目录 2026-09 新增收录（站点名 "Anthropic Barber Lake"）：规划 288k H100 等效 / 207 MW（IT，Epoch 推算口径，与租约 300 MW 并列）。',
    financingTags: ['长期租约', '战略方担保', '高收益债'], financingDetail: '矿场转 AI 托管，Google 兜底模式与 TeraWulf 相同。',
    financingBreakdown: {
      debtUSD: 3_730_000_000,
      note: '公司层面发行 $3.73B 高收益债（2025，daddyinvestor 报道），用于含 Barber Lake 与 Black Pearl/AWS 项目在内的组合（TCV 合计 $9.3B），站点间未单独拆分；Google 兜底约 $1.7B 租约义务为信用增强而非出资。',
    },
    power: '电网', grid: 'ERCOT', verification: 'verified',
    timeline: [{ date: '2025-09', event: '签署 Fluidstack/Google 兜底协议' }],
    sentiment: [{ date: '2025–2026', tone: 'support', title: '乡村县欢迎，反对声浪有限' }],
    sources: [SRC_FTW, SRC_LGB],
  }),
  mk({
    id: 'galaxy-helios', name: 'Galaxy Helios（CoreWeave 承租）', operator: 'Galaxy Digital（NASDAQ: GLXY）', ultimateOwner: 'Galaxy Digital；锚定租户 CoreWeave', phase: 3, statusLabel: '一期投运，二期在建', city: 'Dickens County', county: 'Dickens County', state: 'TX', lat: 33.62, lng: -100.84,
    plannedMW: 526, investmentNote: 'CoreWeave 全额锁定 526 MW（15 年，年均收入 $1B+）；Galaxy 完成 $1.4B 项目融资（80% 贷成比）+ $3.5 亿股权出资。园区获批电力扩至 1.63 GW（ERCOT），远期可至 3.6 GW。',
    financingTags: ['项目融资', '长期租约'], financingDetail: '前比特币矿场改造；一期 133 MW 已完成交付并转入租金收入（2026 年中官宣），二期 260 MW IT 在建、预计 2027 H1 起交付。',
    financingBreakdown: {
      debtUSD: 1_400_000_000, equityUSD: 350_000_000,
      note: '站点级项目融资：$1.4B 项目贷（80% 贷成比，德银牵头报道）+ Galaxy 股权出资 $3.5 亿（followthewatts 2025-09 口径），为少见的站点级精确拆分。',
    },
    power: '电网', grid: 'ERCOT', verification: 'verified',
    timeline: [{ date: '2025-09', event: 'CoreWeave 行使最终期权锁定 526 MW；关闭 $1.4B 项目融资' }, { date: '2026 年中', event: '一期 133 MW 完成交付并起租，园区转入运营期' }, { date: '2026-08', event: '官宣一期完成；获批电力 1.63 GW，二期 260 MW IT 在建（2027 H1 交付）' }],
    sentiment: [{ date: '2025–2026', tone: 'support', title: '乡村县欢迎投资' }],
    sources: [SRC_FTW, SRC_GLXY],
  }),
  mk({
    id: 'core-scientific-network', name: 'Core Scientific 托管网络', operator: 'Core Scientific（NASDAQ: CORZ）', ultimateOwner: 'Core Scientific；锚定租户 CoreWeave', phase: 2, statusLabel: '改造建设中', city: 'Marble 等', county: '多县', state: 'NC', lat: 35.4, lng: -82.5,
    plannedMW: 590, investmentNote: '向 CoreWeave 提供 >590 MW 托管容量，合同总额 >$10B；2025-10 股东否决 CoreWeave 收购后独立运营；2026-05 发行 $3.3B 7.75% 2031 年担保债券。',
    financingTags: ['长期租约', '高收益债'], financingDetail: '破产重整后转型 AI 托管；债券+租约现金流融资。',
    financingBreakdown: {
      debtUSD: 3_300_000_000,
      note: '公司层面口径：2026-05 发行 $3.3B 7.75% 2031 年担保债券，置换此前 $1B 桥贷（CCIR 报道）；用于多站点托管网络改造，站点间未单独拆分。',
    },
    power: '电网', grid: '多电网', verification: 'verified',
    timeline: [{ date: '2025-10', event: '股东否决 CoreWeave 收购要约' }, { date: '2026-05', event: '发行 $3.3B 担保债券' }],
    sentiment: [{ date: '2025–2026', tone: 'mixed', title: '资本市场关注其对 CoreWeave 的单一客户依赖' }],
    sources: [SRC_LGB, SRC_FTW],
  }),
  mk({
    id: 'iren-texas', name: 'IREN 德州园区（Microsoft 合同）', operator: 'IREN（NASDAQ: IREN）', ultimateOwner: 'IREN；锚定客户 Microsoft', phase: 2, statusLabel: '扩建中', city: 'Childress / Sweetwater', county: 'Childress County', state: 'TX', lat: 34.43, lng: -100.21,
    plannedMW: 750, investmentNote: '2025-11 与 Microsoft 签署约 $9.7B AI 云合同（多年期），配套大规模 GPU 与园区扩建。',
    financingTags: ['长期云合同', '可转债', 'GPU 抵押债务'], financingDetail: '矿企转型 GPU 云；以 Microsoft 合同支持债务融资。',
    financingBreakdown: {
      note: '结构：可转债 + GPU 抵押债务 + Microsoft 云合同现金流；各工具金额公开披露不完整，无可靠精确拆分，不编造比例。',
    },
    power: '电网 + 可再生', grid: 'ERCOT', verification: 'verified',
    timeline: [{ date: '2025-11', event: '签署约 $9.7B Microsoft 云合同' }],
    sentiment: [{ date: '2025–2026', tone: 'support', title: '当地对既有矿场扩建总体接受' }],
    sources: [SRC_LGB],
  }),
  mk({
    id: 'nebius-us', name: 'Nebius 美国站点群', operator: 'Nebius（NASDAQ: NBIS）', ultimateOwner: 'Nebius；锚定客户 Microsoft', phase: 3, statusLabel: '建设与爬坡中', city: 'Kansas City / Vineland', county: '多县', state: 'MO', lat: 39.1, lng: -94.58,
    plannedMW: 300, investmentNote: '与 Microsoft 合同最高约 $19B（2025）；2026 年与 Meta 签署 $3B + $27B 两期算力协议（报道）；自建+租赁混合扩张。',
    financingTags: ['上市公司股权', '长期云合同', '债务融资'], financingDetail: 'Yandex 资产分拆而来的 GPU 云；以 Microsoft 合同锚定融资。',
    financingBreakdown: {
      note: '结构：上市公司股权增发/私募配售 + 可转债 + Microsoft 合同支持；美国站点群未披露站点级债股拆分。可转债存量四期（CCIR as-filed，2026-08-11）：2030/2032 各 $1,581M、2031 $2,588M、2033 $1,750M；2026-08-20 新增定价 $5.0B 可转债（SEC Form 6-K）。2026 Q2 收入 $582.3M（+454%）、半年 capex $8.13B（+671%）。',
      sources: [SRC_CCIR, SRC_CNC, SRC_SEC_NBIS],
    },
    power: '电网', grid: 'SPP / PJM', verification: 'verified',
    timeline: [{ date: '2025', event: '签署 Microsoft 大额合同' }, { date: '2026', event: '美国站点爬坡' }],
    sentiment: [],
    sources: [SRC_LGB, SRC_FTW, SRC_CNC, SRC_SAVRN],
  }),

  // ---------- 超大规模运营商既有园区（ITK 口径） ----------
  mk({ id: 'msft-quincy', name: 'Microsoft Quincy', operator: 'Microsoft（自建自营）', ultimateOwner: 'Microsoft', phase: 4, statusLabel: '已投运（持续扩建）', city: 'Quincy', county: 'Grant County', state: 'WA', lat: 47.23, lng: -119.85, operationalMW: 622, investmentNote: '未单独披露；2026-01 新一期扩建获批。', financingTags: ['企业自有资金 (capex)'], financingDetail: '微软资产负债表内资本开支。', power: '哥伦比亚河水电（Grant PUD）', grid: 'BPA / Grant PUD', verification: 'verified', timeline: [{ date: '2026-01', event: '新一期扩建许可获批' }], sentiment: [{ date: '多年', tone: 'mixed', title: '水电配额分配长期是本地议题' }], sources: [SRC_ITK] }),
  mk({ id: 'meta-fort-worth', name: 'Meta Fort Worth', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Fort Worth', county: 'Tarrant County', state: 'TX', lat: 32.75, lng: -97.33, operationalMW: 730, investmentNote: '未单独披露。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支。', power: '电网 + 可再生 PPA', grid: 'ERCOT / Oncor', verification: 'single-source', timeline: [{ date: '2017', event: '首期上线' }], sentiment: [], sources: [SRC_ITK] }),
  mk({ id: 'aws-loudoun', name: 'AWS US-East-1（Loudoun 集群）', operator: 'AWS（自建自营）', ultimateOwner: 'Amazon', phase: 4, statusLabel: '已投运（持续扩建）', city: 'Ashburn', county: 'Loudoun County', state: 'VA', lat: 39.04, lng: -77.49, operationalMW: 1500, investmentNote: '未单独披露（全球最大云区域，数十栋建筑合计约 1.5 GW）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Amazon 资产负债表内资本开支。', power: 'Dominion 电网 + 风光 PPA', grid: 'PJM / Dominion', verification: 'single-source', sentiment: [{ date: '2024–2026', tone: 'oppose', title: 'Loudoun 县居民对输电走廊与变电站扩张的反对持续；县级审查趋严' }], sources: [SRC_ITK] }),
  mk({ id: 'qts-atlanta-metro', name: 'QTS Atlanta-Metro', operator: 'QTS Data Centers', ultimateOwner: 'QTS（Blackstone 旗下）', phase: 4, statusLabel: '已投运', city: 'Atlanta', county: 'Fulton County', state: 'GA', lat: 33.79, lng: -84.39, operationalMW: 278, investmentNote: '未单独披露（前 Sears 设施改造）。', financingTags: ['私募基金持有', '开发商融资'], financingDetail: 'Blackstone 体系滚动开发。', power: '电网（现场变电站）', grid: 'SERC / Georgia Power', verification: 'single-source', sources: [SRC_ITK] }),
  mk({ id: 'dlr-lakeside', name: 'Digital Realty Lakeside（Chicago）', operator: 'Digital Realty（NYSE: DLR）', ultimateOwner: 'Digital Realty', phase: 4, statusLabel: '已投运', city: 'Chicago', county: 'Cook County', state: 'IL', lat: 41.85, lng: -87.64, operationalMW: 100, investmentNote: '未单独披露（约 110 万平方英尺运营商枢纽）。', financingTags: ['REIT 资本市场'], financingDetail: '上市 REIT，股权+债券滚动融资。', power: '电网', grid: 'PJM / ComEd', verification: 'single-source', sources: [SRC_ITK] }),

  // ---------- 已官宣新项目（2026-03 地图口径） ----------
  mk({ id: 'google-indiana', name: 'Google Fort Wayne', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 2, statusLabel: '在建', city: 'Fort Wayne', county: 'Allen County', state: 'IN', lat: 41.08, lng: -85.14, investmentNote: '约 $2B（官宣口径）。', committedUSD: 2_000_000_000, financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支。', grid: 'PJM / I&M', verification: 'single-source', sentiment: [], sources: [SRC_SCM] }),
  mk({ id: 'google-nebraska', name: 'Google Papillion（"Agate"）', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 2, statusLabel: '在建', city: 'Papillion', county: 'Sarpy County', state: 'NE', lat: 41.15, lng: -96.04, investmentNote: '约 $6 亿（官宣口径）。', committedUSD: 600_000_000, financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支。', grid: 'SPP / OPPD', verification: 'single-source', sentiment: [], sources: [SRC_SCM] }),
  mk({ id: 'google-pine-island', name: 'Google Pine Island', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 0, statusLabel: '已官宣，环境诉讼暂停开工', city: 'Pine Island', county: 'Olmsted County', state: 'MN', lat: 44.2, lng: -92.65, investmentNote: '$1B+（官宣口径）。', committedUSD: 1_000_000_000, financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支。', grid: 'MISO / Xcel', verification: 'single-source', timeline: [{ date: '2026-08', event: '法院签发临时限制令（TRO）暂停施工，待 MCEA 环境诉讼审理（原拟 2026-07 开工）' }], sentiment: [{ date: '2026-08', tone: 'oppose', title: 'MCEA 环境诉讼获 TRO，建设暂停（Savrn 延期台账）' }], sources: [SRC_SCM, SRC_SAVRN_DELAY] }),
  mk({ id: 'google-texas-panhandle', name: 'Google 德州三站点', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 0, statusLabel: '已官宣', city: 'Wilbarger / Armstrong / Haskell 县', county: '多县', state: 'TX', lat: 34.0, lng: -99.7, investmentNote: '计入 Google 德州 $40B 投资框架（官宣口径）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支。', grid: 'ERCOT', verification: 'single-source', sentiment: [], sources: [SRC_SCM] }),
  mk({ id: 'cologix-johnstown', name: 'Cologix Johnstown', operator: 'Cologix', ultimateOwner: 'Cologix', phase: 2, statusLabel: '在建', city: 'Johnstown', county: 'Licking County', state: 'OH', lat: 40.15, lng: -82.68, investmentNote: '约 $7B（官宣口径）。', committedUSD: 7_000_000_000, financingTags: ['开发商融资'], financingDetail: '托管开发商滚动融资。', grid: 'PJM / AEP Ohio', verification: 'single-source', sentiment: [], sources: [SRC_SCM] }),
  mk({ id: 'aws-northern-indiana', name: 'AWS 北印第安纳扩建', operator: 'AWS（自建自营）', ultimateOwner: 'Amazon', phase: 0, statusLabel: '已官宣', city: 'Northern Indiana', county: '多县', state: 'IN', lat: 41.7, lng: -86.25, investmentNote: '$15B（官宣口径，多年期扩建）。', committedUSD: 15_000_000_000, financingTags: ['企业自有资金 (capex)'], financingDetail: 'Amazon 资产负债表内资本开支。', grid: 'PJM / I&M·NIPSCO', verification: 'single-source', sentiment: [], sources: [SRC_SCM] }),
  mk({ id: 'google-bristow', name: 'Google Bristow', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 4, statusLabel: '已投运', city: 'Bristow', county: 'Prince William County', state: 'VA', lat: 38.72, lng: -77.54, operationalMW: 238, capacityNote: 'Epoch AI 目录收录：算力约 239k H100 等效（2026-09 采集，较 8 月 284k 下调），对应容量约 238 MW（IT）。', investmentNote: '未单独披露（计入 Alphabet capex）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支。', grid: 'PJM / Dominion', sentiment: [{ date: '2025–2026', tone: 'mixed', title: 'Prince William 县数据中心密集，县级审查趋严' }], sources: [SRC_EPOCH] }),
);

// ============================================================
// 批量补录（2026-08-11）：Epoch AI 目录收录但本库未覆盖的美国站点
// 投资/功率/算力数字均为 Epoch 卫星+设备模型推算值（非公司官宣），verification 标 estimated
// ============================================================
projects.push(
  // ---------- Amazon / Anthropic（密西西比） ----------
  mk({ id: 'aws-madison-ms', name: 'Amazon Madison Mega Site', operator: 'AWS（自建自营）', ultimateOwner: 'Amazon；用户 Anthropic', phase: 3, statusLabel: '投运并扩建中', city: 'Canton', county: 'Madison County', state: 'MS', lat: 32.61, lng: -90.04, operationalMW: 284, capacityNote: 'Epoch 目录：当前 214k H100 等效 / 284 MW（IT），规划 514k / 683 MW。', investmentNote: 'Epoch 模型估算：当前 $10.8B，规划 $25.9B（推算值，非公司官宣）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Amazon 资产负债表内资本开支（100% 自有资金，无外部债股拆分）。', grid: 'Entergy Mississippi', verification: 'estimated', sentiment: [{ date: '2025–2026', tone: 'support', title: '密西西比州将 AWS 投资列为史上最大招商项目之一' }], sources: [SRC_EPOCH] }),
  mk({ id: 'aws-ridgeland-ms', name: 'Amazon Ridgeland', operator: 'AWS（自建自营）', ultimateOwner: 'Amazon；用户 Anthropic', phase: 3, statusLabel: '投运并扩建中', city: 'Ridgeland', county: 'Madison County', state: 'MS', lat: 32.43, lng: -90.13, operationalMW: 228, capacityNote: 'Epoch 目录：当前 171k H100 等效 / 228 MW（IT），规划 788k / 840 MW。', investmentNote: 'Epoch 模型估算：当前 $8.6B，规划 $31.8B（推算值，非公司官宣）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Amazon 资产负债表内资本开支（100% 自有资金）。', grid: 'Entergy Mississippi', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  // ---------- Google ----------
  mk({ id: 'google-omaha', name: 'Google Omaha', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 4, statusLabel: '已投运', city: 'Omaha', county: 'Douglas County', state: 'NE', lat: 41.26, lng: -95.93, operationalMW: 237, capacityNote: 'Epoch 目录：当前 199k H100 等效 / 237 MW（IT，2026-11 修订），规划 904k / 395 MW。', investmentNote: 'Epoch 模型估算：当前 $9.0B，规划 $15.0B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'SPP / OPPD', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'google-cedar-rapids', name: 'Google Cedar Rapids', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 2, statusLabel: '在建', city: 'Cedar Rapids', county: 'Linn County', state: 'IA', lat: 42.02, lng: -91.62, capacityNote: 'Epoch 目录：规划 816k H100 等效 / 261 MW（IT）。', investmentNote: 'Epoch 模型估算：规划 $9.9B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'MISO / Alliant', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'google-storey', name: 'Google Storey County', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 3, statusLabel: '投运并扩建中', city: 'Storey County', county: 'Storey County', state: 'NV', lat: 39.45, lng: -119.53, operationalMW: 161, capacityNote: 'Epoch 目录：当前 154k H100 等效 / 161 MW（IT），规划 652k / 300 MW。', investmentNote: 'Epoch 模型估算：当前 $6.1B，规划 $11.4B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'WECC / NV Energy', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'google-midlothian', name: 'Google Midlothian', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 4, statusLabel: '已投运', city: 'Midlothian', county: 'Ellis County', state: 'TX', lat: 32.48, lng: -96.99, operationalMW: 103, capacityNote: 'Epoch 目录：当前 191k H100 等效 / 103 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $3.9B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'ERCOT / Oncor', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'google-kc-east', name: 'Google Kansas City East', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 4, statusLabel: '已投运', city: 'Kansas City', county: 'Jackson County', state: 'MO', lat: 39.1, lng: -94.42, operationalMW: 105, capacityNote: 'Epoch 目录：当前 245k H100 等效 / 105 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $4.0B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'SPP / Evergy', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'google-red-oak', name: 'Google Red Oak', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 3, statusLabel: '投运并扩建中', city: 'Red Oak', county: 'Ellis County', state: 'TX', lat: 32.52, lng: -96.81, operationalMW: 77, capacityNote: 'Epoch 目录：当前 108k H100 等效 / 77 MW（IT），规划 316k / 154 MW。', investmentNote: 'Epoch 模型估算：当前 $2.9B，规划 $5.8B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'ERCOT / Oncor', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'google-the-dalles', name: 'Google The Dalles', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 4, statusLabel: '已投运', city: 'The Dalles', county: 'Wasco County', state: 'OR', lat: 45.59, lng: -121.18, operationalMW: 154, capacityNote: 'Epoch 目录：当前 202k H100 等效 / 154 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $5.8B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', power: '哥伦比亚河水电', grid: 'BPA / Northern Wasco PUD', verification: 'estimated', sentiment: [{ date: '多年', tone: 'mixed', title: '当地对用水量与税收优惠的长期讨论（The Dalles 水协议曾引发诉讼）' }], sources: [SRC_EPOCH] }),
  mk({ id: 'google-mesa', name: 'Google Mesa', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 3, statusLabel: '投运并扩建中', city: 'Mesa', county: 'Maricopa County', state: 'AZ', lat: 33.42, lng: -111.83, operationalMW: 183, capacityNote: 'Epoch 目录：当前 343k H100 等效 / 183 MW（IT，2026-08 采集；较月初 126k/90MW 大幅上调，原规划值已转为当前值）。', investmentNote: 'Epoch 模型估算：当前 $6.9B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'WECC / SRP', verification: 'estimated', sentiment: [{ date: '2024–2026', tone: 'mixed', title: '亚利桑那干旱背景下数据中心用水受关注' }], sources: [SRC_EPOCH] }),
  mk({ id: 'google-lancaster', name: 'Google Lancaster', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 4, statusLabel: '已投运', city: 'Lancaster', county: 'Fairfield County', state: 'OH', lat: 39.71, lng: -82.6, operationalMW: 137, capacityNote: 'Epoch 目录：当前 130k H100 等效 / 137 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $5.2B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'PJM / AEP Ohio', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'google-arcola', name: 'Google Arcola', operator: 'Google（自建自营）', ultimateOwner: 'Alphabet', phase: 4, statusLabel: '已投运', city: 'Arcola', county: 'Loudoun County', state: 'VA', lat: 38.95, lng: -77.53, operationalMW: 77, capacityNote: 'Epoch 目录：当前 157k H100 等效 / 77 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $2.9B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Alphabet 资产负债表内资本开支（100% 自有资金）。', grid: 'PJM / Dominion', verification: 'estimated', sentiment: [{ date: '2024–2026', tone: 'oppose', title: 'Loudoun 县居民对数据中心扩张的反对持续' }], sources: [SRC_EPOCH] }),
  // ---------- Meta 既有园区 ----------
  mk({ id: 'meta-temple', name: 'Meta Temple', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Temple', county: 'Bell County', state: 'TX', lat: 31.1, lng: -97.34, operationalMW: 178, capacityNote: 'Epoch 目录：2026-11-01 时点达 202k H100 等效 / 178 MW（IT），园区按 Epoch 口径建成。', investmentNote: 'Epoch 模型估算：$6.7B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'ERCOT / Oncor', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-montgomery', name: 'Meta Montgomery', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 3, statusLabel: '投运并扩建中', city: 'Montgomery', county: 'Montgomery County', state: 'AL', lat: 32.37, lng: -86.3, operationalMW: 153, capacityNote: 'Epoch 目录：当前 175k H100 等效 / 153 MW（IT），规划 407k / 358 MW。', investmentNote: 'Epoch 模型估算：当前 $5.8B，规划 $13.6B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'SERC / Alabama Power', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-jeffersonville', name: 'Meta Jeffersonville', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Jeffersonville', county: 'Clark County', state: 'IN', lat: 38.28, lng: -85.74, operationalMW: 178, capacityNote: 'Epoch 目录：当前 203k H100 等效 / 178 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $6.7B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'PJM / Duke Energy', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-rosemount', name: 'Meta Rosemount', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Rosemount', county: 'Dakota County', state: 'MN', lat: 44.74, lng: -93.13, operationalMW: 178, capacityNote: 'Epoch 目录：当前 216k H100 等效 / 178 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $6.7B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'MISO / Xcel', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-kuna', name: 'Meta Kuna', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Kuna', county: 'Ada County', state: 'ID', lat: 43.49, lng: -116.42, operationalMW: 152, capacityNote: 'Epoch 目录：当前 173k H100 等效 / 152 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $5.8B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'WECC / Idaho Power', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-cheyenne', name: 'Meta Cheyenne', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 3, statusLabel: '投运并扩建中', city: 'Cheyenne', county: 'Laramie County', state: 'WY', lat: 41.1, lng: -104.85, operationalMW: 152, capacityNote: 'Epoch 目录：当前 173k H100 等效 / 152 MW（IT），规划 236k / 207 MW（2026-11 修订）。', investmentNote: 'Epoch 模型估算：当前 $5.8B，规划 $7.8B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'WECC / Black Hills Energy', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-sarpy', name: 'Meta Sarpy（Springfield）', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Springfield', county: 'Sarpy County', state: 'NE', lat: 41.08, lng: -96.13, operationalMW: 80, capacityNote: 'Epoch 目录：当前 92k H100 等效 / 80 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $3.0B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'SPP / OPPD', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-aiken', name: 'Meta Aiken', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Aiken', county: 'Aiken County', state: 'SC', lat: 33.56, lng: -81.72, operationalMW: 69, capacityNote: 'Epoch 目录：2026-10-29 时点 78k H100 等效 / 69 MW（IT，2026-11 修订下调），2026-11-05 时点规划 147k / 129 MW。', investmentNote: 'Epoch 模型估算：当前 $2.6B，后续 $4.9B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'SERC / Dominion SC', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-los-lunas', name: 'Meta Los Lunas', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Los Lunas', county: 'Valencia County', state: 'NM', lat: 34.81, lng: -106.73, operationalMW: 118, capacityNote: 'Epoch 目录：当前 134k H100 等效 / 118 MW（IT，2026-10-26 时点），远期规划 869k / 218 MW（2028-01 时点）。', investmentNote: 'Epoch 模型估算：当前 $4.5B，远期 $8.3B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'WECC / PNM', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-gallatin', name: 'Meta Gallatin', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Gallatin', county: 'Sumner County', state: 'TN', lat: 36.39, lng: -86.45, operationalMW: 87, capacityNote: 'Epoch 目录：当前 100k H100 等效 / 87 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $3.3B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'TVA', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-eagle-mountain', name: 'Meta Eagle Mountain', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Eagle Mountain', county: 'Utah County', state: 'UT', lat: 40.31, lng: -112.01, operationalMW: 133, capacityNote: 'Epoch 目录：当前 151k H100 等效 / 133 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $5.0B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'WECC / Rocky Mountain Power', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  // ---------- Microsoft ----------
  mk({ id: 'msft-goodyear', name: 'Microsoft Goodyear', operator: 'Microsoft（自建自营）', ultimateOwner: 'Microsoft；用户 OpenAI', phase: 4, statusLabel: '已投运', city: 'Goodyear', county: 'Maricopa County', state: 'AZ', lat: 33.45, lng: -112.36, operationalMW: 202, capacityNote: 'Epoch 目录：当前 205k H100 等效 / 202 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $7.7B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Microsoft 资产负债表内资本开支（100% 自有资金）。', grid: 'WECC / APS', verification: 'estimated', sentiment: [{ date: '2024–2026', tone: 'mixed', title: '凤凰城都会区数据中心用水与电价议题受关注' }], sources: [SRC_EPOCH] }),
  mk({ id: 'msft-osmium', name: 'Microsoft Project Osmium', operator: 'Microsoft（自建自营）', ultimateOwner: 'Microsoft；用户 OpenAI', phase: 4, statusLabel: '已投运', city: 'Cumming', county: 'Warren County', state: 'IA', lat: 41.48, lng: -93.76, operationalMW: 190, capacityNote: 'Epoch 目录：当前 156k H100 等效 / 190 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $7.2B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Microsoft 资产负债表内资本开支（100% 自有资金）。', grid: 'MISO / MidAmerican', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'msft-sat40', name: 'Microsoft SAT40（San Antonio）', operator: 'Microsoft（自建自营）', ultimateOwner: 'Microsoft', phase: 4, statusLabel: '已投运', city: 'San Antonio', county: 'Bexar County', state: 'TX', lat: 29.5, lng: -98.55, operationalMW: 75, capacityNote: 'Epoch 目录：当前 65k H100 等效 / 75 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $2.8B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Microsoft 资产负债表内资本开支（100% 自有资金）。', grid: 'ERCOT / CPS Energy', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'msft-sat14', name: 'Microsoft SAT14（San Antonio）', operator: 'Microsoft（自建自营）', ultimateOwner: 'Microsoft', phase: 4, statusLabel: '已投运', city: 'San Antonio', county: 'Bexar County', state: 'TX', lat: 29.35, lng: -98.45, operationalMW: 47, capacityNote: 'Epoch 目录：当前 45k H100 等效 / 47 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $1.8B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Microsoft 资产负债表内资本开支（100% 自有资金）。', grid: 'ERCOT / CPS Energy', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  // ---------- Stargate / Crusoe ----------
  mk({ id: 'stargate-lordstown', name: 'Stargate Lordstown（SoftBank 站点）', operator: 'SoftBank 体系（富士康旧厂改造报道）', ultimateOwner: 'Stargate 体系：SoftBank / OpenAI', phase: 2, statusLabel: '在建', city: 'Lordstown', county: 'Trumbull County', state: 'OH', lat: 41.17, lng: -80.86, capacityNote: 'Epoch 目录收录（Lordstown, OH）；2026-09 起 Epoch 给出规划口径：545k H100 等效 / 214 MW（IT）。', investmentNote: 'Epoch 模型估算：规划 $8.1B（推算值，2026-09 新增）。', financingTags: ['合资股权 (JV)', '母公司注资'], financingDetail: 'SoftBank 主导的 Stargate 站点。', financingBreakdown: { note: '站点级拆分未披露；股权结构参照 Stargate JV 层面（SoftBank / OpenAI 各 40%，Oracle / MGX 各 $7B，见 Abilene 条目）。' }, grid: 'PJM / FirstEnergy', verification: 'estimated', timeline: [{ date: '2026-10', event: '卫星复盘：屋顶工程大体就位（2026-07 时点），尚无建筑投运，首批供电估计 2027 年初（第三方追踪口径）' }], sentiment: [{ date: '2025–2026', tone: 'support', title: 'Lordstown 在通用汽车撤厂后欢迎再工业化投资' }, { date: '2026', tone: 'mixed', title: 'Lordstown 村 2026-01 颁布 180 天数据中心许可暂停令、2026-06 延长至年底（涉另一开发商争议，SoftBank 站点施工未停）' }], sources: [SRC_EPOCH, { label: 'stargate.how：AI Data Center Tracker', url: 'https://stargate.how/location', date: '2026-10-18' }] }),
  mk({ id: 'crusoe-abilene-msft', name: 'Crusoe Abilene 扩建（Microsoft）', operator: 'Crusoe（建设）', ultimateOwner: 'Microsoft（Epoch 口径：owner/users 均为 Microsoft）', phase: 2, statusLabel: '在建', city: 'Abilene', county: 'Taylor County', state: 'TX', lat: 32.5, lng: -99.8, capacityNote: 'Epoch 目录：规划 1708k H100 等效 / 672 MW（IT）。与 Stargate Abilene 园区相邻但 Epoch 单列。', investmentNote: 'Epoch 模型估算：规划 $25.5B（推算值）。', financingTags: ['开发商股权', '长期租约'], financingDetail: 'Crusoe 开发、Microsoft 锚定使用。', financingBreakdown: { note: '站点级债股拆分未披露；Crusoe 历史融资含股权轮与项目层面债务（如 Blue Owl 参与的 Abilene 首期融资报道），未获可核实的精确数字，不编造比例。' }, grid: 'ERCOT', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  // ---------- 第三方开发商 / 托管 ----------
  mk({ id: 'qts-cedar-rapids', name: 'QTS Cedar Rapids', operator: 'QTS Data Centers', ultimateOwner: 'QTS（Blackstone 旗下）', phase: 2, statusLabel: '在建', city: 'Cedar Rapids', county: 'Linn County', state: 'IA', lat: 41.98, lng: -91.67, plannedMW: 1133, capacityNote: 'Epoch 目录：规划 3669k H100 等效 / 1133 MW（IT），为 Epoch 追踪的最大第三方规划站点之一。', investmentNote: 'Epoch 模型估算：规划 $42.9B（推算值）。', financingTags: ['私募基金持有', '开发商融资'], financingDetail: 'Blackstone 体系滚动开发。', financingBreakdown: { note: '站点级债股拆分未披露；背景：Blackstone 2021 年以约 $10B 收购 QTS（历史交易口径），后续以 Blackstone 基金股权 + QTS 层面债务滚动开发。' }, grid: 'MISO / Alliant', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'stack-nva02', name: 'STACK Infrastructure NVA02', operator: 'STACK Infrastructure', ultimateOwner: 'STACK（IPI Partners 体系）', phase: 3, statusLabel: '投运并扩建中', city: 'Manassas', county: 'Prince William County', state: 'VA', lat: 38.77, lng: -77.5, operationalMW: 85, capacityNote: 'Epoch 目录：当前 61k H100 等效 / 85 MW（IT），规划 251k / 348 MW。', investmentNote: 'Epoch 模型估算：当前 $3.2B，规划 $13.2B（推算值）。', financingTags: ['私募基金持有', '开发商融资'], financingDetail: 'STACK 由 IPI Partners 持有，开发商滚动融资。', financingBreakdown: { note: '站点级债股拆分未披露；STACK 层面为 IPI Partners 基金股权 + 资产证券化/项目债务滚动结构。' }, grid: 'PJM / Dominion', verification: 'estimated', sentiment: [{ date: '2025–2026', tone: 'mixed', title: 'Prince William 县数据中心审批争议持续' }], sources: [SRC_EPOCH] }),
  mk({ id: 'stream-phoenix', name: 'Stream Phoenix（Goodyear）', operator: 'Stream Data Centers', ultimateOwner: 'Stream Data Centers', phase: 3, statusLabel: '投运并扩建中', city: 'Goodyear', county: 'Maricopa County', state: 'AZ', lat: 33.42, lng: -112.42, operationalMW: 64, capacityNote: 'Epoch 目录：当前 46k H100 等效 / 64 MW（IT），规划 160k / 220 MW。', investmentNote: 'Epoch 模型估算：当前 $2.4B，规划 $8.3B（推算值）。', financingTags: ['开发商融资'], financingDetail: 'Stream 开发商滚动融资。', financingBreakdown: { note: '站点级债股拆分未披露。' }, grid: 'WECC / APS', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'vantage-tx1', name: 'Vantage TX1（San Antonio）', operator: 'Vantage Data Centers', ultimateOwner: 'Vantage（DigitalBridge / Silver Lake）', phase: 3, statusLabel: '投运并扩建中', city: 'San Antonio', county: 'Bexar County', state: 'TX', lat: 29.42, lng: -98.49, operationalMW: 32, capacityNote: 'Epoch 目录：当前 39k H100 等效 / 32 MW（IT），规划 155k / 128 MW。', investmentNote: 'Epoch 模型估算：当前 $1.2B，规划 $4.8B（推算值）。', financingTags: ['开发商股权', '项目融资'], financingDetail: 'Vantage 开发商股权+项目债务滚动开发。', financingBreakdown: { note: '站点级拆分未披露；公司层面结构参照 Frontier 条目（JPMorgan/MUFG 债务 $22B + Silver Lake/DigitalBridge 股权 $3B，2026 年报道）。' }, grid: 'ERCOT / CPS Energy', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  // ---------- CoreWeave ----------
  mk({ id: 'cw-chester', name: 'CoreWeave Chester', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 3, statusLabel: '投运并扩建中', city: 'Chester', county: 'Chesterfield County', state: 'VA', lat: 37.36, lng: -77.44, operationalMW: 82, capacityNote: 'Epoch 目录：当前 88k H100 等效 / 82 MW（IT），规划 126k / 113 MW。', investmentNote: 'Epoch 模型估算：当前 $3.1B，规划 $4.3B（推算值）。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, financingBreakdown: { note: '公司层面 GPU 抵押债务+可转债+IPO 股权混合，站点级拆分未披露。' }, grid: 'PJM / Dominion', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'cw-muskogee', name: 'CoreWeave Muskogee', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 2, statusLabel: '在建', city: 'Muskogee', county: 'Muskogee County', state: 'OK', lat: 35.75, lng: -95.37, plannedMW: 153, capacityNote: 'Epoch 目录：规划 198k H100 等效 / 153 MW（IT）。', investmentNote: 'Epoch 模型估算：规划 $5.8B（推算值）。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, financingBreakdown: { note: '公司层面 GPU 抵押债务+股权混合，站点级拆分未披露。' }, grid: 'SPP / OG&E', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'cw-dalton', name: 'CoreWeave Dalton 1 & 2', operator: 'CoreWeave', ultimateOwner: CW_OWNER, phase: 4, statusLabel: '已投运', city: 'Dalton', county: 'Whitfield County', state: 'GA', lat: 34.77, lng: -84.97, operationalMW: 28, capacityNote: 'Epoch 目录：当前 32k H100 等效 / 28 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $1.1B（推算值）。', financingTags: ['GPU 抵押债务'], financingDetail: CW_FIN, financingBreakdown: { note: '公司层面 GPU 抵押债务+股权混合，站点级拆分未披露。' }, grid: 'SERC / Dalton Utilities', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  // ---------- xAI ----------
  mk({ id: 'xai-qts-atlanta', name: 'xAI @ QTS Atlanta', operator: 'xAI（QTS 机房内）', ultimateOwner: 'xAI（私有）', phase: 4, statusLabel: '已投运', city: 'Atlanta', county: 'Fulton County', state: 'GA', lat: 33.72, lng: -84.42, operationalMW: 17, capacityNote: 'Epoch 目录：当前 11k H100 等效 / 约 17 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $0.7B（推算值）。', financingTags: ['私募股权', '机房租赁'], financingDetail: 'xAI 租用 QTS 机房，资金来自公司层面股权+债务轮次。', financingBreakdown: { note: '站点级拆分未披露；公司层面 2025 年报道口径约 $5B 债务 + $5B 股权（见 Colossus 1 条目，单一信源）。' }, grid: 'SERC / Georgia Power', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
);

// ============================================================
// 批量补录（2026-08-17）：Epoch 目录新增收录站点 + 本周新签长期租约站点
// ============================================================
projects.push(
  // ---------- Epoch 目录 2026-08 新增收录（推算值口径） ----------
  mk({ id: 'meta-huntsville', name: 'Meta Huntsville', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 4, statusLabel: '已投运', city: 'Huntsville', county: 'Madison County', state: 'AL', lat: 34.73, lng: -86.59, operationalMW: 146, capacityNote: 'Epoch 目录（2026-08 新增收录）：当前 166k H100 等效 / 146 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $5.5B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支（100% 自有资金）。', grid: 'TVA 区域', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-qts-hillsboro-2', name: 'Meta-QTS Hillsboro 2', operator: 'QTS（建设），Meta（使用）', ultimateOwner: 'Meta Platforms / QTS（Blackstone 旗下）', phase: 4, statusLabel: '已投运', city: 'Hillsboro', county: 'Washington County', state: 'OR', lat: 45.52, lng: -122.99, operationalMW: 180, capacityNote: 'Epoch 目录（2026-08 新增收录）：当前 123k H100 等效 / 180 MW（IT）。', investmentNote: 'Epoch 模型估算：当前 $6.8B（推算值）。', financingTags: ['开发商融资', '长期租约'], financingDetail: 'QTS 承建、Meta 使用的合作园区（Epoch 口径 owner/users 均为 Meta，置信度 likely）。', grid: 'WECC / PGE 区域', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'qts-eagle-mountain', name: 'QTS Eagle Mountain', operator: 'QTS Data Centers', ultimateOwner: 'QTS（Blackstone 旗下）；用户 Meta（Epoch 口径）', phase: 1, statusLabel: '早期建设（Epoch 收录）', city: 'Eagle Mountain', county: 'Utah County', state: 'UT', lat: 40.38, lng: -112.04, plannedMW: 304, capacityNote: 'Epoch 目录（2026-08 新增收录）：规划 347k H100 等效 / 304 MW（IT），预计 2027 年中上线；与 Meta Eagle Mountain 园区同城。', investmentNote: 'Epoch 模型估算：规划 $11.5B（推算值）。', financingTags: ['私募基金持有', '开发商融资'], financingDetail: 'Blackstone 体系滚动开发。', grid: 'WECC / Rocky Mountain Power 区域', verification: 'estimated', sentiment: [], sources: [SRC_EPOCH] }),
  // ---------- 本周新签长期租约站点 ----------
  mk({
    id: 'terawulf-justified-ky', name: 'TeraWulf "Justified" · Hawesville', operator: 'TeraWulf（NASDAQ: WULF）', ultimateOwner: 'TeraWulf；锚定租户 Anthropic', phase: 1, statusLabel: '已签约，2027 H2 起交付', city: 'Hawesville', county: 'Hancock County', state: 'KY', lat: 37.9, lng: -86.74,
    plannedMW: 401, investmentNote: 'Anthropic 20 年租约（2026-07-06 官宣）：约 401 MW critical IT，初始期合同收入约 $19B（含延期最高 $33B，延期口径为单一信源）；2027 H2 首批投运、2028 初满载。',
    financingTags: ['长期租约', '高收益债', '可转债'], financingDetail: '矿场转 AI 托管：租约现金流 + 公司层面担保债/可转债（债务台账见 Lake Mariner 条目）；报道收购 Morgantown 电站强化电力保障。',
    financingBreakdown: { note: '站点级债股拆分未披露；公司层面债务工具见 terawulf-lake-mariner 条目（CCIR as-filed 口径）；2026-03 Morgan Stanley $500M 桥贷即对应本 Hawesville 项目（CCIR 报道）。', sources: [SRC_CCIR] },
    power: '电网（报道配套收购 Morgantown Generating Station）', grid: 'MISO（肯塔基西部）', verification: 'verified',
    timeline: [{ date: '2026-07-06', event: '官宣 Anthropic 20 年租约（401 MW / 约 $19B）' }, { date: '2026-08', event: '报道收购 Morgantown 电站；公司在手合同（backlog）约 $27B' }, { date: '2027 H2（计划）', event: '首批容量投运' }],
    sentiment: [],
    sources: [SRC_CNC, SRC_SAHM, { label: 'TickerNerd：WULF 预测与新闻汇编（含 Q2 业绩与 Morgantown 收购报道）', url: 'https://tickernerd.com/stock/wulf-forecast/', date: '2026-08' }],
  }),
  mk({
    id: 'riot-rockdale', name: 'Riot Rockdale（Anthropic 承租）', operator: 'Riot Platforms（NASDAQ: RIOT）', ultimateOwner: 'Riot Platforms；锚定租户 Anthropic', phase: 1, statusLabel: '已签约，分期交付至 2028', city: 'Rockdale', county: 'Milam County', state: 'TX', lat: 30.65, lng: -97.0,
    plannedMW: 191, investmentNote: 'Anthropic 20 年算力合同约 $9.1B（2026-08 报道，单一信源）；191 MW 自 Rockdale 站点分期交付至 2028；若两次 5 年延期行使，名义价值最高 $16.1B。',
    financingTags: ['长期租约'], financingDetail: 'Riot 旗舰比特币矿场电力转 AI 托管改造。',
    power: '电网', grid: 'ERCOT', verification: 'single-source',
    timeline: [{ date: '2026-08', event: '签署 Anthropic 20 年合同（191 MW / $9.1B）' }, { date: '2028（计划）', event: '分期交付完成' }],
    sentiment: [],
    sources: [SRC_SAHM],
  }),
);

// ============================================================
// 批量补录（2026-09-01）：Epoch 目录新增收录站点 + 本月新项目/取消案例
// ============================================================
projects.push(
  mk({ id: 'aws-new-albany', name: 'AWS New Albany', operator: 'AWS（自建自营）', ultimateOwner: 'Amazon；用户 Anthropic（Epoch 口径）', phase: 3, statusLabel: '投运并扩建中', city: 'New Albany', county: 'Licking County', state: 'OH', lat: 40.078, lng: -82.816, operationalMW: 213, plannedMW: 338, capacityNote: 'Epoch 目录（2026-09 新增收录）：当前 201k H100 等效 / 213 MW（IT），规划 351k / 338 MW。与 Meta Prometheus、Google New Albany 同城集群。', investmentNote: 'Epoch 模型估算：当前 $8.1B，规划 $12.8B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Amazon 资产负债表内资本开支（100% 自有资金）。', grid: 'PJM / AEP Ohio', verification: 'estimated', sentiment: [{ date: '2025–2026', tone: 'mixed', title: '俄亥俄数据中心集群带来的电价议题持续发酵' }], sources: [SRC_EPOCH] }),
  mk({ id: 'meta-lebanon-in', name: 'Meta Lebanon', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 2, statusLabel: '在建', city: 'Lebanon', county: 'Boone County', state: 'IN', lat: 40.05, lng: -86.47, plannedMW: 1000, capacityNote: '约 1 GW AI 园区（2026-08 行业盘点口径），施工高峰期约 4,000 名建筑工人。', investmentNote: '报道投资约 $10B（行业盘点口径，未见公司单独披露）。', committedUSD: 10_000_000_000, financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支。', grid: 'PJM / Duke Energy', verification: 'verified', timeline: [{ date: '2026-08', event: '行业盘点披露 1 GW / 约 $10B 在建园区' }], sentiment: [], sources: [{ label: 'EdgeUno：The Americas Data Center Boom', url: 'https://edgeuno.com/americas-data-center-boom-ai-infrastructure-2026/', date: '2026-08-26' }, { label: 'iRecruit：Hyperscale Data Center News 2026', url: 'https://www.irecruit.co/insights/hyperscale-data-center-news-2026', date: '2026-08-16' }] }),
  mk({ id: 'applied-digital-polaris-forge-2', name: 'Applied Digital Polaris Forge 2', operator: 'Applied Digital（NASDAQ: APLD）', ultimateOwner: 'Applied Digital；锚定租户为未具名投资级超大规模厂商', phase: 2, statusLabel: '在建', city: 'Harwood', county: 'Cass County', state: 'ND', lat: 46.98, lng: -96.88, plannedMW: 200, capacityNote: '初期 200 MW，2025-08-18 破土；首批预计 2026 H2、2027 年初满配。', investmentNote: '与未具名投资级超大规模厂商签署 $5B AI 工厂租约（2025-10）。', committedUSD: 5_000_000_000, financingTags: ['长期租约', '项目债务'], financingDetail: '租约现金流支持项目融资（同 Polaris Forge 1 模式）。', grid: 'MISO / Cass County Electric', verification: 'single-source', timeline: [{ date: '2025-08', event: '破土动工' }, { date: '2025-10', event: '签署 $5B 超大规模厂商租约' }], sentiment: [{ date: '2025–2026', tone: 'support', title: '北达科他州将 AI 基建列为招商重点' }], sources: [SRC_SAVRN] }),
  mk({ id: 'stratos-box-elder', name: 'Stratos Project Area', operator: 'Stratos（项目方）', ultimateOwner: 'Stratos Project Area（多站点战略）', phase: 0, statusLabel: '已官宣', city: 'Box Elder County', county: 'Box Elder County', state: 'UT', lat: 41.63, lng: -112.7, plannedMW: 3000, capacityNote: '占地约 4 万英亩，一期承诺 3 GW（超大规模 AI + 云 + 自备能源）；远期多站点最高 9 GW（官方项目材料口径）。', investmentNote: '未披露。', financingTags: ['开发商融资'], financingDetail: '园区+自备发电一体化开发模式；融资结构未披露。', power: '自备能源 + 电网', grid: 'WECC / Rocky Mountain Power 区域', verification: 'single-source', timeline: [{ date: '2026-08', event: '项目材料披露：一期 3 GW、远期最高 9 GW' }], sentiment: [], sources: [{ label: 'IntraLAN：RAM Crisis 报道（引述 Stratos 项目材料）', url: 'https://www.intralan.co.uk/ram-crisis-ai-memory-prices/', date: '2026-08-19' }] }),
  mk({ id: 'project-tango', name: 'Project Tango（已取消案例）', operator: '未披露（开发商代号）', ultimateOwner: '未披露', phase: 0, statusLabel: '县委员会否决，项目取消', city: 'Arden（Loxahatchee 区域）', county: 'Palm Beach County', state: 'FL', lat: 26.65, lng: -80.27, plannedMW: 0, capacityNote: 'Palm Beach 县委员会 5-1 否决（12 小时以上听证后）；社区反对 + 用水争议 + 区划否决（Savrn 延期台账）。', investmentNote: '未披露，未落地。', financingTags: ['（未落地）'], financingDetail: '因地方否决终止，未进入融资阶段；佛罗里达大型园区社区反对的典型案例。', power: '—', grid: 'SERC / FPL', verification: 'single-source', timeline: [{ date: '2026-08', event: '县委员会 5-1 否决，项目取消' }], sentiment: [{ date: '2026', tone: 'oppose', title: '社区长期反对（用水与区划议题），最终以县委员会否决告终' }], sources: [SRC_SAVRN_DELAY] }),
  // 2026-11-04 补录
  mk({ id: 'meta-bowling-green', name: 'Meta Bowling Green', operator: 'Meta（自建自营）', ultimateOwner: 'Meta Platforms', phase: 0, statusLabel: '已官宣（Epoch 收录）', city: 'Bowling Green', county: 'Wood County', state: 'OH', lat: 41.37, lng: -83.65, plannedMW: 422, capacityNote: 'Epoch 目录 2026-11 新增收录：规划 855k H100 等效 / 422 MW（IT，2028-01 时点推算）。', investmentNote: '未披露；Epoch 模型估算约 $16.0B（推算值）。', financingTags: ['企业自有资金 (capex)'], financingDetail: 'Meta 资产负债表内资本开支。', grid: 'PJM / AEP Ohio', verification: 'estimated', timeline: [{ date: '2026-11', event: 'Epoch 目录新增收录（规划口径 2028 年初建成）' }], sentiment: [], sources: [SRC_EPOCH] }),
  mk({ id: 'ports-pike', name: 'PORTS-Pike Technology Campus', operator: 'SB Energy（建设/持有/运营）', ultimateOwner: 'SB Energy（SoftBank 子公司）；OpenAI 为 20 年期租户，NVIDIA 为独家算力基础设施供应商', phase: 1, statusLabel: '已签约，前期开发', city: 'Piketon', county: 'Pike County', state: 'OH', lat: 39.07, lng: -83.0, plannedMW: 8000, capacityNote: 'OpenAI 已签约租用约 8 IT-GW（首期 4.25 IT-GW）；SB Energy 口径园区 10 GW，配套最高 10 GW 自备发电（≥9.2 GW 燃气）；首批 800 MW 预计 2028 年上线，分期建设至 2032。', investmentNote: '20 年租约、全建成本估算超 $500B（The Information 2026-06 报道口径）；DOE 前 Portsmouth 铀浓缩厂址公私合作再开发（2026-03）；AEP Ohio 输电升级 $4.2B。', financingTags: ['长期租约', '战略投资', '母公司注资'], financingDetail: 'SB Energy 建设、持有并运营；NVIDIA 向 SB Energy 投资 $1.5B 并为首期 4.25 IT-GW 提供信用支持；OpenAI 按建成可用容量付费的 20 年租约，Stargate LLC 未被列为业主方。', financingBreakdown: { note: '站点级债股拆分未披露；已公开部分仅 NVIDIA $1.5B 股权投资与信用支持承诺，其余结构未公布。' }, power: '配套新建燃气发电 ≥9.2 GW + 电网', grid: 'PJM / AEP Ohio', verification: 'verified', timeline: [{ date: '2026-03', event: 'DOE 宣布与 SoftBank / SB Energy 公私合作，再开发前 Portsmouth 铀浓缩厂为 PORTS Technology Campus' }, { date: '2026-08-17', event: 'OpenAI 官宣约 8 IT-GW 容量协议（首期 4.25 IT-GW，NVIDIA 独家算力供应商）' }, { date: '2028（计划）', event: '首批 800 MW 上线，分期建设至 2032' }], sentiment: [{ date: '2026', tone: 'mixed', title: '联邦与州层面对巨型园区支持力度大，但 10 GW 自备燃气发电的环境审查受关注' }], sources: [{ label: 'stargate.how：AI Data Center Tracker', url: 'https://stargate.how/location', date: '2026-10-18' }, { label: 'The Decoder：OpenAI 洽谈 10 GW 俄亥俄园区', url: 'https://the-decoder.com/openai-wants-its-biggest-data-center-yet-and-nvidia-would-back-the-bill/', date: '2026-06-10' }, { label: 'New Market Pitch：Who is building the biggest AI data center?', url: 'https://newmarketpitch.com/blogs/news/ai-data-center-biggest-campus', date: '2026-10-28' }] }),
);

// Epoch AI Frontier Data Centers 目录口径：各站点算力（千块 H100 等效，k H100-eq）
// 来源：https://epoch.ai/data/ai-data-centers/directory （采集日期 2026-11-04）
// 仅收录本库中被 Epoch 目录覆盖的站点；未覆盖的站点不显示该字段。
// ---------- Epoch AI 算力（k H100 当量，2026-11-04 采集自 directory 内嵌数据） ----------
export const COMPUTE_H100EQ_K: Record<string, number> = {
  'xai-colossus-2': 1112,
  'msft-fairwater-atlanta': 769,
  'meta-prometheus': 536,   // 2026-11-04：Epoch 模型修订（2026-10-30 时点，原 677）
  'aws-rainier': 818,       // 2026-11-04：Epoch（2026-10-28 时点，原 686）；Epoch 口径全球最大在运站点
  'qts-richmond': 601,      // QTS Richmond 1+2+3 合计
  'stargate-abilene': 1019, // 2026-11-04：Epoch（2026-11-01 时点，全量建成口径，原 509）
  'msft-fairwater-wi': 446,
  'google-columbus': 332,   // 2026-11-04：Epoch 修订（原 409）
  'google-new-albany': 324, // 2026-11-04：Epoch 修订下调（2026-10-30 时点，原 616）
  'google-council-bluffs': 256, // 2026-11-04：Epoch 修订（原 289）
  'google-lincoln': 198,    // 2026-11-04：Epoch 修订（原 288）
  'google-bristow': 210,    // 2026-11-04：Epoch 修订（原 239）
  'xai-colossus-1': 276,
  'cw-denton': 253,
  'galaxy-helios': 160,
  'coreweave-polaris-forge-1': 93,
  'core-scientific-network': 79,   // Epoch 口径仅含 Marble NC 站点
  'terawulf-lake-mariner': 293,   // 2026-11-04：Epoch（2026-11-01 时点，原 59）
  'nebius-us': 57,                 // Epoch 口径仅含 Vineland NJ（Microsoft-Nebius）站点
  'google-pryor': 637,      // 2026-11-04：Epoch H100 当量换算修订（IT 功率不变，原 763）
  // 2026-08-11 补录（Epoch 目录）
  'google-omaha': 199,      // 2026-11-04：Epoch 修订（原 268）
  'google-kc-east': 203,    // 2026-11-04：Epoch 修订（原 245）
  'aws-madison-ms': 214,
  'msft-goodyear': 205,
  'meta-jeffersonville': 203,
  'google-the-dalles': 175, // 2026-11-04：Epoch 修订（原 202）
  'google-midlothian': 144, // 2026-11-04：Epoch 修订（原 191）
  'meta-montgomery': 175,
  'meta-temple': 202,       // 2026-11-04：Epoch（2026-11-01 时点已达全量，原 173）
  'meta-kuna': 173,
  'meta-cheyenne': 173,
  'aws-ridgeland-ms': 171,
  'meta-aiken': 78,         // 2026-11-04：Epoch 修订下调（2026-10-29 时点，原 162）
  'google-arcola': 108,     // 2026-11-04：Epoch 修订（原 157）
  'msft-osmium': 156,
  'google-storey': 134,     // 2026-11-04：Epoch 修订（原 154）
  'meta-eagle-mountain': 151,
  'google-lancaster': 130,
  'google-mesa': 290,       // 2026-11-04：Epoch 修订（原 343）
  'meta-los-lunas': 134,    // 2026-11-04：Epoch（2026-10-26 时点，原 100）
  'meta-gallatin': 100,
  'meta-sarpy': 92,
  'cw-chester': 88,
  'google-nebraska': 101,   // 2026-11-04：Epoch（Papillion 上调，原 80）
  'msft-sat40': 65,
  'stack-nva02': 61,
  'stream-phoenix': 46,
  'msft-sat14': 45,
  'vantage-tx1': 39,
  'cw-dalton': 32,
  'xai-qts-atlanta': 11,
  // 2026-08-17 补录（Epoch 目录新增收录）
  'meta-huntsville': 166,
  'meta-qts-hillsboro-2': 123,
  'aws-pennsylvania': 81,    // Epoch 站点 AWS Berwick
  // 2026-09-01 补录（Epoch 目录新增收录）
  'aws-new-albany': 201,
};

// ---------- Epoch AI 站点明细（IT 功率 / 成本估算 / 设施级冷却 / 芯片，2026-11-04 采集） ----------
export interface EpochDetail {
  slug: string;            // Epoch 站点页 slug
  itMW?: number;           // 当前 IT 功率（MW）
  costB?: number;          // 当前 Epoch 资本成本估算（$B）
  projH100K?: number;      // 规划算力（k H100 当量）
  projMW?: number;         // 规划 IT 功率（MW）
  projCostB?: number;      // 规划成本估算（$B）
  cooling?: string;        // 设施级冷却方式（Epoch 卫星/设备模型口径，非机柜级液冷）
  chips?: string;          // Epoch 估算芯片型号
  note?: string;
}
export const EPOCH_DETAIL: Record<string, EpochDetail> = {
  'xai-colossus-2': { slug: 'colossus-2', itMW: 946, costB: 35.8, projH100K: 1824, projMW: 1531, projCostB: 58.0, cooling: '风冷冷水机组 + 风冷冷凝器', chips: 'NVIDIA B200 / B300' },
  'xai-colossus-1': { slug: 'colossus-1', itMW: 340, costB: 12.9, cooling: '蒸发式冷却塔', chips: 'NVIDIA H100 / H200 / B200' },
  'msft-fairwater-atlanta': { slug: 'microsoft-fairwater-atlanta', itMW: 636, costB: 24.1, cooling: '风冷冷水机组', chips: 'NVIDIA B200' },
  'msft-fairwater-wi': { slug: 'microsoft-fairwater-wisconsin', itMW: 369, costB: 14.0, projH100K: 4528, projMW: 2263, projCostB: 85.7, cooling: '风冷冷凝器', chips: 'NVIDIA B200' },
  'meta-prometheus': { slug: 'meta-prometheus', itMW: 471, costB: 17.8, projH100K: 1164, projMW: 1022, projCostB: 38.7, cooling: '未披露', chips: 'NVIDIA B200', note: '2026-11：Epoch 修订——当前 536k/471MW/$17.8B（2026-10-30 时点，原 677k/562MW/$21.3B）；规划上调至 1164k/1022MW/$38.7B（2028-07 时点）。' },
  'meta-hyperion': { slug: 'meta-hyperion', projH100K: 4143, projMW: 1632, projCostB: 61.8, cooling: '风冷冷水机组', chips: 'NVIDIA Rubin（规划）', note: '2026-11：Epoch 规划口径微调（原 4254k/1676MW/$63.5B）。' },
  'aws-rainier': { slug: 'anthropic-amazon-new-carlisle', itMW: 1037, costB: 39.3, projH100K: 1746, projMW: 1925, projCostB: 72.9, cooling: '未披露', chips: 'Amazon Trainium2', note: '2026-11：Epoch 当前 818k/1037MW/$39.3B（2026-10-28 时点），为其追踪口径全球最大在运 AI 站点。' },
  'stargate-abilene': { slug: 'openai-stargate-abilene', itMW: 824, costB: 31.2, cooling: '风冷冷水机组', chips: 'NVIDIA B200 / B300', note: '2026-11：Epoch 2026-11-01 时点达 1019k/824MW/$31.2B，规划口径收敛（园区按 Epoch 估算基本建成）。' },
  'vantage-frontier': { slug: 'openai-stargate-shackelford', projH100K: 4563, projMW: 1400, projCostB: 53.0, cooling: '未披露', chips: 'NVIDIA Rubin（规划）' },
  'stargate-jupiter': { slug: 'openai-stargate-new-mexico', projH100K: 5104, projMW: 1750, projCostB: 66.3 },
  'stargate-saline': { slug: 'openai-stargate-michigan', projH100K: 2880, projMW: 988, projCostB: 37.4 },
  'stargate-port-washington': { slug: 'openai-stargate-wisconsin', projH100K: 2628, projMW: 902, projCostB: 34.2 },
  'stargate-milam': { slug: 'openai-stargate-milam', projH100K: 2496, projMW: 857, projCostB: 32.5 },
  'google-indiana': { slug: 'google-fort-wayne', projH100K: 2941, projMW: 863, projCostB: 32.7, note: '2026-11：Epoch 规划算力再下调至 2941k（9 月为 3607k，最早 4704k；功率/成本不变）。' },
  'google-columbus': { slug: 'google-columbus', itMW: 303, costB: 11.5, projH100K: 576, projMW: 386, projCostB: 14.6, cooling: '蒸发式冷却塔', chips: 'Google TPU v5e / v5p / v6e / v7' },
  'google-new-albany': { slug: 'google-new-albany', itMW: 333, costB: 12.6, cooling: '蒸发式冷却塔', chips: 'Google TPU v5e / v5p / v6e / v7', note: '2026-11：Epoch 修订下调至 324k/333MW/$12.6B（2026-10-30 时点，原 616k/453MW/$17.2B）。' },
  'google-council-bluffs': { slug: 'google-council-bluffs-east', itMW: 237, costB: 9.0, cooling: '蒸发式冷却塔', chips: 'Google TPU v5e / v5p / v6e / v7' },
  'google-lincoln': { slug: 'google-lincoln', itMW: 141, costB: 5.3, projH100K: 672, projMW: 283, projCostB: 10.7, cooling: '蒸发式冷却塔', chips: '未披露' },
  'google-bristow': { slug: 'google-bristow', itMW: 238, costB: 9.0, cooling: '蒸发式冷却塔', chips: 'Google TPU v5e / v5p / v6e / v7' },
  'google-pryor': { slug: 'google-pryor-north', itMW: 368, costB: 13.9, cooling: '蒸发式冷却塔', chips: 'Google TPU v5e / v5p', note: '2026-11：Epoch H100 当量换算修订为 637k（IT 功率/成本不变，368MW/$13.9B）。' },
  'qts-richmond': { slug: 'qts-richmond-1', itMW: 562, costB: 21.3, cooling: '未逐栋采集', note: 'Epoch 将 Richmond 拆为 3 个站点：R1 243k/238MW/$9.0B、R2 183k/180MW/$6.8B、R3 175k/144MW/$5.5B（R3 规划 291k/240MW/$9.1B）；此处 itMW/costB 为三站合计。' },
  'galaxy-helios': { slug: 'coreweave-helios', itMW: 132, costB: 5.0, projH100K: 638, projMW: 528, projCostB: 20.0, cooling: '风冷冷水机组', chips: 'NVIDIA B200' },
  'coreweave-polaris-forge-1': { slug: 'coreweave-ellendale-nd', itMW: 68, costB: 2.6, projH100K: 505, projMW: 400, projCostB: 15.2, cooling: '风冷冷水机组', chips: 'NVIDIA B200' },
  'terawulf-lake-mariner': { slug: 'anthropic-lake-mariner', itMW: 210, costB: 8.0, projH100K: 527, projMW: 378, projCostB: 14.3, cooling: '干式冷却器', chips: 'Google TPU v7（Epoch 估算）', note: '2026-11：Epoch 当前 293k/210MW/$8.0B（2026-11-01 时点，大幅爬坡）；2026-09 Epoch 同址新增 "Core42 Lake Mariner" 条目（71k/58MW/$2.2B，G42 租户集群），与本条目并列。' },
  'cw-denton': { slug: 'coreweave-denton-tx', itMW: 262, costB: 9.9, projH100K: 271, projMW: 282, projCostB: 10.7 },
  'core-scientific-network': { slug: 'coreweave-marble-nc', itMW: 65, costB: 2.5, note: 'Epoch 口径仅含 Marble NC 站点；Core Scientific 全网 >590 MW 分布于多县。' },
  'nebius-us': { slug: 'microsoft-nebius-new-jersey', itMW: 50, costB: 1.9, note: 'Epoch 口径仅含 Vineland NJ 站点。' },
  // 2026-08-11 补录
  'google-nebraska': { slug: 'google-papillion', itMW: 237, costB: 9.0, note: 'Epoch 站点为 Google Papillion（本条目 Papillion "Agate"）。' },
  'google-texas-panhandle': { slug: 'goodnight', projH100K: 2279, projMW: 1006, projCostB: 38.1, note: 'Epoch 站点 "Goodnight"（Claude, Armstrong County）对应本条三站点中的 Armstrong 县站点；规划口径为 Epoch 推算。' },
  'aws-madison-ms': { slug: 'amazon-madison-mega-site', itMW: 284, costB: 10.8, projH100K: 514, projMW: 683, projCostB: 25.9 },
  'aws-ridgeland-ms': { slug: 'amazon-ridgeland', itMW: 228, costB: 8.6, projH100K: 788, projMW: 840, projCostB: 31.8 },
  'google-omaha': { slug: 'google-omaha', itMW: 237, costB: 9.0, projH100K: 904, projMW: 395, projCostB: 15.0 },
  'google-cedar-rapids': { slug: 'google-cedar-rapids', projH100K: 670, projMW: 261, projCostB: 9.9 },
  'qts-cedar-rapids': { slug: 'qts-cedar-rapids', projH100K: 2251, projMW: 1133, projCostB: 42.9, note: '2026-11：Epoch 站点归属更新为 Meta（原未指明），规划算力由 3669k 修订为 2251k（功率/成本不变）。' },
  'msft-goodyear': { slug: 'microsoft-goodyear', itMW: 202, costB: 7.7 },
  'msft-osmium': { slug: 'microsoft-project-osmium', itMW: 190, costB: 7.2 },
  'msft-sat40': { slug: 'microsoft-sat40', itMW: 75, costB: 2.8 },
  'msft-sat14': { slug: 'microsoft-sat14', itMW: 47, costB: 1.8 },
  'stargate-lordstown': { slug: 'openai-stargate-lordstown', projH100K: 545, projMW: 214, projCostB: 8.1, note: '2026-09：Epoch 新增规划口径（此前无数值）。' },
  'crusoe-abilene-msft': { slug: 'crusoe-abilene-expansion', projH100K: 1708, projMW: 672, projCostB: 25.5 },
  'stack-nva02': { slug: 'stack-infrastructure-nva02', itMW: 85, costB: 3.2, projH100K: 251, projMW: 348, projCostB: 13.2 },
  'stream-phoenix': { slug: 'stream-phoenix', itMW: 64, costB: 2.4, projH100K: 160, projMW: 220, projCostB: 8.3 },
  'vantage-tx1': { slug: 'vantage-tx1', itMW: 32, costB: 1.2, projH100K: 155, projMW: 128, projCostB: 4.8 },
  'cw-chester': { slug: 'coreweave-chester-va', itMW: 82, costB: 3.1, projH100K: 126, projMW: 113, projCostB: 4.3 },
  'cw-muskogee': { slug: 'coreweave-muskogee-ok', projH100K: 198, projMW: 153, projCostB: 5.8 },
  'cw-dalton': { slug: 'coreweave-dalton-1-2', itMW: 28, costB: 1.1 },
  'xai-qts-atlanta': { slug: 'xai-qts-atlanta', itMW: 17, costB: 0.7 },
  'meta-temple': { slug: 'meta-temple', itMW: 178, costB: 6.7, note: '2026-11：Epoch 2026-11-01 时点达全量（202k/178MW/$6.7B），规划口径收敛。' },
  'meta-montgomery': { slug: 'meta-montgomery', itMW: 153, costB: 5.8, projH100K: 407, projMW: 358, projCostB: 13.6 },
  'meta-jeffersonville': { slug: 'meta-jeffersonville', itMW: 178, costB: 6.7 },
  'meta-rosemount': { slug: 'meta-rosemount', itMW: 178, costB: 6.7 },
  'meta-kuna': { slug: 'meta-kuna', itMW: 152, costB: 5.8 },
  'meta-cheyenne': { slug: 'meta-cheyenne', itMW: 152, costB: 5.8, projH100K: 236, projMW: 207, projCostB: 7.8 },
  'meta-sarpy': { slug: 'meta-sarpy', itMW: 80, costB: 3.0 },
  'meta-aiken': { slug: 'meta-aiken', itMW: 69, costB: 2.6, projH100K: 147, projMW: 129, projCostB: 4.9, note: '2026-11：Epoch 修订下调当前口径至 78k/69MW/$2.6B（2026-10-29 时点），新增 2026-11-05 时点 147k/129MW/$4.9B。' },
  'meta-los-lunas': { slug: 'meta-los-lunas', itMW: 118, costB: 4.5, projH100K: 869, projMW: 218, projCostB: 8.3, note: '2026-11：Epoch 当前 134k/118MW/$4.5B（2026-10-26 时点），新增远期规划 869k/218MW/$8.3B（2028-01 时点）。' },
  'meta-gallatin': { slug: 'meta-gallatin', itMW: 87, costB: 3.3 },
  'meta-eagle-mountain': { slug: 'meta-eagle-mountain', itMW: 133, costB: 5.0 },
  'google-storey': { slug: 'google-storey-county', itMW: 161, costB: 6.1, projH100K: 541, projMW: 300, projCostB: 11.4 },
  'google-midlothian': { slug: 'google-midlothian', itMW: 103, costB: 3.9 },
  'google-kc-east': { slug: 'google-kansas-city-east', itMW: 105, costB: 4.0 },
  'google-red-oak': { slug: 'google-red-oak', itMW: 77, costB: 2.9, projH100K: 279, projMW: 154, projCostB: 5.8 },
  'google-the-dalles': { slug: 'google-the-dalles', itMW: 154, costB: 5.8, cooling: '蒸发式冷却塔（SPX NC8422V-1 × 28）', chips: 'Google TPU v6e / v5p / v7' },
  'google-mesa': { slug: 'google-mesa', itMW: 183, costB: 6.9, note: '2026-08：Epoch 将原规划值（343k/183MW/$6.9B）转为当前值；2026-11 H100 当量修订为 290k。' },
  'google-lancaster': { slug: 'google-lancaster', itMW: 137, costB: 5.2 },
  'google-arcola': { slug: 'google-arcola', itMW: 77, costB: 2.9 },
  // 2026-08-17 补录（Epoch 目录新增收录）
  'aws-pennsylvania': { slug: 'aws-berwick', itMW: 108, costB: 4.1, projH100K: 145, projMW: 169, projCostB: 6.4, note: 'Epoch 站点 "AWS Berwick"（2026-08 新增收录），应为 Susquehanna 核电旁园区。' },
  'meta-huntsville': { slug: 'meta-huntsville', itMW: 146, costB: 5.5 },
  'meta-qts-hillsboro-2': { slug: 'meta-qts-hillsboro-2', itMW: 180, costB: 6.8 },
  'qts-eagle-mountain': { slug: 'qts-eagle-mountain', projH100K: 347, projMW: 304, projCostB: 11.5, note: '2026-11：Epoch 站点归属更新为 Meta（原未指明）。' },
  // 2026-09-01 补录（Epoch 目录新增收录）
  'aws-new-albany': { slug: 'aws-new-albany', itMW: 213, costB: 8.1, projH100K: 351, projMW: 338, projCostB: 12.8 },
  'cipher-barber-lake': { slug: 'anthropic-barber-lake', projH100K: 288, projMW: 207, projCostB: 7.8, note: 'Epoch 站点名 "Anthropic Barber Lake"（2026-09 新增收录，owner=Cipher Mining）。' },
  // 2026-11-04 补录（Epoch 目录新增收录）
  'meta-bowling-green': { slug: 'meta-bowling-green', projH100K: 855, projMW: 422, projCostB: 16.0, note: 'Epoch 站点 "Meta Bowling Green"（2026-11 新增收录；规划口径为 2028-01 时点推算）。' },
  'cw-lancaster': { slug: 'coreweave-lancaster-greenfield-site', projH100K: 233, projMW: 92, projCostB: 3.5, note: 'Epoch 站点 "CoreWeave Lancaster Greenfield site"（2026-11 新增收录，users=OpenAI；规划为 2027-06 时点）。本条目 250 MW 为设施/并网口径，与 Epoch 92 MW IT 口径并存。' },
};
export const EPOCH_SITE_URL = (slug: string) => `https://epoch.ai/data/ai-data-centers/directory/${slug}`;

export const EPOCH_DIRECTORY_URL = 'https://epoch.ai/data/ai-data-centers/directory';

// ---------- 总括数据 ----------
export const overview = {
  asOf: '2026-11-04',
  // 公司层面已官宣的美国 AI 数据中心投资承诺（口径：公司公告，含多年期）
  corporateCommitments: [
    { company: 'Stargate 合资 (OpenAI/SoftBank/Oracle/MGX)', amount: 500, note: '4 年最高 $500B / 10 GW，已承诺超 $400B；另 OpenAI 以 20 年租约锁定 PORTS-Pike 园区约 8 IT-GW（2026-08，租户侧承诺，不计入 Stargate LLC 口径）', url: 'https://openai.com/index/announcing-the-stargate-project/' },
    { company: 'Amazon', amount: 100, note: 'AWS 美国多州多年期 $100B 承诺；2026-07 发行约 $24.9B 八期票据（公司公告口径）' },
    { company: 'Microsoft', amount: 80, note: 'FY2025 AI 数据中心投资约 $80B；FY2026（至 2026-06）固定资产新增约 $116B（财报口径，口径更宽）', url: 'https://capitalandcompute.net/blog/ai-data-center-stocks/' },
    { company: 'Google', amount: 75, note: '美国 AI 数据中心扩建 $75B；2026-06 起 $80B 股权融资组合（$30B 承销增发+强制可转债 / $40B ATM / $10B 伯克希尔私募配售），债务余额一年内由约 $16B 升至约 $100B；2026-02 发行 $20B 七期高级债（含英镑/瑞郎部分合计约 $32B），2026-11 报道再寻求 $20–25B 美债发行（单一信源）', url: 'https://www.tmtfinance.com/intel/2026-hyperscaler-capex-tops-us700bn-analysis' },
    { company: 'Meta', amount: 65, note: '含路易斯安那 2GW+ 园区；2026 capex 指引收窄至 $130–145B（Q2 财报）；Q2 新增债务 $24.9B 并暂停回购，转向合资表外融资（El Paso 1 GW BlackRock 合资报道）；2025-10 备案最高 $30B 债券发行（公司史上最大）', url: 'https://www.tmtfinance.com/intel/2026-hyperscaler-capex-tops-us700bn-analysis' },
    { company: 'Oracle', amount: 40, note: '美国云区域扩建 $40B；2026-02 公布年度发债+股权融资 $45–50B 计划，FY2026 已募集约 $43B 债务；2026-11 再度发行 $10B 债券引发市场对 AI 债务担忧；未来租约义务攀升至 $261B（2026-08-31 口径）', url: 'https://www.idcnova.com/news/Microsoft-and-Meta-Add-50-Billion-to-Future-Data-Center-Lease-Commitments-5272' },
  ],
  industryContext: [
    '在建 AI 数据中心（全美追踪口径）：71 处、合计 36.6 GW（AI Data Center Index, 2026-06）',
    '报道显示 2026 年规划容量中 30–50% 可能延至 2027–2028（并网排队 5–7 年、许可与施工瓶颈）；SemiAnalysis 认为头部自建项目管线总体稳定',
    '按期推进的项目普遍采用现场发电（燃气轮机/燃料电池）绕开并网排队',
    'AI 相关债务发行 2026 年前 9 个月约 $466B（Morgan Stanley，上年同期约 $101B）；NVIDIA 2026-06 发行 $25B 债（2021 年以来首次）；IMF 2026-10 GFSR：五大科技公司占全球投资级债发行约 10%',
    '表外义务持续攀升：微软/Meta/Oracle 未来租约约 $155B/$104B/$261B（IDC Nova 2026-08-31）；穆迪 2026-07 口径六大云厂商直接债务 $460B + 表外租约承诺合计 $1.2T（约 $820B 与在建项目相关）',
    '社区反对升级为制度化限制：SemiAnalysis 测绘约 300 项地方暂停令（2026-09）；第三方追踪 632 个辖区曾实施暂停令（2026-09）；2026-08 民调 46% 选民对数据中心持负面观感',
    '州级监管收紧：德州暂停并网审批与 TCEQ 环境许可（2026-08/09）；俄勒冈冻结州立土地用于数据中心至 2027-07（2026-09）；宾州 GRID 审查行政令（2026-08）；加州洛杉矶县临时禁令（2026-09）',
  ],
};
