import { TableAction } from '../common/table/types';
import { FoodCourtTable } from '../../types/foodcourt';
import { Edit, Trash2, Power, PowerOff } from 'lucide-react';

export function createFoodCourtTableRowActions({
  onEdit,
  onDelete,
  onActivate,
  onDeactivate,
}: {
  onEdit: (table: FoodCourtTable) => void;
  onDelete: (table: FoodCourtTable) => void;
  onActivate: (table: FoodCourtTable) => void;
  onDeactivate: (table: FoodCourtTable) => void;
}) {
  return (table: FoodCourtTable): TableAction<FoodCourtTable>[] => [
    {
      label: '',
      tooltip: 'Chỉnh sửa',
      icon: <Edit className="w-4 h-4" />,
      onClick: () => onEdit(table),
    },
    table.is_active
      ? {
          label: '',
          tooltip: 'Vô hiệu hóa',
          icon: <PowerOff className="w-4 h-4" />,
          variant: 'outline',
          onClick: () => onDeactivate(table),
        }
      : {
          label: '',
          tooltip: 'Kích hoạt',
          icon: <Power className="w-4 h-4" />,
          variant: 'outline',
          onClick: () => onActivate(table),
        },
    {
      label: '',
      tooltip: 'Xóa',
      icon: <Trash2 className="w-4 h-4" />,
      variant: 'outline',
      onClick: () => onDelete(table),
    },
  ];
}
