import type React from 'react'

export interface MenuItem {
  id: string
  label: string
  icon: React.ReactNode
  children?: Array<MenuItem>
  href?: string
  isGroupHeader?: boolean
}

export interface MenuButtonProps {
  item: MenuItem
  isActive?: boolean
  hasActiveChild?: boolean
  className?: string
  size?: 'sm' | 'md' | 'lg'
  children?: React.ReactNode
  onClick?: () => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
}

export interface DropdownMenuProps {
  children: Array<MenuItem>
  title?: string
  className?: string
  onMouseEnter?: () => void
  onMouseLeave?: () => void
}

export interface SubMenuItemProps {
  item: MenuItem
  isDropdownOpen?: boolean
  onToggleDropdown?: () => void
}

export interface DesktopMenuItemProps {
  item: MenuItem
  isSelected: boolean
  onShowSubmenu?: (itemId: string) => void
  onHideSubmenu?: () => void
}

export interface HeaderProps {
  className?: string
}
