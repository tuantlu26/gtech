import React, { useState } from 'react'
import { CAMERA_TYPE_OPTIONS } from './camera-management/types'
import CameraTable from './camera-management/CameraTable'
import type { CameraType } from './camera-management/types'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface CameraManagementAreaProps {
  selectedAreaId: string | null
  setSearchTerm: (term: string) => void
  showApplyButton?: boolean
  onTotalChange?: (total: number) => void
}

const CameraManagementArea: React.FC<CameraManagementAreaProps> = ({
  selectedAreaId,
  setSearchTerm,
  onTotalChange,
}) => {
  const [activeTab, setActiveTab] = useState<CameraType>('normal_camera')

  return (
    <div className="h-full flex flex-col">
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as CameraType)}
        className="flex-1 flex flex-col"
      >
        <TabsList className="flex w-full min-h-min">
          {CAMERA_TYPE_OPTIONS.map((option) => (
            <TabsTrigger
              key={option.value}
              value={option.value}
              className="cursor-pointer rounded-lg h-min"
            >
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {CAMERA_TYPE_OPTIONS.map((option) => (
          <TabsContent
            key={option.value}
            value={option.value}
            className="flex-1 flex flex-col"
          >
            <CameraTable
              selectedAreaId={selectedAreaId}
              setSearchTerm={setSearchTerm}
              cameraType={option.value}
              onTotalChange={onTotalChange}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export default React.memo(CameraManagementArea)
