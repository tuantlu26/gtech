import React, { useCallback, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { TypedDataTable } from './TableWrapper'
import {
  getOnlineDeviceActions,
  onlineDevicesColumns,
} from './OnlineDevicesColumns'
import type { OnlineDevice } from '@/types/encoding-device.types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface OnlineDevicesTableProps {
  devices: Array<OnlineDevice>
  loading?: boolean
  refreshing?: boolean
  onRefresh?: () => void
  onAddDevice?: (device: OnlineDevice, deviceName: string) => void
  // Collapse props
  isCollapsed?: boolean
}

const OnlineDevicesTable: React.FC<OnlineDevicesTableProps> = React.memo(
  ({
    devices,
    loading = false,
    // refreshing = false,
    // onRefresh,
    onAddDevice,
    isCollapsed = false,
  }) => {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedNetwork, setSelectedNetwork] = useState('Server Network(2)')
    const [selectedProtocol, setSelectedProtocol] = useState(
      'Hikvision Private Protocol(0)',
    )
    const [showAddedDevices] = useState(false)
    const [showAddDeviceDialog, setShowAddDeviceDialog] = useState(false)
    const [selectedDevice, setSelectedDevice] = useState<OnlineDevice | null>(
      null,
    )
    const [deviceName, setDeviceName] = useState('')

    // Xử lý tìm kiếm và filter
    const filteredDevices = useMemo(() => {
      const filtered = devices.filter((device) => {
        const matchesSearch =
          !searchQuery ||
          device.deviceAddress
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          device.serialNo.toLowerCase().includes(searchQuery.toLowerCase())

        const matchesShowAdded = showAddedDevices || !device.added

        return matchesSearch && matchesShowAdded
      })

      return filtered
    }, [devices, searchQuery, showAddedDevices])

    // Xử lý thêm thiết bị
    const handleAddClick = useCallback((device: OnlineDevice) => {
      setSelectedDevice(device)
      setDeviceName('')
      setShowAddDeviceDialog(true)
    }, [])

    const handleAddConfirm = useCallback(() => {
      if (selectedDevice && deviceName.trim() && onAddDevice) {
        onAddDevice(selectedDevice, deviceName.trim())
        setShowAddDeviceDialog(false)
        setSelectedDevice(null)
        setDeviceName('')
      }
    }, [selectedDevice, deviceName, onAddDevice])

    const handleAddCancel = useCallback(() => {
      setShowAddDeviceDialog(false)
      setSelectedDevice(null)
      setDeviceName('')
    }, [])

    // Tạo actions cho từng device
    const getRowActions = useCallback(
      (device: OnlineDevice) => {
        if (!onAddDevice) return []
        return getOnlineDeviceActions(handleAddClick)(device)
      },
      [onAddDevice, handleAddClick],
    )

    // Tạo empty message
    const getEmptyMessage = useCallback(() => {
      if (devices.length === 0) {
        return 'Không có dữ liệu. Nhấn "Làm mới tất cả" để quét thiết bị trong mạng'
      }
      return 'Không tìm thấy thiết bị phù hợp'
    }, [devices.length])

    if (loading) {
      return (
        <Card>
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Đang tải thiết bị online...</p>
          </CardContent>
        </Card>
      )
    }

    return (
      <>
        {/* Content - ẩn hoàn toàn khi collapsed */}
        {!isCollapsed && (
          <div className="relative h-full flex flex-col bg-white">
            {/* Header */}
            <CardHeader className="py-3 flex-shrink-0">
              <div className="flex items-center justify-between mb-4">
                <CardTitle className="text-lg font-semibold">
                  Thiết bị Online
                </CardTitle>
              </div>

              {/* Filters */}
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor="network-select"
                    className="text-sm font-medium"
                  >
                    Server Network:
                  </Label>
                  <Select
                    value={selectedNetwork}
                    onValueChange={setSelectedNetwork}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Server Network(2)">
                        Server Network(2)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Label
                    htmlFor="protocol-select"
                    className="text-sm font-medium"
                  >
                    Protocol:
                  </Label>
                  <Select
                    value={selectedProtocol}
                    onValueChange={setSelectedProtocol}
                  >
                    <SelectTrigger className="w-60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Hikvision Private Protocol(0)">
                        Hikvision Private Protocol(0)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    Kích hoạt
                  </Button>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="IP Address/Serial No."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
              </div>
            </CardHeader>

            {/* Table Container - đảm bảo có thể scroll */}
            <div className="flex-1 min-h-0 pb-6">
              <TypedDataTable
                data={filteredDevices}
                columns={onlineDevicesColumns}
                isLoading={loading}
                emptyMessage={getEmptyMessage()}
                enableSelection={true}
                rowActions={onAddDevice ? getRowActions : undefined}
                getRowId={(device) =>
                  `${device.deviceAddress}-${device.serialNo}`
                }
                pagination={{
                  current: 1,
                  total: filteredDevices.length,
                  pageSize: 100,
                  onPageChange: () => {},
                  showTotal: true,
                }}
              />
            </div>
          </div>
        )}

        {/* Add Device Dialog */}
        <Dialog
          open={showAddDeviceDialog}
          onOpenChange={setShowAddDeviceDialog}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Thêm thiết bị từ danh sách Online</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Địa chỉ thiết bị</Label>
                <Input value={selectedDevice?.deviceAddress || ''} disabled />
              </div>

              <div className="space-y-2">
                <Label>Số Serial</Label>
                <Input value={selectedDevice?.serialNo || ''} disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="device-name">
                  Tên thiết bị <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="device-name"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="Nhập tên thiết bị"
                  autoFocus
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleAddCancel}>
                Hủy
              </Button>
              <Button
                onClick={handleAddConfirm}
                disabled={!deviceName.trim()}
                className="bg-red-600 hover:bg-red-700"
              >
                Thêm thiết bị
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    )
  },
)

OnlineDevicesTable.displayName = 'OnlineDevicesTable'

export default OnlineDevicesTable
