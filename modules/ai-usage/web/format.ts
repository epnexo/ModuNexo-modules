/** Shown wherever a counter is unknown. An unknown value is never rendered as zero. */
export const NOT_AVAILABLE = "n/a";

const UNITS = ["K", "M", "B", "T"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function trimZeros(text: string): string {
  return text.includes(".") ? text.replace(/\.?0+$/, "") : text;
}

/** Compact token counts with three significant digits: 1.07B, 392M, 76.1M, 12.3K. */
export function formatCompact(value: number | null): string {
  if (value === null) return NOT_AVAILABLE;
  if (Math.abs(value) < 1000) return String(Math.round(value));

  let scaled = value / 1000;
  let unit = 0;
  while (Math.abs(scaled) >= 1000 && unit < UNITS.length - 1) {
    scaled /= 1000;
    unit += 1;
  }
  const digits = (n: number) => (Math.abs(n) >= 100 ? 0 : Math.abs(n) >= 10 ? 1 : 2);
  let text = scaled.toFixed(digits(scaled));
  // 999.96K rounds to "1000" at three digits: move to the next unit instead of printing 1000K.
  if (Math.abs(Number(text)) >= 1000 && unit < UNITS.length - 1) {
    scaled /= 1000;
    unit += 1;
    text = scaled.toFixed(digits(scaled));
  }
  return `${trimZeros(text)}${UNITS[unit]}`;
}

const GROUPED = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** Full integer with thousands separators. The locale is fixed so server and browser agree. */
export function formatCount(value: number | null): string {
  return value === null ? NOT_AVAILABLE : GROUPED.format(value);
}

/** A share between 0 and 1. */
export function formatPercent(share: number | null): string {
  if (share === null) return NOT_AVAILABLE;
  if (share === 0) return "0%";
  const percent = share * 100;
  if (percent < 0.1) return "<0.1%";
  return percent < 10 ? `${percent.toFixed(1)}%` : `${Math.round(percent)}%`;
}

/** "2026-10-07" to "7 Oct 2026". Pure string handling, so the server time zone cannot shift the day. */
export function formatUtcDay(day: string): string {
  const [year, month, date] = day.split("-");
  const name = MONTHS[Number(month) - 1];
  return name === undefined ? day : `${Number(date)} ${name} ${year}`;
}

/** "2026-10-07 23:59", always in UTC. */
export function formatUtcMinute(date: Date): string {
  return date.toISOString().slice(0, 16).replace("T", " ");
}

/** "2026-10-07" to "7 Oct", for crowded axis labels. */
export function formatUtcDayShort(day: string): string {
  const [, month, date] = day.split("-");
  const name = MONTHS[Number(month) - 1];
  return name === undefined ? day : `${Number(date)} ${name}`;
}

/** How long ago a moment was, in the largest whole unit: "just now", "5 min ago", "3 h ago", "2 days ago". */
export function formatAgo(moment: Date, now: Date): string {
  const seconds = Math.max(0, Math.floor((now.getTime() - moment.getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

/** Whether a CLI is sending now: Live within five minutes of its last upload, a warning after two days without one. */
export function uploadStatus(received: Date | undefined, now: Date): { tone: "on" | "warn" | "idle"; label: string } {
  if (received === undefined) return { tone: "idle", label: "No recent upload" };
  const age = now.getTime() - received.getTime();
  if (age < 5 * 60_000) return { tone: "on", label: "Live" };
  if (age > 2 * 86_400_000) return { tone: "warn", label: "No recent upload" };
  return { tone: "idle", label: "Idle" };
}
