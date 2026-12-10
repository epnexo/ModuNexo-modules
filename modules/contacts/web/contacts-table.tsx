import type { ContactRow } from "../lib/contacts.ts";
import { day } from "./ui.ts";

/** Two letters from the name, for the avatar. */
const monogram = (name: string): string =>
  name
    .split(/\s+/)
    .filter((part) => part !== "")
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");

/** The contacts as a table; each name opens that contact's detail. */
export default function ContactsTable({ rows, selectedId, search }: { rows: ContactRow[]; selectedId: number | null; search: string }) {
  if (rows.length === 0) {
    return <p className="card card-raised text-sm text-muted">{search === "" ? "No contact yet. Add the first one with the form above." : "No contact matches that search."}</p>;
  }
  return (
    <div className="card card-raised p-0">
      <div className="table-scroll">
        <table className="data-table">
          <caption className="sr-only">Contacts</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Phone</th>
              <th scope="col">Added</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row">
                  <span className="mr-2.5 inline-grid size-8 place-items-center rounded-full bg-accent-soft align-middle text-xs font-bold text-accent-soft-foreground" aria-hidden="true">
                    {monogram(row.name)}
                  </span>
                  <a href={`/contacts?c=${row.id}`} aria-current={selectedId === row.id ? "page" : undefined} className="font-medium text-accent underline-offset-4 hover:underline">
                    {row.name}
                  </a>
                </th>
                <td>{row.email ?? row.identity ?? ""}</td>
                <td>{row.phone ?? ""}</td>
                <td className="whitespace-nowrap text-muted">{day(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
