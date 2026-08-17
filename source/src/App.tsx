import { useMemo, useState } from 'react';
import TrackerMap, { PHASE_COLORS } from '@/components/TrackerMap';
import {
  projects,
  overview,
  PHASE_LABELS,
  VERIFICATION_LABELS,
  COMPUTE_H100EQ_K,
  EPOCH_DETAIL,
  EPOCH_SITE_URL,
  EPOCH_DIRECTORY_URL,
  type Project,
  type Tone,
} from '@/data/projects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

// ===== 券商汇报配色 =====
// 主蓝 #0070C0 | 深蓝 #002060 | 藏青 #173E81 | 红 #C00000 | 黄 #FFC91A

const TONE_STYLE: Record<Tone, { label: string; cls: string }> = {
  support: { label: '支持', cls: 'bg-[#FEE8E8] text-[#C00000] border-[#C00000]/40' },
  oppose: { label: '反对', cls: 'bg-[#D9E1F2] text-[#173E81] border-[#173E81]/40' },
  mixed: { label: '复杂', cls: 'bg-[#FFC91A]/25 text-[#8a6d1f] border-[#FFC91A]' },
  neutral: { label: '中性', cls: 'bg-[#F2F2F2] text-[#7F7F7F] border-[#BFBFBF]' },
};

function fmtMW(mw?: number) {
  if (!mw) return '未披露';
  return mw >= 1000 ? `${(mw / 1000).toFixed(1)} GW` : `${mw} MW`;
}

function fmtCompute(k?: number) {
  if (!k) return '—';
  return k >= 1000 ? `${(k / 1000).toFixed(2)}M H100当量` : `${k}k H100当量`;
}

function fmtUSD(usd: number) {
  return usd >= 1e9 ? `$${(usd / 1e9).toFixed(usd % 1e9 === 0 ? 0 : 1)}B` : `$${Math.round(usd / 1e6)}M`;
}

// ===== 融资结构堆叠条：债务 红 / 股权 蓝 / 其他 灰 =====
function FinancingBar({ fb }: { fb: NonNullable<Project['financingBreakdown']> }) {
  const d = fb.debtUSD ?? 0;
  const e = fb.equityUSD ?? 0;
  const o = fb.otherUSD ?? 0;
  const total = d + e + o;
  const seg = (v: number, color: string, label: string) =>
    v > 0 && (
      <span key={label} className="inline-flex items-center gap-1">
        <span className="inline-block h-2 w-2 rounded-sm" style={{ background: color }} />
        {label} {fmtUSD(v)}（{Math.round((v / total) * 100)}%）
      </span>
    );
  return (
    <div className="mt-2 rounded-md border border-[#E0E0E0] bg-[#F5F8FC] p-2">
      <div className="text-[11px] font-medium text-slate-500 tracking-wider mb-1">债务 / 股权拆分</div>
      {total > 0 ? (
        <>
          <div className="flex h-4 w-full overflow-hidden rounded-sm">
            {d > 0 && <div title={`债务 ${fmtUSD(d)}`} style={{ width: `${(d / total) * 100}%`, background: '#C00000' }} />}
            {e > 0 && <div title={`股权 ${fmtUSD(e)}`} style={{ width: `${(e / total) * 100}%`, background: '#0070C0' }} />}
            {o > 0 && <div title={`其他 ${fmtUSD(o)}`} style={{ width: `${(o / total) * 100}%`, background: '#BFBFBF' }} />}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-600">
            {seg(d, '#C00000', '债务')}{seg(e, '#0070C0', '股权')}{seg(o, '#BFBFBF', '其他')}
          </div>
        </>
      ) : (
        <div className="text-[11px] text-slate-400">无公开金额拆分（仅结构描述，不编造比例）</div>
      )}
      <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{fb.note}</p>
      {fb.sources && fb.sources.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
          {fb.sources.map((s, i) => (
            s.url ? (
              <a key={i} href={s.url} target="_blank" rel="noreferrer" className="text-[11px] text-[#0070C0] hover:underline">
                来源：{s.label}{s.date ? `（${s.date}）` : ''} ↗
              </a>
            ) : (
              <span key={i} className="text-[11px] text-slate-400">来源：{s.label}{s.date ? `（${s.date}）` : ''}</span>
            )
          ))}
        </div>
      )}
    </div>
  );
}

