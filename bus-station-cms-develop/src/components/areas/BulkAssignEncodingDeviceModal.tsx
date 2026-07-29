import React from 'react'
import type { EncodingDevice } from '@/types/encoding-device.types'
import { useEncodingDevices } from '@/hooks/useEncodingDevices'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

interface BulkAssignEncodingDeviceModalProps {
  isOpen: boolean
  onClose: () => void
  onAssign: (encodingDeviceId: string) => void
  isLoading?: boolean
}

const BulkAssignEncodingDeviceModal: React.FC<
  BulkAssignEncodingDeviceModalProps
> = ({ isOpen, onClose, onAssign, isLoading = false }) => {
  const { data } = useEncodingDevices()
  const encodingDevices = data?.data || []
  const [selectedDeviceId, setSelectedDeviceId] = React.useState<string | null>(
    null,
  )
  const [searchTerm, setSearchTerm] = React.useState('')

  // Reset selection when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSelectedDeviceId(null)
      setSearchTerm('')
    }
  }, [isOpen])

  const handleAssign = () => {
    if (selectedDeviceId) {
      onAssign(selectedDeviceId)
    }
  }

  // Filter devices based on search term
  const filteredDevices = React.useMemo(() => {
    if (!searchTerm) return encodingDevices
    const term = searchTerm.toLowerCase()
    return encodingDevices.filter(
      (device) =>
        device.device_name.toLowerCase().includes(term) ||
        device.device_address.toLowerCase().includes(term),
    )
  }, [encodingDevices, searchTerm])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Chọn thiết bị mã hoá để gán camera</DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {/* Search input */}
          <div className="flex items-center space-x-2">
            <Input
              placeholder="Tìm kiếm thiết bị..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          {/* Devices table */}
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]"></TableHead>
                  <TableHead>Tên thiết bị</TableHead>
                  <TableHead>Địa chỉ</TableHead>
                  <TableHead>Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDevices.map((device: EncodingDevice) => (
                  <TableRow key={device.id}>
                    <TableCell>
                      <RadioGroup
                        value={selectedDeviceId || ''}
                        onValueChange={setSelectedDeviceId}
                      >
                        <RadioGroupItem value={device.id} id={device.id} />
                      </RadioGroup>
                    </TableCell>
                    <TableCell>
                      <Label htmlFor={device.id} className="cursor-pointer">
                        {device.device_name}
                      </Label>
                    </TableCell>
                    <TableCell>{device.device_address}</TableCell>
                    <TableCell>
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          device.is_connected
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {device.is_connected ? 'Kết nối' : 'Mất kết nối'}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredDevices.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-4 text-gray-500"
                    >
                      Không tìm thấy thiết bị nào
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Huỷ
          </Button>
          <Button
            onClick={handleAssign}
            disabled={!selectedDeviceId || isLoading}
          >
            {isLoading ? 'Đang xử lý...' : 'Xác nhận'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default React.memo(BulkAssignEncodingDeviceModal)
