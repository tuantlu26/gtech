import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter, createHashHistory } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";

// Initialize i18n
import './i18n'

// Import the generated route tree
import { routeTree } from "./routeTree.gen";

// Import platform detection utility
import { applyPlatformClasses } from "./shared/lib/platformUtils";
import { initializeZoomPrevention } from './shared/lib'

// Detect if we're running in Electron
const isElectron = typeof window !== 'undefined' &&
  (navigator.userAgent.toLowerCase().includes('electron') ||
    window.location.protocol === 'file:');

// Create a new router instance with appropriate history mode
const router = createRouter({
  routeTree,
  // Use hash history for Electron to work with file:// protocol
  history: isElectron ? createHashHistory() : undefined,
});

// Create a new query client instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 3,
      retryDelay: (attemptIndex: number) =>
        Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// Apply platform-specific classes for styling fixes
applyPlatformClasses();

// Initialize zoom prevention
initializeZoomPrevention();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>
);
