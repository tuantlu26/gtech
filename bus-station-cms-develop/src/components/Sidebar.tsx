import { SidebarItem } from './sidebar/SidebarItem'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { menuItems } from '@/data/menu-items'

interface SidebarProps {
  className?: string
  isCollapsed?: boolean
}

export function Sidebar({ className, isCollapsed }: SidebarProps) {
  return (
    <TooltipProvider>
      <div
        className={cn(
          // Khi thu gọn, giảm width
          isCollapsed ? 'w-20' : 'w-65',
          className,
          'flex h-[calc(100vh-50px)] flex-col bg-white border-r border-gray-200 transition-all duration-300',
        )}
      >
        <div className="flex flex-col h-full gap-0">
          {/* Divider */}
          <div className="h-px bg-gray-200 rounded-sm shrink-0" />

          {/* Main Navigation */}
          <div className="flex-1 min-h-0">
            <ScrollArea
              className={cn(
                isCollapsed ? 'h-full px-2' : 'h-full px-6',
                'transition-all duration-300',
              )}
            >
              <nav className="space-y-1 pt-4">
                {menuItems.map((item) => (
                  <SidebarItem
                    key={item.id}
                    item={item}
                    isCollapsed={isCollapsed}
                  />
                ))}
              </nav>
            </ScrollArea>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}

export default Sidebar
