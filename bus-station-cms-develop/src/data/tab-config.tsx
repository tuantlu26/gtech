import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Camera,
  DollarSign,
  HardDrive,
  HelpCircle,
  Ticket,
  Tickets,
  User,
  User2,
  Users,
} from 'lucide-react'
import { IconFinanceHistory } from '@/components/ui/icons'

export interface TabItem {
  id: string
  label: string
  icon: React.ReactNode
  href: string
}

export interface TabConfig {
  [key: string]: Array<TabItem>
}

// Cấu hình tabs cho các parent routes có children
export const tabConfig: TabConfig = {
  // Quản lý người - 3 tabs
  '/person-management': [
    {
      id: 'employees',
      label: 'Nhân viên',
      icon: <User2 className="h-4 w-4" />,
      href: '/person-management/employees',
    },
    {
      id: 'customer',
      label: 'Khách hàng',
      icon: <Users className="h-4 w-4" />,
      href: '/person-management/customer',
    },
    {
      id: 'unknown-user',
      label: 'Không xác định',
      icon: <HelpCircle className="h-4 w-4" />,
      href: '/person-management/unknown-user',
    },
  ],

  // Quản lý thiết bị - 6 tabs
  '/device-management': [
    {
      id: 'encoding-device',
      label: 'Thiết bị mã hóa',
      icon: <HardDrive className="h-4 w-4" />,
      href: '/device-management/encoding-device',
    },
    {
      id: 'camera',
      label: 'Camera IP',
      icon: <Camera className="h-4 w-4" />,
      href: '/device-management/camera',
    },

    // {
    //   id: 'ip-speaker',
    //   label: 'Loa IP',
    //   icon: <Volume2 className="h-4 w-4" />,
    //   href: '/device-management/ip-speaker',
    // },
    // {
    //   id: 'guidance-terminal',
    //   label: 'Thiết bị hướng dẫn',
    //   icon: <Radio className="h-4 w-4" />,
    //   href: '/device-management/guidance-terminal',
    // },
    // {
    //   id: 'entrance-exit-terminal',
    //   label: 'Thiết bị vào/ra',
    //   icon: <Shield className="h-4 w-4" />,
    //   href: '/device-management/entrance-exit-terminal',
    // },
    // {
    //   id: 'display-screen',
    //   label: 'Màn hình hiển thị',
    //   icon: <Speaker className="h-4 w-4" />,
    //   href: '/device-management/display-screen',
    // },
  ],

  // Báo cáo (Điểm đỗ xe) - 5 tabs
  '/reports': [
    {
      id: 'entry-vehicles',
      label: 'Xe vào bãi',
      icon: <ArrowDownCircle className="h-4 w-4" />,
      href: '/reports/entry-vehicles',
    },
    {
      id: 'exit-vehicles',
      label: 'Xe đã ra',
      icon: <ArrowUpCircle className="h-4 w-4" />,
      href: '/reports/exit-vehicles',
    },
    {
      id: 'revenue',
      label: 'Lịch sử giao dịch',
      icon: <IconFinanceHistory />,
      href: '/reports/revenue',
    },
    {
      id: 'revenue-summary',
      label: 'Báo cáo doanh thu',
      icon: <DollarSign className="h-4 w-4" />,
      href: '/reports/revenue-summary',
    },
    {
      id: 'warning-events',
      label: 'Sự kiện cảnh báo',
      icon: <AlertTriangle className="h-4 w-4" />,
      href: '/reports/warning-events',
    },
    {
      id: 'voucher-usage',
      label: 'Lịch sử dùng voucher',
      icon: <Ticket className="h-4 w-4" />,
      href: '/reports/voucher-usage',
    },
    {
      id: 'voucher-report',
      label: 'Tổng hợp voucher',
      icon: <Tickets className="h-4 w-4" />,
      href: '/reports/voucher-report',
    },
  ],

  // Khách hàng (Điểm đỗ xe) - 2 tabs - Sửa key để bao gồm cả hai routes
  '/identity-management/customer': [
    {
      id: 'customer-groups',
      label: 'Nhóm khách hàng',
      icon: <Users className="h-4 w-4" />,
      href: '/identity-management/customer-groups',
    },
    {
      id: 'customers',
      label: 'Khách hàng',
      icon: <User className="h-4 w-4" />,
      href: '/identity-management/customers',
    },
  ],

  // Định danh (Identity) - 2 tabs
  '/identity-management/group': [
    {
      id: 'group-identity',
      label: 'Nhóm định danh',
      icon: <Users className="h-4 w-4" />,
      href: '/identity-management/group',
    },
    {
      id: 'identity',
      label: 'Định danh',
      icon: <User className="h-4 w-4" />,
      href: '/identity-management/identity',
    },
  ],
}

// Helper function để lấy tabs cho một route - Cải thiện logic
export function getTabsForRoute(pathname: string): Array<TabItem> | null {
  // Tìm exact match trước
  if (pathname in tabConfig) {
    return tabConfig[pathname]
  }

  // Tìm parent route match với logic cải thiện
  for (const [route, tabs] of Object.entries(tabConfig)) {
    // Nếu pathname bắt đầu với route + "/"
    if (pathname.startsWith(route + '/')) {
      return tabs
    }
    // Nếu pathname match với bất kỳ tab href nào trong group
    if (tabs.some((tab) => tab.href === pathname)) {
      return tabs
    }
  }

  // Xử lý các trường hợp đặc biệt
  // Nếu là customer-groups hoặc customers, đều trả về customer tabs
  if (pathname.includes('/identity-management/customer')) {
    return tabConfig['/identity-management/customer']
  }

  return null
}

// Helper function để lấy tab hiện tại
export function getCurrentTab(
  pathname: string,
  tabs: Array<TabItem>,
): TabItem | null {
  const foundTab = tabs.find((tab) => tab.href === pathname)
  if (foundTab !== undefined) return foundTab
  return tabs.length > 0 ? tabs[0] : null
}
