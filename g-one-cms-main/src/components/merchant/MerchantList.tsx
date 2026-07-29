// Component for displaying list of merchants with actions
import React, { useCallback } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Power,
  PowerOff,
  Clock,
  Mail,
  Phone,
} from 'lucide-react';
import { Merchant } from '../../types/merchant';

interface MerchantListProps {
  merchants: Merchant[];
  isLoading?: boolean;
  onView: (merchant: Merchant) => void;
  onEdit: (merchant: Merchant) => void;
  onDelete: (merchant: Merchant) => void;
  onActivate: (merchant: Merchant) => void;
  onDeactivate: (merchant: Merchant) => void;
}

const MerchantList: React.FC<MerchantListProps> = React.memo(
  ({ merchants, isLoading = false, onView, onEdit, onDelete, onActivate, onDeactivate }) => {
    // Format operating hours for display
    const formatOperatingHours = useCallback((start?: string, end?: string) => {
      if (!start || !end) return 'Chưa thiết lập';

      const formatTime = (time: string) => {
        return time.slice(0, 5); // Remove seconds from HH:mm:ss
      };

      return `${formatTime(start)} - ${formatTime(end)}`;
    }, []);

    // Format date for display
    const formatDate = useCallback((dateString: string) => {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    }, []);

    if (isLoading) {
      return (
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Đang tải danh sách merchant...</p>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (merchants.length === 0) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Danh sách đối tác</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <p className="text-muted-foreground mb-2">Không có đối tác nào được tìm thấy</p>
              <p className="text-sm text-muted-foreground">
                Hãy thử thay đổi bộ lọc hoặc thêm đối tác mới
              </p>
            </div>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle>Danh sách đối tác ({merchants.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên</TableHead>
                <TableHead>Thông tin liên hệ</TableHead>
                <TableHead>Giờ hoạt động</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {merchants.map((merchant) => (
                <TableRow key={merchant.id}>
                  {/* Name and Description */}
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{merchant.name}</p>
                      {merchant.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {merchant.description}
                        </p>
                      )}
                    </div>
                  </TableCell>

                  {/* Contact Information */}
                  <TableCell>
                    <div className="space-y-1">
                      {merchant.contact_email && (
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Mail className="h-3 w-3 mr-1" />
                          {merchant.contact_email}
                        </div>
                      )}
                      {merchant.contact_phone && (
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Phone className="h-3 w-3 mr-1" />
                          {merchant.contact_phone}
                        </div>
                      )}
                      {!merchant.contact_email && !merchant.contact_phone && (
                        <span className="text-xs text-muted-foreground">Chưa có thông tin</span>
                      )}
                    </div>
                  </TableCell>

                  {/* Operating Hours */}
                  <TableCell>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatOperatingHours(
                        merchant.operating_hours_start,
                        merchant.operating_hours_end,
                      )}
                    </div>
                  </TableCell>

                  {/* Status */}
                  <TableCell>
                    <Badge
                      variant={merchant.is_active ? 'default' : 'secondary'}
                      className={
                        merchant.is_active
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }
                    >
                      {merchant.is_active ? 'Hoạt động' : 'Không hoạt động'}
                    </Badge>
                  </TableCell>

                  {/* Created Date */}
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(merchant.created_at)}
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Mở menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onView(merchant)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Xem chi tiết
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEdit(merchant)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Chỉnh sửa
                        </DropdownMenuItem>
                        {merchant.is_active ? (
                          <DropdownMenuItem onClick={() => onDeactivate(merchant)}>
                            <PowerOff className="mr-2 h-4 w-4" />
                            Vô hiệu hóa
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => onActivate(merchant)}>
                            <Power className="mr-2 h-4 w-4" />
                            Kích hoạt
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => onDelete(merchant)}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  },
);

MerchantList.displayName = 'MerchantList';

export default MerchantList;
