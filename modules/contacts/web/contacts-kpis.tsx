import type { ReactNode } from "react";
import type { ContactsSummary } from "../lib/summary.ts";

const COUNT = new Intl.NumberFormat("en-US");

/** Small line icons, drawn inline so the module needs no icon package. */
const ICONS = {
  people: <path d="M16 20v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6" />,
  leads: <path d="M3 5h18l-7 8v6l-4-2v-4z" />,
  value: <path d="M12 3v18M16 7c-1-1.5-7-2-7 1.5S16 12 16 16s-6 3-7 1.5" />,
  stale: <path d="M12 7v5l3 2M21 12a9 9 0 1 1-9-9" />,
} satisfies Record<string, ReactNode>;

function Kpi({ icon, label, value, sub, tone }: { icon: keyof typeof ICONS; label: string; value: string; sub: string; tone?: "success" | "warning" }) {
  return (
    <div className={`kpi${tone === undefined ? "" : ` kpi-${tone}`}`}>
      <span className="kpi-tile">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {ICONS[icon]}
        </svg>
      </span>
      <div className="min-w-0">
        <p className="stat-label">{label}</p>
        <p className="kpi-value">{value}</p>
        <p className="stat-sub">{sub}</p>
      </div>
    </div>
  );
}

/** Contacts, open leads, what they are worth, and how many have not moved for a week. */
export default function ContactsKpis({ summary }: { summary: ContactsSummary }) {
  return (
    <div className="kpi-grid" aria-label="Contacts summary">
      <Kpi icon="people" label="Contacts" value={COUNT.format(summary.contacts)} sub="in the address book" />
      <Kpi icon="leads" label="Open leads" value={COUNT.format(summary.openLeads)} sub="in the pipeline" tone="success" />
      <Kpi icon="value" label="Open value" value={COUNT.format(summary.openValue)} sub="of open leads" />
      <Kpi icon="stale" label="Not moved in 7 days" value={COUNT.format(summary.staleLeads)} sub={summary.staleLeads === 0 ? "nothing is stuck" : "worth a follow-up"} tone={summary.staleLeads > 0 ? "warning" : "success"} />
    </div>
  );
}
