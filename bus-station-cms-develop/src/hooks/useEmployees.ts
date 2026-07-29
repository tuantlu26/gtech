import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  CreateEmployeeRequest,
  Employee,
  GetEmployeesParams,
  UpdateEmployeeRequest,
} from '@/lib/employee-service'
import { employeeService } from '@/lib/employee-service'

// Query keys
const EMPLOYEE_KEYS = {
  all: ['employees'] as const,
  lists: () => [...EMPLOYEE_KEYS.all, 'list'] as const,
  list: (params: GetEmployeesParams) =>
    [...EMPLOYEE_KEYS.lists(), { params }] as const,
  details: () => [...EMPLOYEE_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...EMPLOYEE_KEYS.details(), id] as const,
}

// Hook to get all employees with filter, pagination
export function useEmployees(params: GetEmployeesParams = {}) {
  return useQuery({
    queryKey: EMPLOYEE_KEYS.list(params),
    queryFn: () => employeeService.getEmployees(params),
  })
}

// Hook to get a specific employee by ID (if needed)
export function useEmployeeById(employeeId: string) {
  return useQuery({
    queryKey: EMPLOYEE_KEYS.detail(employeeId),
    queryFn: () => employeeService.getEmployeeById(employeeId),
    enabled: !!employeeId,
    staleTime: 0, // Không cache, luôn lấy dữ liệu mới nhất
  })
}

// Hook to create a new employee
export function useCreateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateEmployeeRequest) => {
      console.log('🚀 ===== data:', data)
      return employeeService.createEmployee(data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all })
    },
  })
}

// Hook to update an employee
export function useUpdateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEmployeeRequest }) =>
      employeeService.updateEmployee(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all })
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.detail(id) })
    },
  })
}

// Hook to delete an employee
export function useDeleteEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => employeeService.deleteEmployee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all })
    },
  })
}

// Hook to activate an employee
export function useActivateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => employeeService.activateEmployee(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all })
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.detail(id) })
    },
  })
}

// Hook to deactivate an employee
export function useDeactivateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => employeeService.deactivateEmployee(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all })
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.detail(id) })
    },
  })
}

// Hook to assign a fleet to an employee
export function useAssignFleetToEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      employeeId,
      fleetIds,
    }: {
      employeeId: string
      fleetIds: Array<string>
    }) => {
      // Call the API to assign fleet to employee
      return await employeeService.assignFleetToEmployeeBulk(
        employeeId,
        fleetIds,
      )
    },
    onSuccess: (_, { employeeId }) => {
      // Invalidate employee detail and list queries
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.all })
      queryClient.invalidateQueries({
        queryKey: EMPLOYEE_KEYS.detail(employeeId),
      })
    },
  })
}

// Hook to get fleets assigned to an employee
export function useEmployeeAssignedFleets(employeeId: string) {
  return useQuery({
    queryKey: ['employee-assigned-fleets', employeeId],
    queryFn: async () => {
      // Sử dụng method public getAssignedFleets
      return await employeeService.getAssignedFleets(employeeId)
    },
    enabled: !!employeeId,
  })
}

// Hook đổi mật khẩu nhân viên
export function useChangeEmployeePassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: { newPassword: string }
    }) => {
      return await employeeService.changePassword(id, data)
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEE_KEYS.detail(id) })
    },
  })
}

// Hook cập nhật profile cá nhân
export function useUpdateEmployeeProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Employee>) =>
      employeeService.updateProfile(data),
    onSuccess: () => {
      // Invalidate user/employee detail nếu cần
      queryClient.invalidateQueries()
    },
  })
}

// Hook đổi mật khẩu profile cá nhân
export function useChangeProfilePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      employeeService.changeProfilePassword(data),
  })
}

// Hook lấy lịch sử đăng nhập của tài khoản hiện tại
export function useMyLoginHistory() {
  return useQuery({
    queryKey: ['my-login-history'],
    queryFn: () => employeeService.getMyLoginHistory(),
  })
}

// Combined hook for employee operations
export const useEmployeeOperations = () => {
  const createEmployeeMutation = useCreateEmployee()
  const updateEmployeeMutation = useUpdateEmployee()
  const deleteEmployeeMutation = useDeleteEmployee()
  const activateEmployeeMutation = useActivateEmployee()
  const deactivateEmployeeMutation = useDeactivateEmployee()

  return {
    createEmployee: createEmployeeMutation.mutate,
    updateEmployee: updateEmployeeMutation.mutate,
    deleteEmployee: deleteEmployeeMutation.mutate,
    activateEmployee: activateEmployeeMutation.mutate,
    deactivateEmployee: deactivateEmployeeMutation.mutate,
    isCreating: createEmployeeMutation.isPending,
    isUpdating: updateEmployeeMutation.isPending,
    isDeleting: deleteEmployeeMutation.isPending,
    isActivating: activateEmployeeMutation.isPending,
    isDeactivating: deactivateEmployeeMutation.isPending,
    createError: createEmployeeMutation.error,
    updateError: updateEmployeeMutation.error,
    deleteError: deleteEmployeeMutation.error,
    activateError: activateEmployeeMutation.error,
    deactivateError: deactivateEmployeeMutation.error,
  }
}
