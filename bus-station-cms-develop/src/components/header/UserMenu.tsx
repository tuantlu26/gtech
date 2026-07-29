import React from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { SettingsIcon } from '../ui/icons'
import { LogOut, User } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useNavigate } from '@tanstack/react-router'

// UserMenu: popup menu tài khoản, thiết lập, đăng xuất
const UserMenu: React.FC<{ trigger: React.ReactNode }> = ({ trigger }) => {
  const { logout } = useAuth()
  const navigate = useNavigate()
  // Hàm xử lý logout
  const handleLogout = () => {
    logout()
    window.location.href = '/login'
  }
  return (
    <DropdownMenu>
      {/* Trigger là node truyền vào (ví dụ: avatar, tên Admin) */}
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-[180px] border shadow-lg bg-white"
      >
        {/* Tài khoản */}
        <DropdownMenuItem
          onClick={() => navigate({ to: '/account-settings' })}
          className="gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 cursor-pointer"
        >
          <User />
          <span className="text-[15px]">Tài khoản</span>
        </DropdownMenuItem>
        {/* Thiết lập */}
        <DropdownMenuItem
          onClick={() => navigate({ to: '/settings' })}
          className="gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 cursor-pointer"
        >
          <SettingsIcon />
          <span className="text-[15px]">Thiết lập</span>
        </DropdownMenuItem>
        {/* Đăng xuất */}
        <DropdownMenuItem
          onClick={handleLogout}
          className="gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 cursor-pointer"
        >
          <LogOut className="h-5 w-5" />
          <span className="text-[15px]">Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default React.memo(UserMenu)
