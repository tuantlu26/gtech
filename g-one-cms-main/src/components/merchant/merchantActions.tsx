import { Eye, Edit, Power, PowerOff } from 'lucide-react';
import { TableAction } from '~/components/common/table/types';
import { Merchant } from '~/types/merchant';
import { MerchantData } from './merchantColumns';

interface MerchantActionsHandlers {
  onView: (merchant: Merchant) => void;
  onEdit: (merchant: Merchant) => void;
  onActivate: (merchant: Merchant) => void;
  onDeactivate: (merchant: Merchant) => void;
}

/**
 * Tạo row actions cho Merchant DataTable
 * Tách riêng để dễ maintain và customize
 */
export const createMerchantRowActions = ({
  onView,
  onEdit,
  onActivate,
  onDeactivate,
}: MerchantActionsHandlers) => {
  return (item: MerchantData): TableAction<MerchantData>[] => {
    const merchant = item as Merchant;

    return [
      {
        label: '',
        tooltip: 'Xem chi tiết',
        icon: <Eye className="h-4 w-4" />,
        onClick: () => onView(merchant),
      },
      {
        label: '',
        tooltip: 'Chỉnh sửa',
        icon: <Edit className="h-4 w-4" />,
        onClick: () => onEdit(merchant),
      },
      {
        label: '',
        tooltip: merchant.is_active ? 'Vô hiệu hóa' : 'Kích hoạt',
        icon: merchant.is_active ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />,
        onClick: () => (merchant.is_active ? onDeactivate(merchant) : onActivate(merchant)),
      },
    ];
  };
};
