import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/welcome")({
  component: Welcome,
});

function Welcome() {
  const navigate = useNavigate();

  // Redirect to index (which now has the welcome page content)
  useEffect(() => {
    navigate({ to: "/" });
  }, [navigate]);

  return null;
}