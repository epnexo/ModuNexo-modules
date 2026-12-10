import { ago, formatTime } from "../lib/format.ts";
import type { FleetEventRow } from "../lib/queries.ts";

/** The latest warnings and errors reported across the fleet. Nothing is drawn when no collector sent any. */
export default function RecentEvents({ events, now }: { events: FleetEventRow[]; now: number }) {
  if (events.length === 0) return null;
  return (
    <section className="card card-raised obs-events" aria-labelledby="events-heading">
      <h2 id="events-heading">Recent events</h2>
      <div className="table-scroll">
        <table className="data-table">
          <caption className="sr-only">Warnings and errors reported by the hosts</caption>
          <thead>
            <tr>
              <th scope="col">Host</th>
              <th scope="col">Unit</th>
              <th scope="col">Message</th>
              <th scope="col">Level</th>
              <th scope="col">When</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event, index) => (
              <tr key={index}>
                <th scope="row">{event.hostName}</th>
                <td className="obs-event-unit">{event.unit}</td>
                <td>{event.message}</td>
                <td>
                  <span className={`badge ${event.level === "error" ? "badge-danger" : "badge-warning"}`}>{event.level}</span>
                </td>
                <td>
                  <time dateTime={event.occurredAt.toISOString()} title={formatTime(event.occurredAt)}>
                    {ago((now - event.occurredAt.getTime()) / 60_000)}
                  </time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
