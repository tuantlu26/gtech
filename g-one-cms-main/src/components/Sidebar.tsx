import * as React from 'react';
import { LogOut } from 'lucide-react';
import { authActions, useAuthSelector } from '~/store/auth.store';
import { useAdminProfile } from '~/hooks/useAdminProfile';
import { ADMIN_ROLE_MAPPING } from '~/types/admin';
import { MENU_ITEMS } from '~/constants/menu';
import { MenuItem } from './MenuItem';
import { useRouter } from '@tanstack/react-router';
import { useLocation } from '@tanstack/react-router';

// Custom hook để quản lý sidebar state - tách ra để tránh re-render
const useSidebarState = () => {
  // State để quản lý việc mở/đóng các submenu với persistence
  const [openMenus, setOpenMenus] = React.useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebar-open-menus');
      if (saved) {
        try {
          return new Set(JSON.parse(saved));
        } catch {
          return new Set();
        }
      }
    }
    return new Set();
  });

  // Persist state vào localStorage
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebar-open-menus', JSON.stringify([...openMenus]));
    }
  }, [openMenus]);

  // Stable toggle function để tránh re-render MenuItem
  const handleToggleMenu = React.useCallback((key: string) => {
    setOpenMenus((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  }, []);

  return { openMenus, handleToggleMenu };
};

// Tách ra để tránh dependency trên router
const LogoSection = React.memo(() => {
  return (
    <div className="flex justify-center mb-4">
      <img src="/logo.png" alt="Logo" className="w-28 h-12 object-contain" />
    </div>
  );
});

LogoSection.displayName = 'LogoSection';

// Memoized UserProfile component để tránh re-render
const UserProfile = React.memo(
  ({
    profile,
    isLoading,
    roleDisplayName,
    onLogout,
  }: {
    profile: ReturnType<typeof useAdminProfile>['profile'];
    isLoading: boolean;
    roleDisplayName: string;
    onLogout: () => void;
  }) => {
    return (
      <div className="mt-auto">
        <div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
          <div>
            <div className="font-semibold">
              {isLoading ? 'Đang tải...' : profile?.full_name || 'N/A'}
            </div>
            <div className="text-xs text-gray-400">
              {isLoading ? 'Đang tải...' : roleDisplayName}
            </div>
          </div>
          <button
            onClick={onLogout}
            className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    );
  },
);

UserProfile.displayName = 'UserProfile';

// Memoized Navigation component
const Navigation = React.memo(
  ({
    openMenus,
    onToggleMenu,
    pathname,
  }: {
    openMenus: Set<string>;
    onToggleMenu: (key: string) => void;
    pathname: string;
  }) => {
    return (
      <nav className="flex-1">
        <ul className="space-y-2">
          {MENU_ITEMS.map((item) => (
            <MenuItem
              key={item.key}
              item={item}
              openMenus={openMenus}
              onToggleMenu={onToggleMenu}
              pathname={pathname}
            />
          ))}
        </ul>
      </nav>
    );
  },
  (prevProps, nextProps) =>
    prevProps.openMenus === nextProps.openMenus &&
    prevProps.onToggleMenu === nextProps.onToggleMenu &&
    prevProps.pathname === nextProps.pathname,
);

Navigation.displayName = 'Navigation';

// Component Sidebar được tối ưu để tránh re-render không cần thiết
export const Sidebar = React.memo(() => {
  // Kiểm tra authentication state trước khi render
  const isAuthenticated = useAuthSelector((state) => state.isAuthenticated);

  // Tách state management ra hook riêng
  const { openMenus, handleToggleMenu } = useSidebarState();

  // Sử dụng useLocation để lấy pathname reactive, đảm bảo re-render khi path đổi
  const router = useRouter();
  const location = useLocation();
  // Lấy segment đầu tiên của pathname để highlight menu cha
  const pathname = React.useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    return segments.length > 0 ? `/${segments[0]}` : '/';
  }, [location.pathname]);

  // Profile data - sử dụng ref để tránh re-render
  const { profile, isLoading, error } = useAdminProfile();
  const profileRef = React.useRef(profile);
  const isLoadingRef = React.useRef(isLoading);

  // Chỉ update ref khi thực sự thay đổi
  React.useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  React.useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  // Nếu có lỗi khi fetch profile (ví dụ: token expired), tự động logout
  React.useEffect(() => {
    if (error && isAuthenticated) {
      console.error('Profile fetch failed:', error);
      // Có thể là token expired hoặc không hợp lệ
      authActions.logout();
      router.navigate({ to: '/login' } as never);
    }
  }, [error, isAuthenticated, router]);

  // Stable logout handler - không depend vào bất cứ gì
  const handleLogout = React.useCallback(() => {
    authActions.logout();
    router.navigate({ to: '/login' } as never); // Sử dụng router.navigate để tránh reload
  }, [router]);

  // Memoized role display name - sử dụng trực tiếp profile thay vì ref
  const roleDisplayName = React.useMemo(() => {
    if (isLoading) return 'Đang tải...';

    if (!profile?.role) {
      return 'Chưa xác định';
    }

    const mappedRole = ADMIN_ROLE_MAPPING[profile.role] || profile.role;

    return mappedRole;
  }, [profile?.role, isLoading]); // Depend vào cả profile.role và isLoading

  // Chỉ render sidebar khi đã authenticated, có token trong localStorage và không phải trang login
  if (!isAuthenticated || !localStorage.getItem('access_token') || location.pathname === '/login') {
    return null;
  }

  return (
    <aside className="min-w-80 bg-white border-r p-4 flex flex-col min-h-screen">
      <LogoSection />

      <Navigation openMenus={openMenus} onToggleMenu={handleToggleMenu} pathname={pathname} />

      <UserProfile
        profile={profile}
        isLoading={isLoading}
        roleDisplayName={roleDisplayName}
        onLogout={handleLogout}
      />
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';
