import type { CSSProperties, ReactNode } from "react";

/** Small line icons, drawn inline so the module needs no icon package. */
const ICONS = {
  hosts: <path d="M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01" />,
  alerts: <path d="M12 3l10 18H2zM12 10v5M12 18h.01" />,
  disk: <path d="M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7" />,
  heat: <path d="M10 14.8V5a2 2 0 1 1 4 0v9.8a4 4 0 1 1-4 0z" />,
} satisfies Record<string, ReactNode>;

export type KpiTone = "success" | "warning" | "danger" | undefined;

/** One figure of the fleet summary, in the platform's KPI markup. A ring shows a share of a whole. */
export function FleetKpi({ icon, label, value, sub, tone, ring }: { icon: keyof typeof ICONS; label: string; value: string; sub: string; tone?: KpiTone; ring?: number | null }) {
  return (
    <div className={`kpi${tone === undefined ? "" : ` kpi-${tone}`}`}>
      <span className="kpi-tile">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {ICONS[icon]}
        </svg>
      </span>
      <div className="obs-kpi-text">
        <p className="stat-label">{label}</p>
        <p className="kpi-value">{value}</p>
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
