import VehicleWhiteBlackListDetailPage from '@/components/vehicle-white-black-list/VehicleWhiteBlackListDetailPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/diary/vehicle-white-black-list/$vehicleWhiteBlackListId',
)({
  component: VehicleWhiteBlackListDetailPage,
})
