import { createFileRoute } from '@tanstack/react-router'
import React from 'react'

const SettingsPage: React.FC = () => {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Thiết lập</h1>
      <div className="text-gray-600">Trang thiết lập đang phát triển...</div>
    </div>
  )
}

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})
