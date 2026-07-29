import type React from 'react'

export interface MenuItem {
  id: string
  label: string
  icon: React.ReactNode
  children?: Array<MenuItem>
  href?: string
}

export interface HeaderProps {
  className?: string
}
