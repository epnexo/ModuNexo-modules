# observability

## 0.9.0 - 2026-12-10

- The fleet summary uses the platform's summary tiles: hosts online (with a ring), alerts firing, the fullest disk and the hottest host.
- A new "Recent events" table under the hosts lists the latest warnings and errors of every host.
- Needs the platform release that adds the shared page kit (`page-header`, `kpi`, `avatar`): install the platform first.
- No migration.

## 0.8.1 - 2026-11-24

- Its stylesheet is written inside the platform's `module` layer, so what a company or a person customizes wins over it without `!important`.
- The empty states, the host cards' hover lift and their staggered entrance now come from the platform (`empty`, `card-link`, `rise`), so a change there reaches this module too.
- No migration.

