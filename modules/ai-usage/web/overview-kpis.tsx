import type { CSSProperties, ReactNode } from "react";
import { NOT_AVAILABLE, formatCompact, formatCount, formatPercent } from "./format.ts";
import { cacheHitRate } from "./metrics.ts";
import { costCard, type CostView } from "./components.tsx";
import type { Summary } from "./queries.ts";

/** Small line icons, drawn inline so the module needs no icon package. */
const ICONS = {
  requests: <path d="M4 5h16v11H9l-5 4z" />,
  tokens: <path d="M4 6h16M4 12h10M4 18h16" />,
  cost: <path d="M12 3v18M16 7c-1-1.5-7-2-7 1.5S16 12 16 16s-6 3-7 1.5" />,
  cache: <path d="M12 3a9 9 0 1 0 9 9M12 7v5l3 2" />,
} satisfies Record<string, ReactNode>;

function Kpi({ icon, label, value, sub, tone, ring, title }: { icon: keyof typeof ICONS; label: string; value: string; sub: string; tone?: "success" | "warning"; ring?: number | null; title?: string }) {
  return (
    <div className={`kpi${tone === undefined ? "" : ` kpi-${tone}`}`}>
      <span className="kpi-tile">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {ICONS[icon]}
        </svg>
      </span>
      <div className="au-kpi-text">
        <p className="stat-label">{label}</p>
        <p className="kpi-value" title={title}>
          {value}
        </p>
        <p className="stat-sub">{sub}</p>
      </div>
      {ring === undefined || ring === null ? null : (
        <span className="kpi-ring" role="img" aria-label={`${ring}%`} style={{ "--kpi-ring": `${ring}%` } as CSSProperties}>
          {ring}%
        </span>
      )}
    </div>
  );
}

/** The four figures that open the overview: requests, tokens, estimated cost and how much input came from the cache. */
export function OverviewKpis({ summary, requests, cost }: { summary: Summary; requests: number; cost: CostView }) {
  const hit = cacheHitRate(summary);
  const spend = costCard(cost);
  return (
    <div className="kpi-grid" aria-label="Headline numbers">
      <Kpi icon="requests" label="Requests" value={formatCount(requests)} sub={`${formatCount(summary.sessions)} sessions`} />
      <Kpi icon="tokens" label="Tokens" value={formatCompact(summary.totalTokens)} sub={summary.outputTokens === null ? NOT_AVAILABLE : `${formatCompact(summary.outputTokens)} output`} tone="success" title={`${formatCount(summary.totalTokens)} tokens`} />
      <Kpi icon="cost" label={spend.label} value={spend.value} sub={spend.sub} tone="warning" title={spend.title} />
      <Kpi icon="cache" label="Cache hit" value={hit === null ? NOT_AVAILABLE : formatPercent(hit)} sub="of input served from cache" ring={hit === null ? null : Math.round(hit * 100)} title="Cache reads over fresh input, cache reads and cache writes" />
    </div>
  );
}
