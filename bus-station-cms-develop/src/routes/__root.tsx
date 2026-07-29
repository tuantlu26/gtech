import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'

import { Toaster } from 'sonner'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import type { QueryClient } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { Sidebar } from '@/components/Sidebar'
import { PageLayout } from '@/components/PageLayout'
import AppHeader from '@/components/header/AppHeader'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  component: () => {
    const { isAuthenticated } = useAuth()

    // State điều khiển thu gọn/mở rộng Sidebar
    const [isCollapsed, setIsCollapsed] = useState(false)

    // Hàm toggle trạng thái
    const handleToggle = () => setIsCollapsed((prev) => !prev)

    return (
      <div className="font-mulish">
        <Toaster />
        <div className="w-full sticky top-0 z-10">
          <AppHeader isAuthenticated={isAuthenticated} />
        </div>
        <div className="flex h-[calc(100vh-50px)] bg-gray-100 gap-3 relative">
          {/* Sidebar bên trái */}
          {isAuthenticated && (
            <div className="flex-shrink-0 h-full">
              <Sidebar isCollapsed={isCollapsed} />
            </div>
          )}

          {/* Nút toggle thu gọn/mở rộng Sidebar */}
          {isAuthenticated && (
            <div
              className={cn(
                'flex items-start absolute transition-all duration-300 top-8 bg-[#2D5BFF] rounded-full',
                !isCollapsed ? 'left-63' : 'left-18',
              )}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={handleToggle}
                    className="rounded-full p-1 hover:bg-blue-300 text-white transition-colors"
                    aria-label={isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
                    type="button"
                  >
                    {isCollapsed ? (
                      <ChevronRight size={20} />
                    ) : (
                      <ChevronLeft size={20} />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {isCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
                </TooltipContent>
              </Tooltip>
            </div>
          )}

          {/* Main content bên phải với PageLayout */}
          <div className="h-full overflow-y-auto bg-white flex-1 flex flex-col">
            <PageLayout className="flex-1 flex flex-col">
              <Outlet />
            </PageLayout>
          </div>
        </div>
      </div>
    )
  },
})
