import { ColumnDef } from '@tanstack/react-table';
import { FoodCourtTable } from '../../types/foodcourt';
import React from 'react';

// Component hiển thị button và popup QR code (copy từ TableList)
const ShowQRButton: React.FC<{ qrLink: string; tableNumber: string }> = ({
  qrLink,
  tableNumber,
}) => {
  const [open, setOpen] = React.useState(false);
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
        className="text-blue-600 hover:text-blue-800 underline cursor-pointer"
        onClick={() => setOpen(true)}
        type="button"
      >
        Xem QR
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg p-4 flex flex-col items-center">
            <img src={qrImgUrl} alt="QR Code" className="my-4 mx-auto" width={200} height={200} />
            <div className="text-xs text-muted-foreground justify-center text-center flex items-center gap-2">
              <button
                onClick={handleDownloadQR}
                className="py-1 border bg-gray-200 px-2 rounded flex items-center gap-1 cursor-pointer"
                type="button"
              >
                <span>Tải QR</span>
              </button>
              {tableNumber}
            </div>
            <button
              className="mt-2 px-4 py-1 rounded bg-gray-200 hover:bg-gray-300"
              type="button"
              onClick={() => setOpen(false)}
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export function createFoodCourtTableColumns(): ColumnDef<FoodCourtTable>[] {
  return [
    {
      accessorKey: 'table_number',
      header: 'Số bàn',
      cell: (info) => <span>{info.getValue() as string}</span>,
      enableSorting: false,
    },
    {
      accessorKey: 'qr_code',
      header: 'Mã QR',
      cell: (info) => <span>{info.getValue() as string}</span>,
      enableSorting: false,
    },
    {
      id: 'link_qr',
      header: 'Link QR',
      cell: (info) => {
        const row = info.row.original;
        return row.link_qr ? (
          <ShowQRButton qrLink={row.link_qr} tableNumber={row.table_number} />
        ) : (
          <span className="text-muted-foreground">N/A</span>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: 'is_active',
      header: 'Trạng thái',
      cell: (info) => {
        const isActive = info.getValue() as boolean;
        return (
          <div className="flex gap-1 items-center">
            <div
              className={`size-1.5 rounded-full ${isActive ? 'bg-[#10B672]' : 'bg-[#FF4545]'}`}
            ></div>
            <span className={`${isActive ? 'text-[#10B672]' : 'text-[#FF4545]'}`}>
              {isActive ? 'Hoạt động' : 'Không hoạt động'}
            </span>
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: 'created_at',
      header: 'Ngày tạo',
      cell: (info) => (
        <span className="text-sm text-muted-foreground">
          {new Date(info.getValue() as string).toLocaleString('vi-VN')}
        </span>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'updated_at',
      header: 'Cập nhật',
      cell: (info) => (
        <span className="text-sm text-muted-foreground">
          {new Date(info.getValue() as string).toLocaleString('vi-VN')}
        </span>
      ),
      enableSorting: false,
    },
  ];
}
