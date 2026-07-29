import * as React from 'react';
import { useRouter } from '@tanstack/react-router';
import { MenuItem as MenuItemType } from '~/constants/menu';

interface MenuItemProps {
  item: MenuItemType;
  openMenus: Set<string>;
  onToggleMenu: (key: string) => void;
  search?: string;
  pathname: string; // Luôn truyền pathname để highlight
}

// MenuItem component được tối ưu
export const MenuItem = React.memo(
  function MenuItem({ item, openMenus, onToggleMenu, pathname }: MenuItemProps) {
    const router = useRouter();

    // Kiểm tra xem MenuItem này có đang active không (so sánh pathname)
    const isActive = item.to && pathname === item.to;
    // Đệ quy kiểm tra xem có bất kỳ con nào active không
    const hasActiveChild = React.useMemo(() => {
      if (!item.children) return false;
      // Hàm đệ quy kiểm tra trong cây con
      const checkActive = (children: MenuItemType[]): boolean => {
        return children.some(
          (child) =>
            (child.to && child.to === pathname) || (child.children && checkActive(child.children)),
        );
      };
      return checkActive(item.children);
    }, [item.children, pathname]);

    // Stable click handler
    const handleClick = React.useCallback(() => {
      if (item.to) {
        router.navigate({ to: item.to } as never);
      }
    }, [item.to, router]);

    // Stable toggle handler
    const handleToggle = React.useCallback(() => {
      onToggleMenu(item.key);
    }, [onToggleMenu, item.key]);

    // Nếu có children, render parent menu với submenu
    if (item.children) {
      const IconOpen = item.expandIcon?.open;
      const IconClosed = item.expandIcon?.closed;
      const MainIcon = item.icon;
      const isMenuOpen = openMenus.has(item.key);
      return (
        <li>
          <div
            className={`flex items-center w-full px-4 py-2 rounded-lg font-medium text-base transition-colors duration-150
              text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground
              ${isActive || hasActiveChild ? 'bg-blue-100 text-blue-700' : ''}
            `}
          >
            {/* Main Icon */}
            {MainIcon && <MainIcon size={18} className="mr-3 flex-shrink-0" />}
            {/* Label: nếu có to thì click chuyển route, nếu không thì toggle */}
            <button
              className="flex-1 text-left outline-none bg-transparent"
              style={{ background: 'none', border: 'none', padding: 0, margin: 0 }}
              onClick={item.to ? handleClick : handleToggle}
              tabIndex={0}
            >
              {item.label}
            </button>
            {/* Expand/Collapse Icon: luôn toggle submenu */}
            {IconOpen && IconClosed && (
              <button
                onClick={handleToggle}
                className="ml-2 p-1 rounded hover:bg-blue-100"
                tabIndex={0}
                aria-label="Toggle submenu"
                type="button"
                style={{ background: 'none', border: 'none' }}
              >
                {isMenuOpen ? <IconOpen size={18} /> : <IconClosed size={18} />}
              </button>
            )}
          </div>

          {/* Submenu Items */}
          {isMenuOpen && (
            <ul className="ml-4 mt-2 space-y-1">
              {item.children.map((child) => (
                <MenuItem
                  key={child.key}
                  item={child}
                  openMenus={openMenus}
                  onToggleMenu={onToggleMenu}
                  pathname={pathname}
                />
              ))}
            </ul>
          )}
        </li>
      );
    }

    // Nếu không có children, luôn để trạng thái bình thường
    const MainIcon = item.icon;
    return (
      <li>
        <button
          onClick={handleClick}
          className={`flex items-center w-full text-left px-4 py-2 rounded-lg font-medium text-base transition-colors duration-150
            text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground
            ${isActive ? 'bg-blue-100 text-blue-700' : ''}
          `}
        >
          {/* Main Icon */}
          {MainIcon && <MainIcon size={18} className="mr-3 flex-shrink-0" />}
          {item.label}
        </button>
      </li>
    );
  },
  (prevProps: MenuItemProps, nextProps: MenuItemProps) => {
    return (
      prevProps.item.key === nextProps.item.key &&
      prevProps.openMenus.has(prevProps.item.key) === nextProps.openMenus.has(nextProps.item.key) &&
      prevProps.onToggleMenu === nextProps.onToggleMenu &&
      prevProps.pathname === nextProps.pathname
    );
  },
);
