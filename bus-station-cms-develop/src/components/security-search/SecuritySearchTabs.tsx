import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useState } from 'react'
import SearchTabContent from '@/components/security-search/SearchTabContent'
import SavedFiltersTabContent from '@/components/security-search/SavedFiltersTabContent'

export default function SecuritySearchTabs() {
  // State cho các hành vi đã chọn ở tab 1
  const [selectedBehaviors, setSelectedBehaviors] = useState<string[]>([
    'Đám đông',
    'Vùng cấm',
    'Cảnh báo khói cháy',
  ])
  const [selectedFilterId, setSelectedFilterId] = useState<string>('')

  return (
    <Tabs
      defaultValue="search"
      className="w-1/4 bg-white rounded-lg border p-0 h-[calc(100vh-150px)] flex flex-col"
    >
      <TabsList className="w-full flex justify-between px-2 pb-0 bg-white">
        <TabsTrigger
          value="search"
          className="flex-1 data-[state=active]:border-b-2 data-[state=active]:bg-white data-[state=active]:border-b-primary border-b border-transparent"
        >
          Tìm kiếm
        </TabsTrigger>
        <TabsTrigger
          value="saved"
          className="flex-1 data-[state=active]:border-b-2 data-[state=active]:bg-white data-[state=active]:border-b-primary border-b border-transparent"
        >
          Lưu bộ lọc
        </TabsTrigger>
      </TabsList>
      <TabsContent value="search" className="flex-1 px-2">
        <SearchTabContent
          selectedBehaviors={selectedBehaviors}
          setSelectedBehaviors={setSelectedBehaviors}
        />
      </TabsContent>
      <TabsContent value="saved" className="flex-1 pt-2">
        <SavedFiltersTabContent
          selectedFilterId={selectedFilterId}
          setSelectedFilterId={setSelectedFilterId}
        />
      </TabsContent>
    </Tabs>
  )
}
