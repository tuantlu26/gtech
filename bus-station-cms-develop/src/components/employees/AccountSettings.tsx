import React from 'react'
import { Button } from '../ui/button'
import { Clock, KeyRound } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import {
  useEmployeeById,
  useUpdateEmployeeProfile,
  useChangeProfilePassword,
  useMyLoginHistory,
} from '@/hooks/useEmployees'
import EditProfileDialog from './EditProfileDialog'
import ChangePasswordDialog from './ChangePasswordDialog'

// UI Thiết lập tài khoản giống Figma, lấy data từ API
const AccountSettings: React.FC = () => {
  const { user } = useAuth()
  const userId = user?.id
  const { data: employee, isLoading } = useEmployeeById(userId || '')
  const [openEdit, setOpenEdit] = React.useState(false)
  const updateProfile = useUpdateEmployeeProfile()
  const [openChangePassword, setOpenChangePassword] = React.useState(false)
  const changePassword = useChangeProfilePassword()
  const { data: loginHistory, isLoading: isLoginHistoryLoading } =
    useMyLoginHistory()

  function formatLoginTime(date: string | Date | undefined): string {
    if (!date) return '---'
    const d = typeof date === 'string' ? new Date(date) : date
    if (isNaN(d.getTime())) return '---'
    return (
      d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) +
      ' - ' +
      d.toLocaleDateString('vi-VN')
    )
  }

  if (!userId) return null
  if (isLoading) return <div>Đang tải...</div>
  if (!employee) return <div>Không tìm thấy thông tin tài khoản.</div>

  // Hiển thị lịch sử đăng nhập: lấy 5 giá trị đầu tiên từ loginHistory.data (nếu có)
  if (isLoginHistoryLoading) {
    return <p className="text-gray-500 text-sm">Đang tải...</p>
  }

  // Hiển thị lịch sử đăng nhập: lấy 5 giá trị đầu tiên từ loginHistory.data (nếu có)
  let loginHistoryContent: React.ReactNode = (
    <div className="text-gray-500 text-sm">Chưa có lịch sử đăng nhập</div>
  )
  if (
    loginHistory &&
    typeof loginHistory === 'object' &&
    'data' in loginHistory &&
    Array.isArray((loginHistory as any).data) &&
    (loginHistory as any).data.length > 0
  ) {
    loginHistoryContent = (loginHistory as any).data
      .slice(0, 5)
      .map((history: any) => (
        <div key={history.id} className="text-gray-700 text-sm">
          {(history.browser || history.userAgent || 'Thiết bị không xác định') +
            ' · ' +
            formatLoginTime(history.loginTime)}
        </div>
      ))
  }

  return (
    <div className="w-full p-5 pb-8">
      <EditProfileDialog
        open={openEdit}
        onOpenChange={setOpenEdit}
        employee={employee}
        onSave={(data) => {
          updateProfile.mutate(data, {
            onSuccess: () => setOpenEdit(false),
          })
        }}
      />
      <ChangePasswordDialog
        open={openChangePassword}
        onOpenChange={setOpenChangePassword}
        onSave={(data) => {
          changePassword.mutate(data, {
            onSuccess: () => setOpenChangePassword(false),
          })
        }}
      />
      {/* Tiêu đề */}
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Thiết lập tài khoản
      </h1>

      {/* Thông tin tài khoản */}
      <div className="bg-white rounded-xl border p-6 mb-2 flex flex-col gap-4">
        <div className="flex justify-between items-center mb-4">
          <span className="font-semibold text-lg">Thông tin tài khoản</span>
          <Button
            variant="secondary"
            className="font-semibold text-base px-6 py-2 bg-[#EEF2FF] text-[#3B5FFF] hover:bg-[#dbeafe]"
            onClick={() => setOpenEdit(true)}
          >
            Chỉnh sửa
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <div className="text-gray-500 text-sm mb-1">Tên hiển thị</div>
            <div className="font-semibold text-base">
              {employee.fullName ?? '-'}
            </div>
          </div>
          <div>
            <div className="text-gray-500 text-sm mb-1">Tên đăng nhập</div>
            <div className="font-semibold text-base">
              {employee.email ?? '-'}
            </div>
          </div>
          <div>
            <div className="text-gray-500 text-sm mb-1">Vai trò</div>
            <div className="font-semibold uppercase text-base">
              {employee.role ?? '-'}
            </div>
          </div>
          <div>
            <div className="text-gray-500 text-sm mb-1">Điện thoại</div>
            <div className="font-semibold text-base">
              {typeof employee.phoneNumber === 'string' &&
              employee.phoneNumber.trim() !== ''
                ? employee.phoneNumber
                : '-'}
            </div>
          </div>
          <div>
            <div className="text-gray-500 text-sm mb-1">Email</div>
            <div className="font-semibold text-base">
              {employee.email ?? 'Chưa có'}
            </div>
          </div>
        </div>
      </div>

      {/* Đăng nhập và bảo mật */}
      <div className="bg-white border rounded-xl p-6 mb-4 flex flex-col gap-4">
        <span className="font-semibold text-lg mb-2">Đăng nhập và bảo mật</span>
        {/* Mật khẩu */}
        <div className="flex items-center justify-between py-3 border-b">
          <div className="flex items-center gap-3">
            <KeyRound className="text-gray-700" />
            <div>
              <div className="font-semibold">Mật khẩu</div>
              <div className="text-gray-500 text-sm">
                Sử dụng mật khẩu mạnh và thay đổi định kỳ 6 tháng/lần
              </div>
            </div>
          </div>
          <Button
            variant="secondary"
            className="font-semibold text-base px-6 py-2 bg-[#EEF2FF] text-[#3B5FFF] hover:bg-[#dbeafe]"
            onClick={() => setOpenChangePassword(true)}
          >
            Đổi mật khẩu
          </Button>
        </div>
        {/* Lịch sử đăng nhập */}
        <div className="py-3">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="text-gray-700" />
            <span className="font-semibold">Lịch sử đăng nhập</span>
          </div>
          <div className="ml-7 flex flex-col gap-1">
            {Array.isArray(loginHistoryContent) ? (
              loginHistoryContent.length > 0 ? (
                <>{loginHistoryContent}</>
              ) : (
                <div className="text-gray-500 text-sm">
                  Chưa có lịch sử đăng nhập
                </div>
              )
            ) : (
              loginHistoryContent
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountSettings
