import { useCallback } from 'react'
import { useLocation } from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'
import MenuButton from './MenuButton'
import type { DesktopMenuItemProps } from './types'
import { cn } from '@/lib/utils'

// Component DesktopMenuItem được tối ưu
export function DesktopMenuItem({
  item,
  isSelected,
  onShowSubmenu,
  onHideSubmenu,
}: DesktopMenuItemProps) {
  const location = useLocation()

  // Kiểm tra active states
  const isCurrentPath = !!(
    item.href &&
    (location.pathname === item.href ||
      (item.href !== '/' && location.pathname.startsWith(item.href + '/')))
  )

  const hasActiveChild = !!(
    item.children &&
    item.children.some((child) => {
      // Direct child check
      if (
        child.href &&
        (location.pathname === child.href ||
          (child.href !== '/' &&
            location.pathname.startsWith(child.href + '/')))
      ) {
        return true
      }
      // Nested children check
      if (child.children) {
        return child.children.some(
          (nestedChild) =>
            nestedChild.href &&
            (location.pathname === nestedChild.href ||
              (nestedChild.href !== '/' &&
                location.pathname.startsWith(nestedChild.href + '/'))),
        )
      }
      return false
    })
  )

  const handleClick = useCallback(() => {
    if (item.children && item.children.length > 0) {
      if (isSelected) {
        onHideSubmenu?.()
      } else {
        onShowSubmenu?.(item.id)
      }
    }
  }, [item.children, item.id, isSelected, onShowSubmenu, onHideSubmenu])

  // Single item without children
  if (!item.children || item.children.length === 0) {
    return <MenuButton item={item} isActive={isCurrentPath} size="md" />
  }

  // Item with children
  return (
    <MenuButton
      item={item}
      isActive={isSelected || isCurrentPath || hasActiveChild}
      size="md"
      onClick={handleClick}
    >
      <ChevronDown
        className={cn(
          'h-4 w-4 transition-transform',
          isSelected && 'rotate-180',
        )}
      />
    </MenuButton>
  )
}
