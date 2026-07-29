import { TicketIcon, Users, WrenchIcon } from 'lucide-react'
import type { MenuItem } from '@/components/header/types'
import Icon from '@/components/icon'
import {
  AiMonitoringIcon,
  CCTVIcon,
  VehicleIcon,
  WarringIcon,
} from '@/components/ui/icons'

// Menu items với cấu trúc mới theo design Figma - chỉ có 2 level
export const menuItems: Array<MenuItem> = [
  {
    id: 'parking-reports',
    label: 'Tổng quan',
    icon: <Icon name="overview-icon" size={26} />,
    href: '/reports/entry-vehicles',
    // Các tab con sẽ hiển thị trên Header: Xe vào bãi, Xe đã ra, Sự kiện cảnh báo
  },
  // Nhóm 1: Bến xe
  {
    id: 'bus-station',
    label: 'Bến xe',
    icon: <Icon name="overview-icon" size={20} />,
    isGroupHeader: true,
    children: [
      {
        id: 'fleets',
        label: 'Quản lý xe khách',
        icon: <Icon name="bus-fleet-icon" size={26} />,
        href: '/fleets',
      },
      {
        id: 'person-management',
        label: 'Nhân viên',
        icon: <Icon name="person-management-icon" size={28} />,
        href: '/person-management/employees',
        // Các tab con sẽ hiển thị trên Header: Nhân viên, Khách hàng, Không xác định
      },
      {
        id: 'areas',
        label: 'Quản lý khu vực',
        icon: <Icon name="area-icon" size={30} />,
        href: '/areas',
      },
      {
        id: 'device-management',
        label: 'Quản lý thiết bị',
        icon: <WrenchIcon />,
        href: '/device-management/encoding-device',
        // Các tab con sẽ hiển thị trên Header: Thiết bị mã hóa, Tường thông minh, etc.
      },
    ],
  },

  // Nhóm 2: Điểm đỗ xe (thay đổi từ "Quản lý gửi xe")
  {
    id: 'parking-management',
    label: 'Parking',
    icon: <Icon name="parking-icon" size={20} />,
    isGroupHeader: true,
    children: [
      {
        id: 'parking-customers',
        label: 'Khách hàng',
        icon: <Users size={30} />,
        href: '/identity-management/customer-groups',
        // Các tab con sẽ hiển thị trên Header: Nhóm khách hàng, Khách hàng
      },
      {
        id: 'vehicles',
        label: 'Phương tiện',
        icon: <Icon name="vehicle-icon" size={30} />,
        href: '/identity-management/vehicles',
      },
      {
        id: 'identity',
        label: 'Định danh',
        icon: <Icon name="identity-icon" size={28} />,
        href: '/identity-management/group',
        // Các tab con sẽ hiển thị trên Header: Nhóm định danh, Định danh
      },
      // {
      //   id: 'parking-devices',
      //   label: 'Thiết bị đỗ xe',
      //   icon: <Icon name="warning-icon" size={28} />,
      //   href: '/identity-management/lanes',
      // },

      // {
      //   id: 'license-plates',
      //   label: 'Biển số',
      //   icon: <Icon name="device-management-icon" size={28} />,
      //   href: '/diary/license-plates',
      // },
      {
        id: 'vehicle-white-black-list',
        label: 'Biển số đen',
        icon: <VehicleIcon />,
        href: '/diary/vehicle-white-black-list',
      },
      {
        id: 'vouchers',
        label: 'Vouchers',
        icon: <TicketIcon />,
        href: '/identity-management/vouchers',
      },
    ],
  },

  // Nhóm 3: Camera an ninh
  {
    id: 'security-camera',
    label: 'Camera AI',
    icon: <Icon name="security-icon" size={20} />,
    isGroupHeader: true,
    children: [
      {
        id: 'monitoring',
        label: 'CCTV',
        icon: <CCTVIcon />,
        href: '/monitoring',
      },
      {
        id: 'ai-monitoring',
        label: 'Giám sát AI',
        icon: <AiMonitoringIcon />,
        href: '/ai-monitoring',
      },
      {
        id: 'security-search',
        label: 'Tra cứu an ninh',
        icon: <WarringIcon />,
        href: '/security-search',
      },
      {
        id: 'white-black-list',
        label: 'Danh sách đối tượng',
        icon: <Users className="h-5 w-5" />,
        href: '/diary/white-black-list',
      },
    ],
  },
]
