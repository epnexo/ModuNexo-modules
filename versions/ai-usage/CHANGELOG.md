# ai-usage

## 0.7.0 - 2026-12-10

- The overview follows the platform's page kit: four summary tiles with icons and a ring, compact cards for the five tools with their upload status (Live, uploaded ago), and the chart beside the last uploads.
- A token comparison per tool, with tokens per request and the estimated cost, and a legend for the input/output bars.
- Gentle AI is its own tool, read from Gentle Shell's own sessions folder with the Pi reader, so its sessions are never counted twice.
- Needs the platform release that adds the shared page kit (`page-header`, `kpi`, `avatar`): install the platform first.
- No migration.

## 0.6.8 - 2026-11-24

- A second dashboard chart, "Tokens by tool, last 30 days": one bar per tool, and pressing a bar opens that tool's page (`/ai-usage?tool=<tool>`). It is the first chart to use `{label}` in its link, so the module now asks for platform `^0.1.4` (SDK 0.1.4, core 0.10.0 or later).
- No migration.

## 0.6.7 - 2026-11-24

- Its stylesheet is written inside the platform's `module` layer, so what a company or a person customizes wins over it without `!important`.
- No migration.

