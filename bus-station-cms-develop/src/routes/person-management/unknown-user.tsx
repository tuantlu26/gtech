import { createFileRoute } from '@tanstack/react-router'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/person-management/unknown-user')({
  beforeLoad: requireAuth,
  component: UnknownUserPage,
})

export default function UnknownUserPage() {
  return <div>Trang quản lý người không xác định (đang phát triển)</div>
}
