import React from 'react'
import { ChevronDown } from 'lucide-react'
import { LogoIcon, NotificationIcon } from '@/components/ui/icons'
import NotificationPopup from './NotificationPopup'
import UserMenu from './UserMenu'
import { useAuth } from '@/hooks/useAuth'

// AppHeader: Header theo đúng UI Figma GTECH
const AppHeader: React.FC<{ isAuthenticated: boolean }> = ({
  isAuthenticated,
}) => {
  const { user } = useAuth()
  const [showNoti, setShowNoti] = React.useState(false)

  return (
    <header className="w-full h-[50px] flex items-center justify-between px-5 bg-[#2D5BFF]">
      {/* Logo GTECH bên trái */}
      <div className="flex items-center overflow-hidden">
        <LogoIcon />
      </div>
      {/* Tiêu đề căn giữa */}
      <div className="flex-1 flex justify-center">
        <span className="text-white font-bold text-[16px] uppercase font-mulish tracking-wide">
          hệ thống vận hành bến xe
        </span>
      </div>
      {/* User bên phải */}
      <div className="flex items-center gap-4 min-w-[90px] justify-end">
        {isAuthenticated && (
          <>
            <button onClick={() => setShowNoti((v) => !v)} className="relative">
              <NotificationIcon />
            </button>
            {showNoti && (
              <NotificationPopup onClose={() => setShowNoti(false)} />
            )}
            <UserMenu
              trigger={
                <div className="flex items-center gap-1 cursor-pointer select-none">
                  <p className="text-white font-bold text-[14px] font-mulish">
                    {user?.fullName}
                  </p>
                  <ChevronDown className="w-4 h-4 text-white" />
                </div>
              }
            />
          </>
        )}
      </div>
    </header>
  )
}

export default AppHeader
