import { createFileRoute } from '@tanstack/react-router'
import { LanesManagement } from '@/components/lanes/LanesManagement'

export const Route = createFileRoute('/identity-management/lanes')({
  component: LanesManagement,
})
