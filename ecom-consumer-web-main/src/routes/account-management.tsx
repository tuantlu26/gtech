import { createFileRoute } from "@tanstack/react-router";
import { AccountManagementPage } from "@/features/account-management/AccountManagementPage";

export const Route = createFileRoute("/account-management")({
  component: AccountManagementPage,
  validateSearch: (search) => {
    return {
      tab: typeof search.tab === "string" ? search.tab : undefined,
    };
  },
});
