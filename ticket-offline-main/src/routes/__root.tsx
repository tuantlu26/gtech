import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  useLocation,
} from "@tanstack/react-router";
import { ReactNode, useEffect, useState } from "react";
import {
  DocumentIcon,
  LayoutGridIcon,
  SettingsIcon,
  LogoGtech,
  UserIcon,
} from "~/components/icons";
import { SearchFormProvider } from "~/contexts/SearchFormContext";
import { Toaster } from "sonner";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
    ],
    links: [
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "/apple-touch-icon.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: "/favicon-32x32.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "16x16",
        href: "/favicon-16x16.png",
      },
      { rel: "manifest", href: "/site.webmanifest", color: "#fffff" },
      { rel: "icon", href: "/assets/logo_gtech.svg" },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  const location = useLocation();

  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");
    const currentPath = location.pathname;

    // If the user is not logged in and is not on the login page,
    // redirect them to the login page.
    if (!accessToken && currentPath !== "/") {
      window.location.href = "/";
    }

    // If the user is logged in and is on the login page,
    // redirect them to the main application page.
    if (accessToken && currentPath === "/") {
      window.location.href = "/tickets";
    }
  }, [location.pathname]);

  return (
    <SearchFormProvider>
      <RootDocument>
        <Outlet />
      </RootDocument>
    </SearchFormProvider>
  );
}

const NAV_ITEMS = [
  { href: "/tickets", label: "Tổng quan", icon: LayoutGridIcon },
  { href: "/booked", label: "Vé đã đặt", icon: DocumentIcon },
  { href: "/settings", label: "Thiết lập tài khoản", icon: SettingsIcon },
];

const NavLink = ({
  href,
  label,
  icon: Icon,
  isActive,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  isActive: boolean;
}) => (
  <Link
    to={href}
    className={`flex items-center gap-2 py-2 rounded-md transition-colors ${
      isActive
        ? "text-[#2D5BFF]"
        : "text-[#747474] hover:bg-gray-100 hover:text-gray-900"
    }`}
  >
    <Icon isActive={isActive} />
    <span className={`font-bold text-sm ${isActive ? "text-[#2D5BFF]" : ""}`}>
      {label}
    </span>
  </Link>
);

function Navbar() {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <nav className="flex items-center gap-10">
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.href} {...item} isActive={pathname === item.href} />
      ))}
    </nav>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  const [employeeName, setEmployeeName] = useState("");
  const location = useLocation();
  const pathname = location.pathname;
  const employeeNameLocal = localStorage.getItem("employee_name");

  useEffect(() => {
    setEmployeeName(employeeNameLocal || "");
  }, [pathname, employeeNameLocal]);

  return (
    <div>
      <HeadContent />
      <Toaster position="bottom-right" richColors />
      {employeeName && (
        <div className="p-2 flex justify-between items-center bg-white h-[50px] relative">
          <LogoGtech />
          <Navbar />
          <div className="flex items-center gap-3">
            <p className="text-[#5C5C5C] text-sm font-bold">{employeeName}</p>
            <UserIcon />
          </div>
        </div>
      )}
      <hr />
      <div>{children}</div>
      <Scripts />
    </div>
  );
}
