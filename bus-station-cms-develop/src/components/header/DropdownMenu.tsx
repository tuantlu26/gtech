import React from 'react'
import { useLocation } from '@tanstack/react-router'
import MenuButton from './MenuButton'
import type { DropdownMenuProps } from './types'
import { cn } from '@/lib/utils'

// Component DropdownMenu dùng chung
const DropdownMenu = React.memo(
  ({
    children,
    title,
    className = '',
    onMouseEnter,
    onMouseLeave,
  }: DropdownMenuProps) => {
    const location = useLocation()

    return (
      <div
        className={cn(
          'absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-lg z-50',
          'opacity-100 scale-100 transition-all duration-200',
          className,
        )}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div className="p-3">
          {title && (
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 px-3">
              {title}
            </div>
          )}

          <div className="space-y-1">
            {children.map((child) => {
              const isChildActive = !!(
                child.href &&
                (location.pathname === child.href ||
                  (child.href !== '/' &&
                    location.pathname.startsWith(child.href + '/')))
              )

              return (
                <MenuButton
                  key={child.id}
                  item={child}
                  isActive={isChildActive}
                  size="sm"
                  className="w-full justify-start hover:bg-gray-50 hover:text-gray-900 hover:shadow-none hover:border-0"
                />
              )
            })}
          </div>
        </div>
      </div>
    )
  },
)

DropdownMenu.displayName = 'DropdownMenu'

export default DropdownMenu
