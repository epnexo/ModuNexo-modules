import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { PAGE_PATH, PERIOD_LABELS } from "./filters.ts";
import { estimateCost } from "./metrics.ts";
import { loadOverview, type OverviewData } from "./data.ts";
import { ByToolTable, CumulativeTokens, DailyCharts, EmptyState, Notice, RecentSessions, UsageHours, toolStyles, type CostView } from "./components.tsx";
import { OverviewKpis } from "./overview-kpis.tsx";
import { ToolCompare } from "./tool-compare.tsx";
import { formatAgo, uploadStatus } from "./format.ts";
import { LastUploads, PeriodBar, Projects, ToolCards, TopSkills, TopTools, Unavailable } from "./panels.tsx";
import { mergeSkills, toolPageHref } from "./tools.ts";
import "./ai-usage.css";

export const metadata: Metadata = { title: "AI usage" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function Header({ children }: { children?: ReactNode }) {
  return (
    <header className="page-header page-bar">
      <div className="page-bar-text">
        <h1>AI usage</h1>
        <p>Requests, tokens and spend across the CLIs on your machines. Days are UTC. Open a tool for everything about it.</p>
      </div>
      {children === undefined ? null : <div className="page-header-tools">{children}</div>}
    </header>
  );
}

/** Whether anything is arriving now: Live when the newest upload is under five minutes old, otherwise how long ago it was. */
function LivePill({ received, now }: { received: Date[]; now: Date }) {
  if (received.length === 0) return null;
  const newest = new Date(Math.max(...received.map((moment) => moment.getTime())));
  const status = uploadStatus(newest, now);
  return (
    <span className="au-live" role="status">
      <span className={`status-dot${status.tone === "on" ? " status-dot-on" : status.tone === "warn" ? " status-dot-warn" : ""}`} aria-hidden="true" />
      {status.tone === "on" ? "Live" : "Idle"} · updated {formatAgo(newest, now)}
    </span>
  );
}

export default async function AiUsagePage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;

  let data: OverviewData;
  try {
    data = await loadOverview(raw, new Date());
  } catch (error) {
    // Log only the error code: driver messages can include the host and database name.
    console.error("ai-usage: could not load the overview:", (error as { code?: string }).code ?? (error as Error).name);
    return (
      <div className="au">
        <Header />
        <Unavailable />
      </div>
    );
  }
  if (data.redirectTool !== null) redirect(toolPageHref(data.redirectTool, data.filters.period));

  const { tools, filters, problems, since, today, summary, daily, byTool, activity, skills, toolUse, projects, sessions, modelTokens, hours, prices } = data;
  const cost: CostView = { estimate: estimateCost(modelTokens, prices), hasPrices: prices.entries.length > 0 };
  const styles = toolStyles(tools);
  const from = since ?? daily[0]?.day ?? today;
  const hasUsage = summary.sessions > 0 || summary.totalTokens > 0;
  const withData = tools.filter((tool) => daily.some((row) => row.tool === tool.slug));
  const cards = tools.map((tool) => ({ tool, tokens: byTool.find((row) => row.tool === tool.slug), activity: activity.find((row) => row.tool === tool.slug), received: data.received.find((row) => row.tool === tool.slug)?.receivedAt }));

  return (
    <div className="au">
      <Header>
        <PeriodBar filters={filters} path={PAGE_PATH} />
        <LivePill received={data.received.map((row) => row.receivedAt)} now={data.now} />
      </Header>
      <div className="page-body">
        {problems.map((problem) => (
          <Notice key={problem} title="Filter ignored">
            {problem}
          </Notice>
        ))}

        {!hasUsage ? (
          <>
            <EmptyState periodLabel={PERIOD_LABELS[filters.period]} toolName={null} sendCommand={data.sendCommand} />
            <ToolCards cards={cards} period={filters.period} styles={styles} now={data.now} />
          </>
        ) : (
          <>
            <OverviewKpis summary={summary} requests={byTool.reduce((sum, row) => sum + row.requests, 0)} cost={cost} />
            <ToolCards cards={cards} period={filters.period} styles={styles} now={data.now} />
            <ToolCompare rows={cards} styles={styles} cost={cost} />
            <div className="au-split">
              <DailyCharts daily={daily} tools={withData.length > 0 ? withData : tools} styles={styles} from={from} to={today} grain={data.grain} filters={filters} path={PAGE_PATH} />
              <LastUploads cards={cards} now={data.now} />
            </div>
            <div className="au-pair">
              <TopSkills skills={mergeSkills(skills, 10)} />
              <TopTools rows={toolUse} styles={styles} showCli />
            </div>
            <CumulativeTokens daily={daily} from={from} to={today} />
            <UsageHours rows={hours} />
            <div className="au-pair">
              <ByToolTable rows={byTool} styles={styles} cost={cost} />
              <Projects rows={projects} styles={styles} showCli />
            </div>
            <RecentSessions rows={sessions} styles={styles} />
          </>
        )}
      </div>
    </div>
  );
}
