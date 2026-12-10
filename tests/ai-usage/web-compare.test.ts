import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { ToolCompare, type CompareRow } from "../../modules/ai-usage/web/tool-compare.tsx";
import type { CostView } from "../../modules/ai-usage/web/components.tsx";
import { toolStyles } from "../../modules/ai-usage/web/components.tsx";

const counters = { totalTokens: 0, inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0 };
const row = (slug: string, name: string, totalTokens: number, outputTokens: number, requests: number, sessions: number): CompareRow => ({
  tool: { slug, name },
  tokens: { tool: slug, name, ...counters, totalTokens, inputTokens: totalTokens - outputTokens, outputTokens, requests, sessions, activeDays: 3 },
});
const rows = [row("claude-code", "Claude Code", 2_400_000, 700_000, 10_000, 40), row("opencode", "OpenCode", 400_000, 140_000, 3_000, 20)];
const styles = toolStyles(rows.map((r) => r.tool));
const prices = (hasPrices: boolean): CostView => ({
  hasPrices,
  estimate: { cost: 30, pricedTokens: 2_800_000, unpricedTokens: 0, byTool: new Map([["claude-code", 24], ["opencode", 6]]), unpricedByTool: new Map() },
});
const render = (cost: CostView) => renderToStaticMarkup(createElement(ToolCompare, { rows, styles, cost }));

describe("ToolCompare", () => {
  it("shows tokens per request for every CLI and marks the one that uses the fewest", () => {
    const html = render(prices(true));
    assert.match(html, /<th scope="col">Tokens per request<\/th>/);
    assert.match(html, />240<\/td>/);
    assert.match(html, />133<\/td>/);
    assert.match(html, /OpenCode[^<]*<span class="badge badge-success">Fewest tokens per request<\/span>/);
  });

  it("shows the estimated cost per CLI when prices are set, and per request", () => {
    const html = render(prices(true));
    assert.match(html, /<th scope="col">Estimated cost<\/th>/);
    assert.match(html, /\$24\.00/);
    assert.match(html, /\$6\.00/);
  });

  it("leaves the cost column out when no prices are set instead of showing zero", () => {
    const html = render(prices(false));
    assert.doesNotMatch(html, /Estimated cost/);
    assert.doesNotMatch(html, /\$0\.00/);
  });
});
