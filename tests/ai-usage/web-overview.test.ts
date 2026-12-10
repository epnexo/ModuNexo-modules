import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { OverviewKpis } from "../../modules/ai-usage/web/overview-kpis.tsx";
import type { CostView } from "../../modules/ai-usage/web/components.tsx";
import type { Summary } from "../../modules/ai-usage/web/queries.ts";

const summary: Summary = { totalTokens: 4_800_000, inputTokens: 2_000_000, cacheReadTokens: 6_000_000, cacheWriteTokens: 0, outputTokens: 1_300_000, sessions: 5, activeDays: 3 };
const priced: CostView = { hasPrices: true, estimate: { cost: 61.4, pricedTokens: 4_800_000, unpricedTokens: 0, byTool: new Map(), unpricedByTool: new Map() } };
const unpriced: CostView = { hasPrices: false, estimate: { cost: 0, pricedTokens: 0, unpricedTokens: 0, byTool: new Map(), unpricedByTool: new Map() } };
const render = (cost: CostView, hit = summary) => renderToStaticMarkup(createElement(OverviewKpis, { summary: hit, requests: 19_840, cost }));

describe("OverviewKpis", () => {
  it("shows requests, tokens, cost and cache hit as four figures in the core's KPI grid", () => {
    const html = render(priced);
    assert.match(html, /class="kpi-grid"/);
    assert.equal((html.match(/class="kpi[ "]/g) ?? []).length, 4);
    assert.match(html, />19,840</);
    assert.match(html, />4\.8M</);
    assert.match(html, /\$61\.40/);
    assert.match(html, /5 sessions/);
    assert.match(html, /1\.3M output/);
  });

  it("draws the cache hit as a ring from its percentage", () => {
    const html = render(priced);
    assert.match(html, /--kpi-ring:\s*75%/);
    assert.match(html, />75%</);
  });

  it("says the cost is not set instead of showing zero, and leaves the ring out when nothing was cached", () => {
    const html = render(unpriced, { ...summary, cacheReadTokens: null });
    assert.match(html, /Not set/);
    assert.doesNotMatch(html, /kpi-ring/);
    assert.doesNotMatch(html, /\$0\.00/);
  });
});
