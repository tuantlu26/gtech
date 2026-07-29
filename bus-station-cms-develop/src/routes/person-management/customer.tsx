import { createFileRoute } from '@tanstack/react-router'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/person-management/customer')({
  beforeLoad: requireAuth,
  component: CustomerPage,
})

export default function CustomerPage() {
  return <div>Trang quản lý khách hàng (đang phát triển)</div>
}
