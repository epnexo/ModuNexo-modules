import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { createCollectors } from "../../modules/ai-usage/src/collectors/index.ts";
import { createGentleAiCollector } from "../../modules/ai-usage/src/collectors/gentle-ai.ts";
import { createPiCollector } from "../../modules/ai-usage/src/collectors/pi.ts";

// Gentle Shell writes pi-format session logs under its own agent directory, so the pi fixtures stand in for them.
const root = fileURLToPath(new URL("./fixtures/pi/sessions", import.meta.url));
const main = join(root, "--work-demo-pi--", "2026-10-02T09-00-00-000Z_pi-0001.jsonl");
const fromStart = { offset: 0, state: null };

describe("Gentle AI collector", () => {
  it("identifies itself as its own tool, not as Pi", () => {
    const collector = createGentleAiCollector({ root });
    assert.equal(collector.toolId, "gentle-ai");
    assert.equal(collector.toolName, "Gentle AI");
  });

  it("reads the same session format as Pi, from its own directory", async () => {
    const file = { path: main, size: statSync(main).size, mtimeMs: 0 };
    const gentle = await createGentleAiCollector({ root }).parse(file, fromStart);
    const pi = await createPiCollector({ root }).parse(file, fromStart);
    assert.deepEqual(gentle.usage, pi.usage);
    assert.ok(gentle.usage.length > 0);
  });

  it("is registered after the other tools, under ~/.gentle-shell/agent/sessions by default", () => {
    const collectors = createCollectors({}, "/tmp/example-user");
    assert.deepEqual(collectors.map((c) => c.toolId), ["claude-code", "codex", "pi", "opencode", "gentle-ai"]);
    const custom = createCollectors({ gentleAiDir: "/data/gentle" }, "/tmp/example-user");
    assert.equal(custom.length, 5);
  });
});
