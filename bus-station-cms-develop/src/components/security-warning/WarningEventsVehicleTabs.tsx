import React from 'react'
import { Tabs, TabsContent } from '@/components/ui/tabs'

interface WarningEventsVehicleTabsProps {
  selectedVehicleType: number
  onVehicleTypeChange: (vehicleType: number) => void
  children: React.ReactNode
}

/**
 * Component tabs cho vehicle types trong warning events
 */
export const WarningEventsVehicleTabs = React.memo(
  ({
    selectedVehicleType,
    onVehicleTypeChange,
    children,
  }: WarningEventsVehicleTabsProps) => {
    return (
      <Tabs
        value={selectedVehicleType.toString()}
        onValueChange={(value) => onVehicleTypeChange(parseInt(value))}
      >
        <TabsContent
          value={selectedVehicleType.toString()}
          className="space-y-6"
        >
          {children}
        </TabsContent>
      </Tabs>
    )
  },
)

WarningEventsVehicleTabs.displayName = 'WarningEventsVehicleTabs'
