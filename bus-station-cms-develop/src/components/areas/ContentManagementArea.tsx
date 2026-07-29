import React, { useCallback, useState } from 'react'
import CameraManagementArea from './CameraManagementArea'
import DoorManagementArea from './DoorManagementArea'
import type { CategoryType } from '@/mock-store/types'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { categoryConfigs } from '@/mock-store'

interface ContentManagementAreaProps {
  selectedAreaId: string | null
}

const ContentManagementArea: React.FC<ContentManagementAreaProps> = ({
  selectedAreaId,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryType>('camera')
  const [searchTerm, setSearchTerm] = useState('')
  const [totalCameras, setTotalCameras] = useState(0)

  // Memoize the total change handler
  const handleTotalChange = useCallback((total: number) => {
    setTotalCameras(total)
  }, [])

  const handleCategoryChange = useCallback((category: string) => {
    setActiveCategory(category as CategoryType)
    setSearchTerm('')
  }, [])

  return (
    <div className="flex h-full">
      <Tabs
        value={activeCategory}
        onValueChange={handleCategoryChange}
        className="flex flex-col w-full"
      >
        {/* Custom Tabs underline */}
        <div
          className="flex flex-row gap-2 mb-3 px-1 w-fit rounded-t-lg"
          style={{ paddingBottom: 0 }}
        >
          {categoryConfigs.map((category) => {
            const Icon = category.icon
            const isActive = activeCategory === category.key
            return (
              <button
                key={category.key}
                type="button"
                onClick={() => handleCategoryChange(category.key)}
                className={`cursor-pointer flex items-center gap-2 px-4 py-2 font-bold font-mulish text-[14px] bg-transparent relative min-w-[120px] justify-center rounded-lg transition-colors duration-150 ${isActive ? 'text-[#2D5BFF]' : 'text-[#5C5C5C]'} `}
                style={{ borderRadius: 8 }}
              >
                <Icon className="h-4 w-4 mr-1" />
                <span className="mr-2">{category.label}</span>
                <span className="inline-flex items-center justify-center px-2 py-0.5 bg-[#FF7F37] text-white text-xs font-bold rounded min-w-[28px] h-5">
                  {totalCameras}
                </span>
                {/* underline */}
                {isActive && (
                  <span
                    className="absolute left-2 right-2 -bottom-0 h-0.5 rounded bg-[#2D5BFF]"
                    style={{ borderRadius: 2 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-auto">
          <TabsContent value="door" className="h-full mt-0 p-0 overflow-hidden">
            <DoorManagementArea
              selectedAreaId={selectedAreaId}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          </TabsContent>
          <TabsContent
            value="camera"
            className="h-full mt-0 p-0 overflow-hidden"
          >
            <CameraManagementArea
              selectedAreaId={selectedAreaId}
              setSearchTerm={setSearchTerm}
              onTotalChange={handleTotalChange}
            />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}

export default React.memo(ContentManagementArea)
