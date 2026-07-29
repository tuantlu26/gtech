// Component for displaying list of foodcourt tables with actions
import React, { useCallback, useState } from 'react';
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
import { MoreHorizontal, Edit, Trash2, Power, PowerOff, DownloadIcon } from 'lucide-react';
import { FoodCourtTable } from '../../types/foodcourt';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '../ui/dialog';
import { Checkbox } from '../ui/checkbox';

interface TableListProps {
  tables: FoodCourtTable[];
  isLoading?: boolean;
  onEdit: (table: FoodCourtTable) => void;
  onDelete: (table: FoodCourtTable) => void;
  onActivate: (table: FoodCourtTable) => void;
  onDeactivate: (table: FoodCourtTable) => void;
}

// Helper: Tạo URL QR code từ link
const getQRImgUrl = (qrLink: string) =>
  `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qrLink)}&size=200x200`;

const TableList: React.FC<TableListProps> = React.memo(
  ({ tables, isLoading = false, onEdit, onDelete, onActivate, onDeactivate }) => {
    // Handle table actions
    const handleActivateToggle = useCallback(
      (table: FoodCourtTable) => {
        if (table.is_active) {
          onDeactivate(table);
        } else {
          onActivate(table);
        }
      },
      [onActivate, onDeactivate],
    );

    const safeTables = Array.isArray(tables) ? tables : [];

    // State chọn nhiều bàn để in QR
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [showPrintDialog, setShowPrintDialog] = useState(false);
    const handleSelect = (id: string, checked: boolean) => {
      setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
    };
    const handleSelectAll = (checked: boolean) => {
      setSelectedIds(checked ? safeTables.map((t) => t.id) : []);
    };
    const selectedTables = safeTables.filter((t) => selectedIds.includes(t.id));

    if (isLoading) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Danh sách bàn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-20" />
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-32" />
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-16" />
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-24" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      );
    }

    if (safeTables.length === 0) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Danh sách bàn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-6">
              <p className="text-muted-foreground">Không tìm thấy bàn nào</p>
            </div>
          </CardContent>
        </Card>
      );
    }

    return (
      <Card>
        <CardHeader>
          <div className="flex justify-between">
            <CardTitle>Danh sách bàn ({safeTables.length})</CardTitle>
            {/* <div className="flex items-center gap-4 mt-2">
              <span className="text-xs text-muted-foreground">
                {selectedIds.length > 0 ? `${selectedIds.length} bàn được chọn` : ''}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={selectedIds.length === 0}
                onClick={() => setShowPrintDialog(true)}
              >
                In mã QR đã chọn
              </Button>
            </div> */}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <Checkbox
                    checked={selectedIds.length === safeTables.length && safeTables.length > 0}
                    onCheckedChange={(checked) => handleSelectAll(!!checked)}
                    aria-label="Chọn tất cả"
                  />
                </TableHead>
                <TableHead>Số bàn</TableHead>
                <TableHead>Mã QR</TableHead>
                <TableHead>Link QR</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead>Cập nhật</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {safeTables.map((table) => (
                <TableRow key={table.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(table.id)}
                      onCheckedChange={(checked) => handleSelect(table.id, !!checked)}
                      aria-label={`Chọn bàn ${table.table_number}`}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{table.table_number}</TableCell>
                  <TableCell className="font-mono text-sm">{table.qr_code}</TableCell>
                  <TableCell className="text-sm">
                    {table.link_qr ? (
                      <ShowQRButton qrLink={table.link_qr} tableNumber={table.table_number} />
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={table.is_active ? 'default' : 'secondary'}
                      className={
                        table.is_active
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }
                    >
                      {table.is_active ? 'Hoạt động' : 'Không hoạt động'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(table.created_at).toLocaleString('vi-VN')}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(table.updated_at).toLocaleString('vi-VN')}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(table)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Chỉnh sửa
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleActivateToggle(table)}>
                          {table.is_active ? (
                            <>
                              <PowerOff className="mr-2 h-4 w-4" />
                              Vô hiệu hóa
                            </>
                          ) : (
                            <>
                              <Power className="mr-2 h-4 w-4" />
                              Kích hoạt
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(table)} className="text-red-600">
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
          {/* Dialog in QR nhiều bàn */}
          <Dialog open={showPrintDialog} onOpenChange={setShowPrintDialog}>
            <DialogContent className="max-w-2xl w-full">
              <DialogHeader>
                <DialogTitle>In mã QR các bàn đã chọn</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 py-4">
                {selectedTables.map((table) => (
                  <div key={table.id} className="flex flex-col items-center border rounded p-2">
                    <img
                      src={getQRImgUrl(table.link_qr || '')}
                      alt={`QR ${table.table_number}`}
                      width={140}
                      height={140}
                      className="mb-2"
                    />
                    <div className="font-semibold text-sm mb-1">Bàn {table.table_number}</div>
                  </div>
                ))}
              </div>
              <DialogClose asChild>
                <button
                  className="mt-2 px-4 py-1 rounded bg-gray-200 hover:bg-gray-300"
                  type="button"
                >
                  Đóng
                </button>
              </DialogClose>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    );
  },
);

TableList.displayName = 'TableList';

// Component hiển thị button và popup QR code
const ShowQRButton: React.FC<{ qrLink: string; tableNumber: string }> = ({
  qrLink,
  tableNumber,
}) => {
  const [open, setOpen] = useState(false);
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qrLink)}&size=200x200`;
  const handleDownloadQR = () => {
    const a = document.createElement('a');
    fetch(qrImgUrl)
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = `qr_link_${tableNumber}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
  };
  return (
    <>
      <button
        className="text-blue-600 hover:text-blue-800 underline"
        onClick={() => setOpen(true)}
        type="button"
      >
        Xem QR
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xs w-full flex flex-col items-center">
          <DialogHeader>
            <DialogTitle>Mã QR bàn</DialogTitle>
          </DialogHeader>
          <img src={qrImgUrl} alt="QR Code" className="my-4 mx-auto" width={200} height={200} />
          <div className="text-xs text-muted-foreground justify-center text-center flex items-center gap-2">
            <button
              onClick={handleDownloadQR}
              className="py-1 border bg-gray-200 px-2 rounded flex items-center gap-1"
              type="button"
            >
              <DownloadIcon className="w-4 h-4" />
              <span>Tải QR</span>
            </button>
            {tableNumber}
          </div>
          <DialogClose asChild>
            <button className="mt-2 px-4 py-1 rounded bg-gray-200 hover:bg-gray-300" type="button">
              Đóng
            </button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TableList;
