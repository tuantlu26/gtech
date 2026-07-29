import { Link, useLocation } from '@tanstack/react-router'
import type { MenuItem } from '@/components/header/types'
import { cn } from '@/lib/utils'
import { getTabsForRoute } from '@/data/tab-config'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface SidebarItemProps {
  item: MenuItem
  isCollapsed?: boolean // Thêm prop này để nhận trạng thái thu gọn
}

export function SidebarItem({ item, isCollapsed }: SidebarItemProps) {
  const location = useLocation()

  // Helper function để check active state cho item bất kỳ
  const isItemActive = (checkItem: MenuItem): boolean => {
    if (!checkItem.href) return false

    // Check direct match
    if (
      location.pathname === checkItem.href ||
      (checkItem.href !== '/' &&
        location.pathname.startsWith(checkItem.href + '/'))
    ) {
      return true
    }

    // Check nếu route hiện tại thuộc về tab group của item này
    const tabs = getTabsForRoute(location.pathname)
    if (tabs) {
      const itemInTabs = tabs.some((tab) => tab.href === checkItem.href)
      const currentInTabs = tabs.some((tab) => tab.href === location.pathname)
      if (itemInTabs && currentInTabs) {
        return true
      }
    }

    return false
  }

  // Kiểm tra item hiện tại có active không
  const isCurrentActive = isItemActive(item)

  // Group Header - hiển thị tiêu đề nhóm
  if (item.isGroupHeader) {
    return (
      <div className="mb-6">
        {/* Group Header */}
        {isCollapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="font-bold text-xs truncate text-[#181818] ml-2 w-10 mb-2 cursor-pointer">
                {item.label}
              </p>
            </TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        ) : (
          <p className="text-xs font-bold text-[#181818] mb-2">{item.label}</p>
        )}
        {/* Group Items */}
        <div className="space-y-2">
          {item.children?.map((child) =>
            isCollapsed ? (
              <Tooltip key={child.id}>
                <TooltipTrigger asChild>
                  <Link
                    to={child.href || '#'}
                    className={cn(
                      'flex items-center justify-center p-3 mx-1 rounded-lg text-sm font-normal transition-colors',
                      isItemActive(child)
                        ? 'bg-[#ECF0FF] text-blue-700'
                        : 'text-[#5C5C5C] hover:bg-gray-100 hover:text-gray-900',
                    )}
                  >
                    <span className="flex items-center justify-center w-5 h-5">
                      {child.icon}
                    </span>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right">{child.label}</TooltipContent>
              </Tooltip>
            ) : (
              <Link
                key={child.id}
                to={child.href || '#'}
                className={cn(
                  'flex items-center gap-3 p-3 mx-1 rounded-lg text-sm font-normal transition-colors',
                  isItemActive(child)
                    ? 'bg-[#ECF0FF] text-blue-700'
                    : 'text-[#5C5C5C] hover:bg-gray-100 hover:text-gray-900',
                )}
              >
                <span className="flex items-center justify-center w-5 h-5">
                  {child.icon}
                </span>
                <span>{child.label}</span>
              </Link>
            ),
          )}
        </div>
      </div>
    )
  }

  // Regular item (không phải group header)
  if (item.href) {
    return isCollapsed ? (
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            to={item.href}
            className={cn(
              'flex items-center justify-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              isCurrentActive
                ? 'bg-[#ECF0FF] text-blue-700'
                : 'text-[#5C5C5C] hover:bg-gray-100 hover:text-gray-900',
            )}
          >
            <span className="flex items-center justify-center w-5 h-5">
              {item.icon}
            </span>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">{item.label}</TooltipContent>
      </Tooltip>
    ) : (
      <Link
        to={item.href}
        className={cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
          isCurrentActive
            ? 'bg-[#ECF0FF] text-blue-700'
            : 'text-[#5C5C5C] hover:bg-gray-100 hover:text-gray-900',
        )}
      >
        <span className="flex items-center justify-center w-5 h-5">
          {item.icon}
        </span>
        <span>{item.label}</span>
      </Link>
    )
  }

  return null
}
