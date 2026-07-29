import React from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { createFileRoute } from '@tanstack/react-router'
import ViolationInfoTab from '@/components/security-warning/ViolationInfoTab'
import ViolationImagesTab from '@/components/security-warning/ViolationImagesTab'

const ViolationDetailPage = () => {
  // Lấy param từ router đúng chuẩn TanStack Router
  const navigate = useNavigate()
  // const securityWarningId = '' // TODO: Lấy id từ router param nếu cần
  const [tab, setTab] = React.useState('info')

  return (
    <div className="p-6 w-full h-full overflow-y-auto ">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate({ to: '/security-warning' })}
        >
          <span className="text-lg">&#8592;</span>
        </Button>
        <span className="font-semibold text-lg">Chi tiết sự kiện</span>
        <span className="ml-4 px-2 py-1 rounded bg-gray-100 text-sm">
          Camera 5
        </span>
      </div>
      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="mt-2">
        <TabsList className="mb-4">
          <TabsTrigger value="info">Thông tin vi phạm</TabsTrigger>
          <TabsTrigger value="images">Hình ảnh vi phạm</TabsTrigger>
        </TabsList>
        <div className="flex gap-6">
          {/* Main content */}
          <div className="flex-1">
            <TabsContent value="info">
              <ViolationInfoTab />
            </TabsContent>
            <TabsContent value="images">
              <ViolationImagesTab />
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  )
}

export const Route = createFileRoute('/security-warning/$securityWarningId')({
  component: ViolationDetailPage,
})
