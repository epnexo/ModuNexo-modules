import { NOT_AVAILABLE, formatCompact, formatPercent } from "./format.ts";
import { styleOf, type ToolStyle } from "./components.tsx";
import { profileOf } from "./tools.ts";
import type { ToolInfo, ToolRow } from "./queries.ts";

export interface CompareRow {
  tool: ToolInfo;
  tokens: ToolRow | undefined;
}

/**
 * How much each CLI consumed in the period: a bar of input against output, scaled to the busiest CLI, and the numbers
 * that can be compared fairly (tokens per session, share of output). It compares consumption, not the quality of the
 * result: each CLI is used for different work.
 */
export function ToolCompare({ rows, styles }: { rows: CompareRow[]; styles: Map<string, ToolStyle> }) {
  const used = rows.filter((row): row is { tool: ToolInfo; tokens: ToolRow } => row.tokens !== undefined && row.tokens.totalTokens > 0);
  if (used.length < 2) return null;
  const busiest = Math.max(...used.map((row) => row.tokens.totalTokens));
  const perSession = (row: ToolRow) => (row.sessions > 0 ? row.totalTokens / row.sessions : null);
  const lowest = Math.min(...used.map((row) => perSession(row.tokens) ?? Infinity));
  const sorted = [...used].sort((a, b) => b.tokens.totalTokens - a.tokens.totalTokens);
  return (
    <section className="au-compare card card-raised" aria-labelledby="au-compare-heading">
      <h2 id="au-compare-heading">Token consumption by CLI</h2>
      <ul className="au-compare-list">
        {sorted.map(({ tool, tokens }) => {
          const input = tokens.inputTokens;
          const output = tokens.outputTokens;
          const split = input !== null && output !== null && input + output > 0 ? output / (input + output) : null;
          const width = (tokens.totalTokens / busiest) * 100;
          return (
            <li key={tool.slug} className={`au-compare-row ${styleOf(styles, tool.slug).className}`}>
              <span className="au-compare-name">{profileOf(tool.slug, tool.name).name}</span>
              <span className="au-compare-bar" style={{ width: `${width}%` }} role="img" aria-label={`${formatCompact(tokens.totalTokens)} tokens${split === null ? "" : `, ${formatPercent(split)} output`}`}>
                <span className="au-compare-in" style={{ width: split === null ? "100%" : `${(1 - split) * 100}%` }} />
                <span className="au-compare-out" style={{ width: split === null ? "0%" : `${split * 100}%` }} />
              </span>
              <span className="num">{formatCompact(tokens.totalTokens)}</span>
            </li>
          );
        })}
      </ul>
      <div className="table-scroll">
        <table className="data-table">
          <caption className="sr-only">Consumption per CLI</caption>
          <thead>
            <tr>
              <th scope="col">CLI</th>
              <th scope="col">Tokens per session</th>
              <th scope="col">Output share</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ tool, tokens }) => {
              const each = perSession(tokens);
              const split = tokens.inputTokens !== null && tokens.outputTokens !== null && tokens.inputTokens + tokens.outputTokens > 0 ? tokens.outputTokens / (tokens.inputTokens + tokens.outputTokens) : null;
              return (
                <tr key={tool.slug}>
                  <th scope="row">
                    {profileOf(tool.slug, tool.name).name} {each !== null && each === lowest ? <span className="badge badge-success">Fewest tokens per session</span> : null}
                  </th>
                  <td data-numeric>{each === null ? NOT_AVAILABLE : formatCompact(each)}</td>
                  <td data-numeric>{split === null ? NOT_AVAILABLE : formatPercent(split)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="au-compare-note muted">Compares consumption, not the quality of the result: each CLI is used for different work.</p>
    </section>
  );
}
