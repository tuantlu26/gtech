import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { requireAuth } from '@/lib/auth-guards'

import {
  useAssignFleetToEmployee,
  useEmployeeAssignedFleets,
  useEmployeeById,
  useUpdateEmployee,
} from '@/hooks/useEmployees'
import { useFleets } from '@/hooks/useFleets'
import EmployeeDetailForm from '@/components/employees-detail/EmployeeDetailForm'

// Form type
interface EditEmployeeForm {
  fullName: string
  email: string
  isActive: boolean
  department_id: string | null
  fleetIds: Array<string>
}

const TABS = [
  'Thông tin cơ bản',
  // 'Thông tin riêng tư',
  // 'Quyền truy cập',
  // 'Lịch làm việc',
  // 'Nhóm so sánh khuôn mặt',
  // 'Bảo vệ di động',
  // '...',
]

const EditEmployeePage: React.FC = () => {
  const params = Route.useParams()
  const navigate = useNavigate()
  const [tab, setTab] = React.useState(0)
  const [isFormSubmitting, setIsFormSubmitting] = React.useState(false)

  // Đảm bảo employeeId luôn có giá trị để tránh hooks bị enable/disable
  const employeeId = params.employeeId || ''

  // Gọi TẤT CẢ hooks UNCONDITIONALLY - không phụ thuộc vào bất kỳ điều kiện nào
  const {
    data: employee,
    isLoading: isEmployeeLoading,
    isError: isEmployeeError,
  } = useEmployeeById(employeeId)
  const { data: assignedFleets, isLoading: isAssignedFleetsLoading } =
    useEmployeeAssignedFleets(employeeId)
  const { data: fleetsData, isLoading: isFleetsLoading } = useFleets()
  const updateEmployeeMutation = useUpdateEmployee()
  const assignFleetMutation = useAssignFleetToEmployee()

  const methods = useForm<EditEmployeeForm>({
    defaultValues: {
      fullName: '',
      email: '',
      isActive: true,
      department_id: null,
      fleetIds: [],
    },
  })

  const {
    handleSubmit,
    control,
    setValue,
    formState: { isSubmitting },
  } = methods

  const fleets = fleetsData?.fleets || []
  const formInitialized = React.useRef(false)

  // useEffect để initialize form
  useEffect(() => {
    if (employee && !formInitialized.current) {
      setValue('fullName', employee.fullName)
      setValue('email', employee.email)
      setValue('isActive', employee.isActive)
      setValue('department_id', employee.department_id || null)
      formInitialized.current = true
    }
  }, [employee, setValue])

  // useEffect để set fleetIds
  useEffect(() => {
    if (assignedFleets && formInitialized.current) {
      setValue(
        'fleetIds',
        assignedFleets.map((f) => f.id),
      )
    }
  }, [assignedFleets, setValue])

  // onSubmit handler
  const onSubmit = React.useCallback(
    async (data: EditEmployeeForm) => {
      if (
        !employee ||
        isFormSubmitting ||
        updateEmployeeMutation.isPending ||
        assignFleetMutation.isPending ||
        isSubmitting
      )
        return

      setIsFormSubmitting(true)

      try {
        const { fleetIds, ...updateData } = data

        await updateEmployeeMutation.mutateAsync({
          id: employee.id,
          data: updateData,
        })

        if (employee.role === 'retailer' && Array.isArray(fleetIds)) {
          const currentFleetIds = assignedFleets?.map((f) => f.id) || []
          const hasChanged =
            JSON.stringify(fleetIds.sort()) !==
            JSON.stringify(currentFleetIds.sort())

          if (hasChanged) {
            await assignFleetMutation.mutateAsync({
              employeeId: employee.id,
              fleetIds: fleetIds,
            })
          }
        }

        navigate({ to: '/person-management/employees' })
      } catch (err: any) {
        alert(err.message || 'Lỗi khi cập nhật nhân viên')
      } finally {
        setIsFormSubmitting(false)
      }
    },
    [
      employee,
      isFormSubmitting,
      updateEmployeeMutation,
      assignFleetMutation,
      assignedFleets,
      navigate,
      isSubmitting,
    ],
  )

  // Render logic - sau khi đã gọi TẤT CẢ hooks
  if (!employeeId) {
    return (
      <div className="p-8 text-center text-red-500">
        Không tìm thấy ID nhân viên.
      </div>
    )
  }

  if (isEmployeeLoading || isAssignedFleetsLoading) {
    return <div className="p-8 text-center">Đang tải dữ liệu nhân viên...</div>
  }

  if (isEmployeeError || !employee) {
    return (
      <div className="p-8 text-center text-red-500">
        Không tìm thấy nhân viên hoặc có lỗi xảy ra.
      </div>
    )
  }

  return (
    <div className="h-full w-full bg-[#F8F8F8] flex flex-col overflow-y-auto">
      {/* Header + Tabs */}
      <div className="w-full bg-white rounded-t-2xl border-b border-gray-100 px-4 pt-4">
        <div className="flex items-center gap-3 mb-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full p-2 cursor-pointer hover:text-white"
            onClick={() => navigate({ to: '/person-management/employees' })}
          >
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
              <path
                d="M15 19l-7-7 7-7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
          <h1 className="text-2xl font-extrabold text-[#181818]">
            {employee.fullName}
          </h1>
        </div>
        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-100">
          {TABS.map((t, i) => (
            <button
              key={t}
              className={`px-4 py-2 text-sm font-semibold cursor-pointer border-b-2 transition-all ${tab === i ? 'border-blue-600 text-[#181818]' : 'border-transparent text-[#5C5C5C] hover:text-[#181818]'}`}
              onClick={() => setTab(i)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {/* Content */}
      <div className="w-full bg-white rounded-b-2xl py-4 flex-1 flex flex-col h-full">
        {tab === 0 && (
          <EmployeeDetailForm
            methods={methods}
            handleSubmit={handleSubmit}
            onSubmit={onSubmit}
            control={control}
            employee={employee}
            fleets={fleets}
            isFleetsLoading={isFleetsLoading}
            isAssignedFleetsLoading={isAssignedFleetsLoading}
            isSubmitting={isSubmitting}
            isFormSubmitting={isFormSubmitting}
            updateEmployeeMutation={updateEmployeeMutation}
            assignFleetMutation={assignFleetMutation}
            navigate={navigate}
          />
        )}
        {/* Các tab khác chỉ là placeholder */}
        {tab !== 0 && (
          <div className="text-center text-gray-400 py-20 text-lg">
            Tính năng đang phát triển...
          </div>
        )}
      </div>
    </div>
  )
}

export const Route = createFileRoute(
  '/person-management/employees/$employeeId',
)({
  beforeLoad: requireAuth,
  component: EditEmployeePage,
})
