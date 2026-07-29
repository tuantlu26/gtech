import { createFileRoute } from "@tanstack/react-router";
import LookUpTickets from "@/features/tickets/routes/look-up-tickets";

export const Route = createFileRoute("/look-up-tickets")({
  component: LookUpTickets,
});
