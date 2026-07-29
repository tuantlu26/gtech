import { createFileRoute } from "@tanstack/react-router";

function MerchantsUpdateItemsDetailPage() {
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">Update Items Detail</h1>
      <p>Coming soon...</p>
    </div>
  );
}

export const Route = createFileRoute("/merchants/update-items-detail/$idItem")({
  component: MerchantsUpdateItemsDetailPage,
});
