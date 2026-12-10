import { loadFleet, loadFleetEvents } from "../lib/queries.ts";
import FleetView from "./fleet-view.tsx";
import "./observability.css";

export const metadata = { title: "Observability" };

export default async function ObservabilityPage() {
  const [fleet, events] = await Promise.all([loadFleet(), loadFleetEvents()]);
  return <div className="obs"><FleetView fleet={fleet} now={Date.now()} events={events} /></div>;
}
