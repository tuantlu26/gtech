import { createRootRoute, Outlet, useLocation } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import { Header } from "../components/organisms/Header";
import { StagewiseToolbar } from "@stagewise/toolbar-react";
import ReactPlugin from "@stagewise-plugins/react";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const location = useLocation();
  const isWelcomePage = location.pathname === "/";

  return (
    <div
      className={`w-screen overflow-y-auto xl:overflow-hidden ${
        isWelcomePage ? "" : "pt-[78px]"
      }`}
      style={{
        background: isWelcomePage
          ? "transparent"
          : "linear-gradient(105deg, #386CF6 0%, #81C8E8 46.21%, #E7F6FD 100%)",
      }}
    >
      {!isWelcomePage && <Header />}
      <main
        className={`w-full ${isWelcomePage ? "" : "xl:h-[calc(100vh-78px)] xl:overflow-hidden"}`}
      >
        <Outlet />
      </main>
      <TanStackRouterDevtools />
      <StagewiseToolbar config={{ plugins: [ReactPlugin] }} />
    </div>
  );
}
