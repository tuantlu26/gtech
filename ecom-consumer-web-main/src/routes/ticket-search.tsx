import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "@/shared/hooks/useTranslation";

export const Route = createFileRoute("/ticket-search")({
  component: TicketSearch,
});

function TicketSearch() {
  const { t } = useTranslation();

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">{t("header.search")}</h1>
      {/* TODO: Add content for Ticket Search page */}
    </div>
  );
}
