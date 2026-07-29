import { createFileRoute } from '@tanstack/react-router'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute('/device-management/smart-wall')({
  beforeLoad: requireAuth,
  component: SmartWallPage,
})

export default function SmartWallPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Quản lý Tường Thông minh</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600">
          Trang quản lý tường thông minh (đang phát triển)
        </p>
      </div>
    </div>
  )
}
