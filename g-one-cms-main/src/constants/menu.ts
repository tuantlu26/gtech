import {
  ChevronDown,
  ChevronRight,
  Users,
  ShoppingBag,
  Ticket,
  UtensilsCrossed,
  Grid3x3,
  Store,
  Building2,
} from 'lucide-react';
import { ROUTES } from './routes';

export interface MenuItem {
  key: string;
  label: string;
  to?: string;
  children?: MenuItem[];
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  expandIcon?: {
    open: typeof ChevronDown;
    closed: typeof ChevronRight;
  };
}

// Constant dạng tree để định nghĩa cấu trúc menu
// Sử dụng ROUTES constants để đảm bảo consistency và dễ maintain
export const MENU_ITEMS: MenuItem[] = [
  {
    key: 'user-management',
    label: 'Quản lý người dùng',
    to: ROUTES.USER_MANAGEMENT,
    icon: Users,
  },
  {
    key: 'order-management',
    label: 'Quản lý đơn hàng',
    icon: ShoppingBag,
    expandIcon: {
      open: ChevronDown,
      closed: ChevronRight,
    },
    children: [
      {
        key: 'ticket-order',
        label: 'Quản lý đơn Vé xe',
        to: ROUTES.TICKET_ORDER,
        icon: Ticket,
      },
      {
        key: 'foodcourt-order',
        label: 'Quản lý Đơn Ẩm thực',
        to: ROUTES.FOODCOURT_ORDER,
        icon: UtensilsCrossed,
      },
    ],
  },
  {
    key: 'foodcourt-management',
    label: 'Quản lý khu ẩm thực',
    icon: Building2,
    expandIcon: {
      open: ChevronDown,
      closed: ChevronRight,
    },
    children: [
      {
        key: 'foodcourt-tables',
        label: 'Quản lý bàn khu ẩm thực',
        to: ROUTES.FOODCOURT_TABLES,
        icon: Grid3x3,
      },
      {
        key: 'merchant-management',
        label: 'Quản lý đối tác',
        to: ROUTES.MERCHANT_MANAGEMENT,
        icon: Store,
      },
    ],
  },
];