// ===== 债 / 股口径单元（全站点统一展示；无公开数字不编造） =====
function finCells(p: Project): { debt: string; equity: string } {
  const fb = p.financingBreakdown;
  if (fb && (fb.debtUSD != null || fb.equityUSD != null)) {
    return {
      debt: fb.debtUSD != null ? fmtUSD(fb.debtUSD) : '未披露',
      equity: fb.equityUSD != null ? fmtUSD(fb.equityUSD) : '未披露',
    };
  }
  if (!fb && p.financingTags.some((t) => t.includes('自有资金'))) {
    return { debt: '—', equity: '100% 表内' };
  }
  return { debt: '未披露', equity: '未披露' };
}

// ===== 数据下载 =====
function downloadFile(name: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const csvEscape = (v: string) => `"${v.replace(/"/g, '""')}"`;

function exportCSV(list: Project[]) {
  const header = ['项目名称', '运营方', '最终归属', '建设阶段', '状态', '城市', '县', '州', '纬度', '经度',
    '已投运MW', '规划MW', '算力_kH100当量', '规模说明', '投资规模说明', '融资方式', '融资细节', '债务融资USD', '股权融资USD', '融资拆分说明', '算力说明', '电力来源', '电网',
    '核实等级', '数据来源', '采集日期'];
  const rows = list.map((p) => [
    p.name, p.operator, p.ultimateOwner, PHASE_LABELS[p.phase], p.statusLabel,
    p.city, p.county, p.state, String(p.lat), String(p.lng),
    p.operationalMW != null ? String(p.operationalMW) : '', p.plannedMW != null ? String(p.plannedMW) : '',
    COMPUTE_H100EQ_K[p.id] != null ? String(COMPUTE_H100EQ_K[p.id]) : '',
    p.capacityNote ?? '', p.investmentNote, p.financingTags.join('；'), p.financingDetail,
    p.financingBreakdown?.debtUSD != null ? String(p.financingBreakdown.debtUSD) : '',
    p.financingBreakdown?.equityUSD != null ? String(p.financingBreakdown.equityUSD) : '',
    p.financingBreakdown?.note ?? '',
    p.chips ?? '', p.power, p.grid,
    VERIFICATION_LABELS[p.verification],
    p.sources.map((s) => `${s.label}${s.url ? ` (${s.url})` : ''}`).join(' | '),
    overview.asOf,
  ].map(csvEscape).join(','));
  downloadFile(`AIDC追踪数据_${overview.asOf}.csv`, '﻿' + [header.map(csvEscape).join(','), ...rows].join('\r\n'), 'text/csv;charset=utf-8');
}

function exportJSON(list: Project[]) {
  downloadFile(
    `AIDC追踪数据_${overview.asOf}.json`,
    JSON.stringify({ asOf: overview.asOf, computeH100eqK: COMPUTE_H100EQ_K, computeSource: EPOCH_DIRECTORY_URL, projects: list, overview }, null, 2),
    'application/json;charset=utf-8',
  );
}

// ===== 详情面板 =====
function DetailPanel({ p, onClose }: { p: Project; onClose: () => void }) {
  const computeK = COMPUTE_H100EQ_K[p.id];
  return (
    <div className="flex h-full flex-col bg-white border-l border-[#D9D9D9]">
      <div className="bg-[#002060] px-4 py-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white leading-tight">{p.name}</h2>
            <p className="text-xs text-[#8FD3F4] mt-1">{p.city} · {p.county} · {p.state}</p>
          </div>
          <button onClick={onClose} className="text-white/70 hover:text-white text-xl leading-none px-1">×</button>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/25 px-2.5 py-0.5 text-xs text-white">
            <span className="h-2 w-2 rounded-full" style={{ background: PHASE_COLORS[p.phase] }} />
            {PHASE_LABELS[p.phase]}
          </span>
          <Badge variant="outline" className="bg-white/10 text-white border-white/25">{VERIFICATION_LABELS[p.verification]}</Badge>
        </div>
      </div>
      <ScrollArea className="flex-1 px-4">
        <div className="space-y-4 py-4 text-sm">
          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-1.5 border-l-4 border-[#0070C0] pl-2">归属与运营</h3>
            <p className="text-slate-700"><span className="text-slate-500">运营方：</span>{p.operator}</p>
            <p className="text-slate-700 mt-1"><span className="text-slate-500">最终归属：</span>{p.ultimateOwner}</p>
          </section>
          <Separator className="bg-[#D9D9D9]" />
          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-1.5 border-l-4 border-[#0070C0] pl-2">规模</h3>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-md bg-[#F5F8FC] border border-[#D9E1F2] p-2.5">
                <div className="text-xs text-slate-500">已投运</div>
                <div className="text-sm font-semibold text-[#0070C0]">{fmtMW(p.operationalMW)}</div>
              </div>
              <div className="rounded-md bg-[#F5F8FC] border border-[#D9E1F2] p-2.5">
                <div className="text-xs text-slate-500">规划总量</div>
                <div className="text-sm font-semibold text-[#173E81]">{fmtMW(p.plannedMW)}</div>
              </div>
              <div className="rounded-md bg-[#F5F8FC] border border-[#D9E1F2] p-2.5">
                <div className="text-xs text-slate-500">算力</div>
                <div className="text-sm font-semibold text-[#C00000]">{fmtCompute(computeK)}</div>
              </div>
            </div>
            {computeK != null && (
              <p className="text-[11px] text-slate-400 mt-1">
                算力口径：<a href={EPOCH_DIRECTORY_URL} target="_blank" rel="noreferrer" className="text-[#0070C0] hover:underline">Epoch AI 目录</a>（H100 等效，2026-08 采集）
              </p>
            )}
            {p.capacityNote && <p className="text-slate-500 text-xs mt-2 leading-relaxed">{p.capacityNote}</p>}
            {(() => {
              const ed = EPOCH_DETAIL[p.id];
              if (!ed) return null;
              const row = (label: string, cur?: string, proj?: string) =>
                (cur || proj) ? (
                  <div className="flex items-baseline justify-between gap-2 text-[11px]">
                    <span className="text-slate-400 shrink-0">{label}</span>
                    <span className="text-slate-700 text-right">
                      {cur ?? '—'}
                      {proj && <span className="text-slate-400">　→ 规划 {proj}</span>}
                    </span>
                  </div>
                ) : null;
              return (
                <div className="mt-2 rounded-md border border-[#E0E0E0] bg-[#F5F8FC] p-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-500 tracking-wider">Epoch AI 站点明细（2026-08-10 采集）</span>
                    <a href={EPOCH_SITE_URL(ed.slug)} target="_blank" rel="noreferrer" className="text-[11px] text-[#0070C0] hover:underline shrink-0">站点页 ↗</a>
                  </div>
                  {row('IT 功率', ed.itMW != null ? `${ed.itMW} MW` : undefined, ed.projMW != null ? `${ed.projMW} MW` : undefined)}
                  {row('算力', computeK != null ? fmtCompute(computeK) : undefined, ed.projH100K != null ? fmtCompute(ed.projH100K) : undefined)}
                  {row('成本估算', ed.costB != null ? `$${ed.costB}B` : undefined, ed.projCostB != null ? `$${ed.projCostB}B` : undefined)}
                  {ed.cooling && row('设施级冷却', ed.cooling)}
                  {ed.chips && row('芯片（Epoch 估算）', ed.chips)}
                  {ed.note && <p className="text-[11px] text-slate-400 leading-relaxed">{ed.note}</p>}
                  <p className="text-[10px] text-slate-400 leading-relaxed">冷却为 Epoch 卫星/设备模型的设施级口径（冷却塔/冷水机组等），非机柜级液冷配置；成本为其模型估算值。</p>
                </div>
              );
            })()}
            {p.chips && <p className="text-slate-700 text-xs mt-2"><span className="text-slate-500">芯片：</span>{p.chips}</p>}
            <p className="text-slate-700 text-xs mt-1.5"><span className="text-slate-500">电力：</span>{p.power}（{p.grid}）</p>
          </section>
          <Separator className="bg-[#D9D9D9]" />
          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-1.5 border-l-4 border-[#0070C0] pl-2">投资规模</h3>
            <p className="text-slate-700 text-xs leading-relaxed">{p.investmentNote}</p>
          </section>
          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-1.5 border-l-4 border-[#0070C0] pl-2">融资方式</h3>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div className="rounded-md border border-[#E0E0E0] bg-[#F5F8FC] px-2 py-1.5">
                <div className="text-[11px] text-slate-400">债务融资</div>
                <div className="text-sm font-semibold text-[#C00000]">{finCells(p).debt}</div>
              </div>
              <div className="rounded-md border border-[#E0E0E0] bg-[#F5F8FC] px-2 py-1.5">
                <div className="text-[11px] text-slate-400">股权融资</div>
                <div className="text-sm font-semibold text-[#0070C0]">{finCells(p).equity}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {p.financingTags.map((t) => (
                <Badge key={t} variant="outline" className="bg-[#D9E1F2] text-[#173E81] border-[#173E81]/30">{t}</Badge>
              ))}
            </div>
            <p className="text-slate-500 text-xs leading-relaxed">{p.financingDetail}</p>
            {p.financingBreakdown && <FinancingBar fb={p.financingBreakdown} />}
            {!p.financingBreakdown && p.financingTags.some((t) => t.includes('自有资金')) && (
              <p className="mt-1.5 text-[11px] text-slate-400">结构：100% 资产负债表内自有资本开支（公司整体 capex 口径，无站点级拆分）</p>
            )}
          </section>
          <Separator className="bg-[#D9D9D9]" />
          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-1.5 border-l-4 border-[#0070C0] pl-2">建设进度时间线</h3>
            <ol className="relative border-l border-[#D9D9D9] ml-1.5 space-y-2.5">
              {p.timeline.map((t, i) => (
                <li key={i} className="ml-3">
                  <span className="absolute -left-[5px] mt-1 h-2.5 w-2.5 rounded-full bg-[#0070C0]" />
                  <span className="text-xs text-[#0070C0] font-medium">{t.date}</span>
                  <p className="text-xs text-slate-600">{t.event}</p>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-1.5 border-l-4 border-[#0070C0] pl-2">当地舆情</h3>
            <div className="space-y-1.5">
              {p.sentiment.map((s, i) => (
                <div key={i} className="flex gap-2 items-start rounded-md bg-[#F5F8FC] border border-[#E0E0E0] p-2">
                  <Badge variant="outline" className={`${TONE_STYLE[s.tone].cls} shrink-0 mt-0.5`}>{TONE_STYLE[s.tone].label}</Badge>
                  <div>
                    <span className="text-[11px] text-slate-400">{s.date}</span>
                    <p className="text-xs text-slate-600 leading-relaxed">{s.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <Separator className="bg-[#D9D9D9]" />
          <section>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-1.5 border-l-4 border-[#0070C0] pl-2">数据来源（{p.sources.length}）</h3>
            <ul className="space-y-1.5">
              {p.sources.map((s, i) => (
                <li key={i} className="text-xs">
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer" className="text-[#0070C0] hover:underline break-all">{s.label}</a>
                  ) : (
                    <span className="text-slate-600">{s.label}</span>
                  )}
                  {s.date && <span className="text-slate-400"> · {s.date}</span>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </ScrollArea>
    </div>
  );
}

// ===== 主应用 =====
type SortKey = 'planned' | 'op' | 'compute' | 'name';

export default function App() {
  const [selected, setSelected] = useState<Project | null>(null);
  const [query, setQuery] = useState('');
  const [stateF, setStateF] = useState('all');
  const [phaseF, setPhaseF] = useState('all');
  const [finF, setFinF] = useState('all');
  const [verifyF, setVerifyF] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('planned');
  const [view, setView] = useState<'map' | 'table'>('map');

  const stateOptions = useMemo(() => [...new Set(projects.map((p) => p.state))].sort(), []);
  const finOptions = useMemo(() => [...new Set(projects.flatMap((p) => p.financingTags))].sort(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (stateF !== 'all' && p.state !== stateF) return false;
      if (phaseF !== 'all' && String(p.phase) !== phaseF) return false;
      if (finF !== 'all' && !p.financingTags.includes(finF)) return false;
      if (verifyF !== 'all' && p.verification !== verifyF) return false;
      if (q && ![p.name, p.operator, p.ultimateOwner, p.city, p.county, p.state].some((s) => s.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [query, stateF, phaseF, finF, verifyF]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    const val = (p: Project): number | string =>
      sortKey === 'planned' ? p.plannedMW ?? -1
      : sortKey === 'op' ? p.operationalMW ?? -1
      : sortKey === 'compute' ? COMPUTE_H100EQ_K[p.id] ?? -1
      : p.name;
    arr.sort((a, b) => {
      const va = val(a); const vb = val(b);
      if (typeof va === 'string' || typeof vb === 'string') return String(va).localeCompare(String(vb));
      return vb - va;
    });
    return arr;
  }, [filtered, sortKey]);

  const stats = useMemo(() => {
    const opMW = filtered.reduce((s, p) => s + (p.operationalMW ?? 0), 0);
    const planMW = filtered.reduce((s, p) => s + (p.plannedMW ?? 0), 0);
    const computeK = filtered.reduce((s, p) => s + (COMPUTE_H100EQ_K[p.id] ?? 0), 0);
    const committed = overview.corporateCommitments.reduce((s, c) => s + c.amount, 0);
    return { count: filtered.length, opMW, planMW, computeK, committed };
  }, [filtered]);

  // 项目级已披露承诺投资（仅统计有可靠官宣数字的条目；与公司级承诺存在交叉，两者不可相加）
  const projectCommittedUSD = useMemo(
    () => projects.reduce((s, p) => s + (p.committedUSD ?? 0), 0),
    [],
  );
  const fmtB = (usd: number) => `$${Math.round(usd / 1e9)}B`;

  // 全库融资结构汇总（仅统计有金额拆分的条目）
  const finStats = useMemo(() => {
    let debt = 0, equity = 0, withNum = 0, noteOnly = 0;
    for (const p of projects) {
      const fb = p.financingBreakdown;
      if (!fb) continue;
      const d = fb.debtUSD ?? 0, e = fb.equityUSD ?? 0, o = fb.otherUSD ?? 0;
      if (d + e + o > 0) { debt += d; equity += e; withNum++; } else noteOnly++;
    }
    return { debt, equity, withNum, noteOnly };
  }, []);

  const hasFilter = query !== '' || stateF !== 'all' || phaseF !== 'all' || finF !== 'all' || verifyF !== 'all';
  const resetFilters = () => { setQuery(''); setStateF('all'); setPhaseF('all'); setFinF('all'); setVerifyF('all'); };

  const selCls = 'h-8 rounded-md border border-[#D9D9D9] bg-white px-2 text-xs text-slate-700 focus:outline-none focus:border-[#0070C0]';

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FC] text-slate-800">
      {/* Header */}
      <header className="bg-[#002060] px-5 py-3 shadow">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              美国 AIDC 建设追踪
              <span className="ml-2 inline-block h-2 w-10 rounded-sm bg-[#FFC91A] align-middle" />
            </h1>
            <p className="text-xs text-[#8FD3F4] mt-1">
              数据截至 {overview.asOf} · 全部字段附来源可溯源 · 图例：
              {([4, 3, 2, 1, 0] as const).map((ph) => (
                <span key={ph} className="inline-flex items-center gap-1 ml-2">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ background: PHASE_COLORS[ph] }} />
                  {PHASE_LABELS[ph]}
                </span>
              ))}
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => exportCSV(sorted)} className="bg-[#0070C0] hover:bg-[#173E81] text-white border-0">
              下载 CSV{hasFilter ? '（筛选结果）' : ''}
            </Button>
            <Button size="sm" onClick={() => exportJSON(sorted)} className="bg-[#C00000] hover:bg-[#8f0000] text-white border-0">
              下载 JSON
            </Button>
          </div>
        </div>
      </header>

      {/* 整体融资规模横幅 */}
      <div className="bg-gradient-to-r from-[#002060] via-[#173E81] to-[#0070C0] px-5 py-3 border-b-4 border-[#FFC91A]">
        <div className="flex flex-wrap items-center gap-x-10 gap-y-2">
          <div>
            <div className="text-[11px] text-[#8FD3F4] tracking-wider">整体融资规模 · 公司层面承诺合计</div>
            <div className="text-3xl font-bold text-white leading-tight">
              ${stats.committed}B<span className="text-lg text-[#FFC91A]">+</span>
            </div>
            <div className="text-[11px] text-[#8FD3F4]">六大主体官宣口径（Stargate $500B / Amazon $100B / Microsoft $80B / Google $75B / Meta $65B / Oracle $40B），含多年期计划</div>
          </div>
          <div className="h-10 w-px bg-white/25 hidden md:block" />
          <div>
            <div className="text-[11px] text-[#8FD3F4] tracking-wider">其中 · 项目级已披露承诺</div>
            <div className="text-2xl font-bold text-[#FFC91A] leading-tight">{fmtB(projectCommittedUSD)}</div>
            <div className="text-[11px] text-[#8FD3F4]">仅统计有可靠官宣金额的单体项目（Anthropic $50B、Stargate 已承诺 $400B+ 等）</div>
          </div>
          <div className="h-10 w-px bg-white/25 hidden md:block" />
          <div>
            <div className="text-[11px] text-[#8FD3F4] tracking-wider">融资结构拆分 · 已披露条目</div>
            <div className="flex h-3.5 w-56 overflow-hidden rounded-sm mt-1.5 md:w-64">
              <div title={`债务 ${fmtB(finStats.debt)}`} style={{ width: `${(finStats.debt / (finStats.debt + finStats.equity)) * 100}%`, background: '#FF6B6B' }} />
              <div title={`股权 ${fmtB(finStats.equity)}`} style={{ width: `${(finStats.equity / (finStats.debt + finStats.equity)) * 100}%`, background: '#8FD3F4' }} />
            </div>
            <div className="text-[11px] text-white/85 mt-1">
              <span className="text-[#FF6B6B]">■</span> 债务 {fmtB(finStats.debt)}
              <span className="text-[#8FD3F4] ml-2">■</span> 股权 {fmtB(finStats.equity)}
              <span className="text-white/60 ml-2">覆盖 {finStats.withNum} 条（另 {finStats.noteOnly} 条仅结构描述）</span>
            </div>
          </div>
          <div className="h-10 w-px bg-white/25 hidden md:block" />
          <div className="text-[11px] text-white/70 max-w-md leading-relaxed">
            口径提示：两个数字存在交叉（公司承诺包含其名下项目），不可相加；未披露金额的项目不计入，实际总规模高于此数。
          </div>
        </div>
      </div>

      {/* Stats（随筛选联动） */}
      <div className="grid grid-cols-2 gap-3 px-5 py-3 md:grid-cols-4">
        <Card className="bg-white border-[#D9D9D9] border-t-4 border-t-[#0070C0]">
          <CardContent className="p-3">
            <div className="text-xs text-slate-500">追踪项目{hasFilter && '（已筛选）'}</div>
            <div className="text-2xl font-bold text-[#002060]">{stats.count}</div>
            <div className="text-[11px] text-slate-400">全库 {projects.length} 个</div>
          </CardContent>
        </Card>
        <Card className="bg-white border-[#D9D9D9] border-t-4 border-t-[#1BA0E3]">
          <CardContent className="p-3">
            <div className="text-xs text-slate-500">已投运容量</div>
            <div className="text-2xl font-bold text-[#0070C0]">{(stats.opMW / 1000).toFixed(1)} GW</div>
            <div className="text-[11px] text-slate-400">当前筛选范围合计</div>
          </CardContent>
        </Card>
        <Card className="bg-white border-[#D9D9D9] border-t-4 border-t-[#FFC91A]">
          <CardContent className="p-3">
            <div className="text-xs text-slate-500">规划总容量</div>
            <div className="text-2xl font-bold text-[#8a6d1f]">{(stats.planMW / 1000).toFixed(1)} GW+</div>
            <div className="text-[11px] text-slate-400">当前筛选范围合计</div>
          </CardContent>
        </Card>
        <Card className="bg-white border-[#D9D9D9] border-t-4 border-t-[#C00000]">
          <CardContent className="p-3">
            <div className="text-xs text-slate-500">算力合计</div>
            <div className="text-2xl font-bold text-[#C00000]">{fmtCompute(stats.computeK)}</div>
            <div className="text-[11px] text-slate-400">Epoch AI 口径 · 仅覆盖 {Object.keys(COMPUTE_H100EQ_K).length} 站</div>
          </CardContent>
        </Card>
      </div>

      {/* 查询工具栏 */}
      <div className="flex flex-wrap items-center gap-2 px-5 pb-3">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索名称 / 归属方 / 地点…"
          className="h-8 w-56 border-[#D9D9D9] bg-white text-xs focus-visible:ring-[#0070C0]"
        />
        <select value={stateF} onChange={(e) => setStateF(e.target.value)} className={selCls}>
          <option value="all">全部州</option>
          {stateOptions.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={phaseF} onChange={(e) => setPhaseF(e.target.value)} className={selCls}>
          <option value="all">全部阶段</option>
          {([4, 3, 2, 1, 0] as const).map((ph) => <option key={ph} value={ph}>{PHASE_LABELS[ph]}</option>)}
        </select>
        <select value={finF} onChange={(e) => setFinF(e.target.value)} className={selCls}>
          <option value="all">全部融资方式</option>
          {finOptions.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <select value={verifyF} onChange={(e) => setVerifyF(e.target.value)} className={selCls}>
          <option value="all">全部核实等级</option>
          <option value="verified">已核实（多源）</option>
          <option value="single-source">单一信源</option>
          <option value="estimated">推算值</option>
        </select>
        <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} className={selCls}>
          <option value="planned">按规划容量排序</option>
          <option value="op">按已投运容量排序</option>
          <option value="compute">按算力排序</option>
          <option value="name">按名称排序</option>
        </select>
        {hasFilter && (
          <Button size="sm" variant="outline" onClick={resetFilters} className="h-8 border-[#C00000]/40 text-[#C00000] hover:bg-[#FEE8E8]">
            清除筛选
          </Button>
        )}
        <div className="ml-auto flex rounded-md border border-[#D9D9D9] overflow-hidden">
          <button
            onClick={() => setView('map')}
            className={`px-3 py-1.5 text-xs ${view === 'map' ? 'bg-[#0070C0] text-white' : 'bg-white text-slate-600'}`}
          >地图视图</button>
          <button
            onClick={() => setView('table')}
            className={`px-3 py-1.5 text-xs ${view === 'table' ? 'bg-[#0070C0] text-white' : 'bg-white text-slate-600'}`}
          >表格视图</button>
        </div>
      </div>

      {/* Main */}
      {view === 'map' ? (
        <div className="flex h-[62vh] min-h-[520px] gap-3 px-5 pb-3">
          <div className="hidden w-64 shrink-0 md:block">
            <Card className="h-full bg-white border-[#D9D9D9]">
              <CardHeader className="p-3 pb-1">
                <CardTitle className="text-sm text-[#002060]">项目清单（{sorted.length}）</CardTitle>
              </CardHeader>
              <ScrollArea className="h-[calc(100%-3rem)] px-2 pb-2">
                {sorted.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelected(p)}
                    className={`w-full rounded-md px-2.5 py-2 text-left transition-colors ${
                      selected?.id === p.id ? 'bg-[#D9E1F2] ring-1 ring-[#0070C0]/50' : 'hover:bg-[#F2F2F2]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: PHASE_COLORS[p.phase] }} />
                      <span className="truncate text-xs font-medium text-slate-700">{p.name}</span>
                    </div>
                    <div className="mt-0.5 pl-4 text-[11px] text-slate-400">
                      {p.state} · 规划 {fmtMW(p.plannedMW)}
                      {COMPUTE_H100EQ_K[p.id] != null && ` · ${fmtCompute(COMPUTE_H100EQ_K[p.id])}`}
                    </div>
                  </button>
                ))}
                {sorted.length === 0 && <p className="p-3 text-xs text-slate-400">无匹配项目</p>}
              </ScrollArea>
            </Card>
          </div>

          <div className="relative min-w-0 flex-1 overflow-hidden rounded-lg border border-[#D9D9D9] bg-white">
            <TrackerMap selectedId={selected?.id ?? null} onSelect={setSelected} visibleIds={sorted.map((p) => p.id)} />
          </div>

          {selected && (
            <div className="w-full max-w-sm shrink-0 overflow-hidden rounded-lg border border-[#D9D9D9] md:w-96">
              <DetailPanel p={selected} onClose={() => setSelected(null)} />
            </div>
          )}
        </div>
      ) : (
        /* ===== 表格视图 ===== */
        <div className="flex h-[62vh] min-h-[420px] gap-3 px-5 pb-3">
          <div className="min-w-0 flex-1 overflow-auto rounded-lg border border-[#D9D9D9] bg-white">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-[#002060] text-white">
                <tr>
                  {[
                    ['name', '项目名称'], ['', '最终归属'], ['', '州'], ['', '阶段'],
                    ['op', '已投运'], ['planned', '规划'], ['compute', '算力'], ['', '融资方式'], ['', '债务融资'], ['', '股权融资'], ['', '核实'],
                  ].map(([key, label]) => (
                    <th
                      key={label}
                      onClick={key ? () => setSortKey(key as SortKey) : undefined}
                      className={`whitespace-nowrap px-3 py-2 text-left font-medium ${key ? 'cursor-pointer hover:bg-[#173E81]' : ''}`}
                    >
                      {label}{sortKey === key && ' ↓'}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((p, i) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelected(p)}
                    className={`cursor-pointer border-t border-[#F2F2F2] hover:bg-[#D9E1F2]/50 ${i % 2 ? 'bg-[#F5F8FC]' : 'bg-white'} ${selected?.id === p.id ? 'bg-[#D9E1F2]' : ''}`}
                  >
                    <td className="px-3 py-2 font-medium text-[#0070C0]">{p.name}</td>
                    <td className="max-w-44 truncate px-3 py-2 text-slate-600">{p.ultimateOwner}</td>
                    <td className="px-3 py-2 text-slate-600">{p.state}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ background: PHASE_COLORS[p.phase] }} />
                        {PHASE_LABELS[p.phase]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-[#0070C0] font-medium">{fmtMW(p.operationalMW)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-[#173E81] font-medium">{fmtMW(p.plannedMW)}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-[#C00000]">{fmtCompute(COMPUTE_H100EQ_K[p.id])}</td>
                    <td className="max-w-40 truncate px-3 py-2 text-slate-500">{p.financingTags.join('、')}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-[#C00000] font-medium">{finCells(p).debt}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-[#0070C0] font-medium">{finCells(p).equity}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-500">{VERIFICATION_LABELS[p.verification]}</td>
                  </tr>
                ))}
                {sorted.length === 0 && (
                  <tr><td colSpan={11} className="px-3 py-6 text-center text-slate-400">无匹配项目</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {selected && (
            <div className="w-full max-w-sm shrink-0 overflow-hidden rounded-lg border border-[#D9D9D9] md:w-96">
              <DetailPanel p={selected} onClose={() => setSelected(null)} />
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-[#D9D9D9] bg-white px-5 py-3">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-2 border-l-4 border-[#0070C0] pl-2">公司层面投资承诺（$B，官宣口径）</h3>
            <div className="space-y-1">
              {overview.corporateCommitments.map((c) => (
                <div key={c.company} className="flex items-center gap-2 text-[11px]">
                  <span className="w-56 truncate text-slate-500">{c.company}</span>
                  <div className="h-2 rounded-full bg-[#0070C0]" style={{ width: `${(c.amount / 500) * 100}%`, minWidth: 4 }} />
                  <span className="text-[#C00000] font-medium">${c.amount}B</span>
                  <span className="text-slate-400 hidden lg:inline">{c.note}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#0070C0] mb-2 border-l-4 border-[#0070C0] pl-2">行业背景与风险提示</h3>
            <ul className="space-y-1">
              {overview.industryContext.map((t, i) => (
                <li key={i} className="text-[11px] text-slate-500 leading-relaxed">· {t}</li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
