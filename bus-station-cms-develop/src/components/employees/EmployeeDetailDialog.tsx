import React from 'react'
import { Calendar, CheckCircle, Mail, User, XCircle } from 'lucide-react'
import type { Employee } from '@/lib/employee-service'
import { CustomModal } from '@/components/ui/custom-modal'
import { Badge } from '@/components/ui/badge'
// import EmployeeCardInfo from '@/components/employees/EmployeeCardInfo'

interface EmployeeDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: Employee | null
}

export const EmployeeDetailDialog: React.FC<EmployeeDetailDialogProps> = ({
  open,
  onOpenChange,
  employee,
}) => {
  if (!employee) return null

  return (
    <CustomModal
      isOpen={open}
      onClose={() => onOpenChange(false)}
      title="Chi tiết nhân viên"
      className="max-w-lg"
      contentClassName="bg-gray-50"
    >
      <div className="space-y-6 p-4">
        <div className="text-lg font-semibold flex items-center gap-2 mb-2">
          <User className="h-5 w-5 text-blue-600" />
          {employee.fullName}
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div className="text-gray-500">Mã nhân viên:</div>
          <div className="font-medium">{employee.employeeId}</div>

          <div className="text-gray-500">Email:</div>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-gray-400" />
            {employee.email}
          </div>

          <div className="text-gray-500">Trạng thái:</div>
          <div>
            <Badge variant={employee.isActive ? 'default' : 'secondary'}>
              {employee.isActive ? (
                <span className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-green-500" /> Đang hoạt
                  động
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <XCircle className="h-4 w-4 text-gray-400" /> Ngừng hoạt động
                </span>
              )}
            </Badge>
          </div>

          <div className="text-gray-500">Ngày tạo:</div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            {new Date(employee.createdAt).toLocaleDateString('vi-VN')}
          </div>

          <div className="text-gray-500">Cập nhật:</div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            {new Date(employee.updatedAt).toLocaleDateString('vi-VN')}
          </div>
        </div>
      </div>
    </CustomModal>
  )
}
