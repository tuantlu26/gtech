import { createFileRoute } from '@tanstack/react-router'
import VehicleWhiteBlackListPage from '@/components/vehicle-white-black-list/VehicleWhiteBlackListPage'

export const Route = createFileRoute('/diary/vehicle-white-black-list/')({
  component: VehicleWhiteBlackListPage,
})
