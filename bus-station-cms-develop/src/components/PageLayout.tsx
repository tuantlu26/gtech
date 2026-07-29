import React from 'react'
import { useLocation } from '@tanstack/react-router'
import { TabBar } from '@/components/ui/tab-bar'
import { getTabsForRoute } from '@/data/tab-config'

interface PageLayoutProps {
  children: React.ReactNode
  className?: string
}

/**
 * PageLayout component - Layout wrapper cho các page
 * Tự động hiển thị TabBar nếu route hiện tại có tabs
 */
export function PageLayout({ children, className }: PageLayoutProps) {
  const location = useLocation()
  const tabs = getTabsForRoute(location.pathname)

  return (
    <div className={className}>
      {/* TabBar - chỉ hiển thị khi có tabs */}
      {tabs && tabs.length > 0 && <TabBar tabs={tabs} />}

      {/* Main content */}
      <div className="flex-1 bg-white">{children}</div>
    </div>
  )
}
