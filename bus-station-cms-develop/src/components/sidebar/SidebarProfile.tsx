import { User } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export function SidebarProfile() {
  const { user } = useAuth()

  return (
    <div className="flex items-center gap-3 h-15.5">
      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-md">
        <User className="h-5 w-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-normal text-gray-500 leading-4">
          {user?.role || 'Nhân viên quản lý'}
        </p>
        <p className="text-sm font-bold text-gray-900 leading-5 truncate">
          {user?.fullName || 'Thu Lan'}
        </p>
      </div>
    </div>
  )
}
