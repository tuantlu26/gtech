import { createFileRoute } from '@tanstack/react-router'
import EmployeePage from '@/components/employees/EmployeePage'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/person-management/employees/')({
  beforeLoad: requireAuth,
  component: EmployeePage,
})
