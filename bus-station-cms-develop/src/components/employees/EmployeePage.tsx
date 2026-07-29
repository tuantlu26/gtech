import React, { useCallback, useState } from 'react'
import EmployeeSidebar from '@/components/employees/EmployeeSidebar'
import ContentManagementEmployee from '@/components/employees/ContentManagementEmployee'

const EmployeePage: React.FC = () => {
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<
    string | null
  >(null)

  const handleDepartmentSelect = useCallback((departmentId: string | null) => {
    setSelectedDepartmentId(departmentId)
  }, [])

  return (
    <div className="h-full bg-white space-y-3 p-5 flex flex-col">
      <h1 className="text-2xl font-extrabold text-gray-900">Quản lý người</h1>
      <div className="flex h-[calc(100vh-182px)] gap-4 w-full">
        {/* Cột sidebar phòng ban */}
        <div className="min-w-[270px] h-full">
          <EmployeeSidebar
            onDepartmentSelect={handleDepartmentSelect}
            selectedDepartmentId={selectedDepartmentId}
          />
        </div>

        {/* Cột content chính */}
        <div className="flex w-full h-full overflow-hidden">
          <ContentManagementEmployee
            selectedDepartmentId={selectedDepartmentId}
            // setSelectedDepartmentId={setSelectedDepartmentId}
          />
        </div>
      </div>
    </div>
  )
}

export default React.memo(EmployeePage)
