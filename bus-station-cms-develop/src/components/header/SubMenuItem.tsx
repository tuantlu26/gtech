import { useCallback } from 'react'
import { useLocation } from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'
import MenuButton from './MenuButton'
import DropdownMenu from './DropdownMenu'
import type { SubMenuItemProps } from './types'
import { cn } from '@/lib/utils'

// Component SubMenuItem được tối ưu với click behavior
export function SubMenuItem({
  item,
  isDropdownOpen = false,
  onToggleDropdown,
}: SubMenuItemProps) {
  const location = useLocation()

  // Kiểm tra active states
  const isCurrentPath = !!(
    item.href &&
    (location.pathname === item.href ||
      (item.href !== '/' && location.pathname.startsWith(item.href + '/')))
  )

  const hasActiveChild = !!(
    item.children &&
    item.children.some(
      (child) =>
        child.href &&
        (location.pathname === child.href ||
          (child.href !== '/' &&
            location.pathname.startsWith(child.href + '/'))),
    )
  )

  // Handlers for dropdown với click behavior
  const handleClick = useCallback(() => {
    if (item.children && item.children.length > 0 && onToggleDropdown) {
      onToggleDropdown()
    }
  }, [item.children, onToggleDropdown])

  // Click outside được handle ở Header component, không cần ở đây nữa

  // Component với children
  if (item.children && item.children.length > 0) {
    return (
      <div className="relative" data-dropdown>
        <MenuButton
          item={item}
          isActive={isCurrentPath}
          hasActiveChild={hasActiveChild}
          onClick={handleClick}
        >
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform duration-200',
              isDropdownOpen && 'rotate-180',
            )}
          />
        </MenuButton>

        {isDropdownOpen && (
          <DropdownMenu
            children={item.children}
            title={item.label}
            className="data-dropdown"
          />
        )}
      </div>
    )
  }

  // Single item
  return <MenuButton item={item} isActive={isCurrentPath} />
}
