import React from 'react'
import { Outlet } from '@tanstack/react-router'

export const ProtectedLayout: React.FC = () => {
  return (
    <div className="flex h-screen">
      {/* Sidebar */}

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Main content */}
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
