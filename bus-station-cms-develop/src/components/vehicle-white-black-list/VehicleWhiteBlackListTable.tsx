import React from 'react'
import { Badge } from '@/components/ui/badge'
// TODO: import data và các component cần thiết

const mockData = [
  { id: 1, plate: '30A-12345', status: 'active', type: 'Trắng' },
  { id: 2, plate: '29B-67890', status: 'inactive', type: 'Đen' },
]

const VehicleWhiteBlackListTable: React.FC = () => {
  return (
    <table className="min-w-full bg-white border rounded-lg">
      <thead>
        <tr>
          <th className="px-4 py-2">Biển số</th>
          <th className="px-4 py-2">Loại</th>
          <th className="px-4 py-2">Trạng thái</th>
        </tr>
      </thead>
      <tbody>
        {mockData.map((row) => (
          <tr key={row.id} className="border-t">
            <td className="px-4 py-2 font-semibold">{row.plate}</td>
            <td className="px-4 py-2">{row.type}</td>
            <td className="px-4 py-2">
              <Badge variant={row.status === 'active' ? 'default' : 'outline'}>
                {row.status === 'active' ? 'Hoạt động' : 'Không hoạt động'}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default VehicleWhiteBlackListTable
