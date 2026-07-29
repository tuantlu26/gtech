import { createFileRoute } from '@tanstack/react-router'
import { requireAuth } from '@/lib/auth-guards'

export const Route = createFileRoute(
  '/device-management/entrance-exit-terminal',
)({
  beforeLoad: requireAuth,
  component: EntranceExitTerminalPage,
})

export default function EntranceExitTerminalPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Quản lý Thiết bị Vào/Ra</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600">
          Trang quản lý thiết bị vào/ra (đang phát triển)
        </p>
      </div>
    </div>
  )
}
