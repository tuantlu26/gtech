import { createFileRoute } from '@tanstack/react-router'
import WhiteBlackListPage from '@/components/white-black-list/WhiteBlackListPage'

export const Route = createFileRoute('/diary/white-black-list/')({
  component: WhiteBlackListPage,
})
