import { getDb } from "@modunexo/sdk";

export type ContactsSummary = { contacts: number; openLeads: number; openValue: number; staleLeads: number };

/** The figures that open the contacts page. They use the same definitions as the dashboard figures in the manifest. */
export async function loadSummary(): Promise<ContactsSummary> {
  const { rows } = await getDb("contacts").query<{ contacts: string; open_leads: string; open_value: string; stale_leads: string }>(
    `select (select count(*) from contacts) as contacts,
            count(*) filter (where s.kind = 'open') as open_leads,
            coalesce(round(sum(l.amount) filter (where s.kind = 'open')), 0)::bigint as open_value,
            count(*) filter (where s.kind = 'open' and l.updated_at < now() - interval '7 days') as stale_leads
       from leads l join pipeline_stages s on s.id = l.stage_id`,
  );
  const row = rows[0]!;
  return { contacts: Number(row.contacts), openLeads: Number(row.open_leads), openValue: Number(row.open_value), staleLeads: Number(row.stale_leads) };
}
