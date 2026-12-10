import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ContactsKpis from "../../modules/contacts/web/contacts-kpis.tsx";
import ContactsTable from "../../modules/contacts/web/contacts-table.tsx";
import type { ContactRow } from "../../modules/contacts/lib/contacts.ts";

const row = (fields: Partial<ContactRow> & { id: number; name: string }): ContactRow => ({ phone: null, email: null, identity: null, notes: null, createdAt: new Date("2026-12-01T10:00:00Z"), updatedAt: new Date("2026-12-02T10:00:00Z"), ...fields });

describe("the contacts figures", () => {
  const summary = { contacts: 1284, openLeads: 9, openValue: 48_500, staleLeads: 3 };

  it("shows contacts, open leads, their value and the stale ones in the platform's KPI grid", () => {
    const html = renderToStaticMarkup(createElement(ContactsKpis, { summary }));
    assert.match(html, /class="kpi-grid"/);
    assert.equal((html.match(/class="kpi[ "]/g) ?? []).length, 4);
    assert.match(html, /Contacts<\/p><p class="kpi-value">1,284</);
    assert.match(html, /Open leads<\/p><p class="kpi-value">9</);
    assert.match(html, /Open value<\/p><p class="kpi-value">48,500</);
    assert.match(html, /Not moved in 7 days<\/p><p class="kpi-value">3</);
  });

  it("warns only when leads are stale", () => {
    assert.match(renderToStaticMarkup(createElement(ContactsKpis, { summary })), /kpi kpi-warning/);
    assert.doesNotMatch(renderToStaticMarkup(createElement(ContactsKpis, { summary: { ...summary, staleLeads: 0 } })), /kpi-warning/);
  });
});

describe("the contacts table", () => {
  const rows = [row({ id: 7, name: "Lucía Márquez", email: "lucia@example.com", phone: "+34 600 111 222" }), row({ id: 9, name: "Javier Ríos", identity: "@jrios" })];

  it("lists each contact with its email, phone and the day it was added, linking to its detail", () => {
    const html = renderToStaticMarkup(createElement(ContactsTable, { rows, selectedId: null, search: "" }));
    assert.match(html, /class="data-table"/);
    assert.match(html, /<a href="\/contacts\?c=7"[^>]*>Lucía Márquez<\/a>/);
    assert.match(html, /lucia@example\.com/);
    assert.match(html, /\+34 600 111 222/);
    assert.match(html, /1 Dec 2026/);
    assert.match(html, /<th scope="col">Name<\/th>/);
  });

  it("marks the open contact for assistive technology and gives a monogram avatar", () => {
    const html = renderToStaticMarkup(createElement(ContactsTable, { rows, selectedId: 9, search: "" }));
    assert.match(html, /href="\/contacts\?c=9"[^>]*aria-current="page"/);
    assert.doesNotMatch(html, /href="\/contacts\?c=7"[^>]*aria-current/);
    assert.match(html, /<span class="avatar" aria-hidden="true">LM<\/span>/);
    assert.match(html, />JR</);
  });

  it("explains an empty list differently when nothing matches a search", () => {
    assert.match(renderToStaticMarkup(createElement(ContactsTable, { rows: [], selectedId: null, search: "" })), /No contact yet\. Add the first one with the form above\./);
    assert.match(renderToStaticMarkup(createElement(ContactsTable, { rows: [], selectedId: null, search: "zzz" })), /No contact matches that search\./);
  });
});
