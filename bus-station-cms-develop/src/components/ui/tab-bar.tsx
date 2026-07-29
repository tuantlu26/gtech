import { Link, useLocation } from '@tanstack/react-router'
import type { TabItem } from '@/data/tab-config'
import { cn } from '@/lib/utils'

interface TabBarProps {
  tabs: Array<TabItem>
  className?: string
}

/**
 * TabBar component - hiển thị các tab con ở Header
 * Sử dụng để chuyển đổi giữa các trang con trong cùng một nhóm chức năng
 */
export function TabBar({ tabs, className }: TabBarProps) {
  const location = useLocation()

  if (tabs.length === 0) {
    return null
  }

  return (
    <div className={cn('border-b border-gray-200 bg-white', className)}>
      <div className="flex items-center">
        <nav className="flex space-x-8 px-6 py-1" aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = location.pathname === tab.href

            return (
              <Link
                key={tab.id}
                to={tab.href}
                className={cn(
                  'flex items-center gap-2 py-2 px-1 text-sm font-medium border-b-2 transition-colors',
                  isActive
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                )}
              >
                <span className="flex items-center justify-center">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
