import React from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import type { MenuButtonProps } from './types'
import { cn } from '@/lib/utils'

// Component MenuButton dùng chung cho tất cả menu items
const MenuButton = React.memo(
  ({
    item,
    isActive = false,
    hasActiveChild = false,
    className = '',
    size = 'md',
    children,
    onClick,
    onMouseEnter,
    onMouseLeave,
  }: MenuButtonProps) => {
    const location = useLocation()

    // Kiểm tra active state
    const isCurrentPath = !!(
      item.href &&
      (location.pathname === item.href ||
        (item.href !== '/' && location.pathname.startsWith(item.href + '/')))
    )

    // Size variants
    const sizeClasses = {
      sm: 'px-3 py-2 text-xs h-8',
      md: 'px-4 py-2 text-sm h-10',
      lg: 'px-4 py-3 text-sm h-12',
    }

    const baseClasses = cn(
      'flex items-center gap-2 font-medium transition-all duration-200 rounded-lg relative group',
      // Hover effects using CSS instead of state
      'hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:text-blue-700 hover:shadow-sm',
      sizeClasses[size],
      // Active states
      isActive || isCurrentPath || hasActiveChild
        ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm'
        : 'text-gray-700',
      className,
    )

    const content = (
      <>
        {/* Active indicator */}
        {(isActive || isCurrentPath || hasActiveChild) && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-600 rounded-r-full" />
        )}

        <div className="flex items-center gap-2 ml-1">
          {item.icon}
          <span>{item.label}</span>
        </div>

        {children}
      </>
    )

    if (item.href && !onClick) {
      return (
        <Link
          to={item.href}
          className={baseClasses}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          {content}
        </Link>
      )
    }

    return (
      <button
        className={baseClasses}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {content}
      </button>
    )
  },
)

MenuButton.displayName = 'MenuButton'

export default MenuButton
