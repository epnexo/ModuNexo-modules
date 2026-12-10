import type { Collector } from "../collector.ts";
import { createPiCollector } from "./pi.ts";

export interface GentleAiOptions {
  /** Directory with the session logs, normally `~/.gentle-shell/agent/sessions`. */
  root: string;
}

/**
 * Gentle AI (Gentle Shell) session logs. Gentle Shell is built on Pi and writes the same session format under its
 * own agent directory, so the Pi reader does the work; only the tool's identity differs, which keeps its usage apart
 * from Pi's and never counts a session twice.
 */
export function createGentleAiCollector(options: GentleAiOptions): Collector {
  return createPiCollector({ root: options.root, toolId: "gentle-ai", toolName: "Gentle AI" });
}
