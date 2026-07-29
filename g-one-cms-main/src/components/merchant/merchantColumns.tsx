import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Clock, Mail, Phone } from 'lucide-react';
import { Merchant } from '~/types/merchant';

// Extend Merchant to be compatible with DataTable
export interface MerchantData extends Merchant, Record<string, unknown> {}

// Helper functions for formatting data
export const formatOperatingHours = (start?: string, end?: string) => {
  if (!start || !end) return 'Chưa thiết lập';
  const formatTime = (time: string) => time.slice(0, 5); // Remove seconds from HH:mm:ss
  return `${formatTime(start)} - ${formatTime(end)}`;
};

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/**
 * Định nghĩa columns cho Merchant DataTable
 * Tách riêng để dễ maintain và tái sử dụng
 */
export const createMerchantColumns = (): ColumnDef<MerchantData>[] => [
  {
    id: 'image',
    header: 'Ảnh',
    cell: ({ row }) => {
      const merchant = row.original;
      // Ưu tiên logo, nếu không có thì lấy cover_image
      const imageUrl =
        merchant.logo_image?.sizes?.thumbnail ||
        merchant.cover_image?.sizes?.thumbnail ||
        merchant.logo_image?.sizes?.small ||
        merchant.cover_image?.sizes?.small ||
        '';
      return imageUrl ? (
        <img
          src={imageUrl}
          alt={merchant.name}
          className="w-10 h-10 object-cover rounded-full border"
        />
      ) : (
        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-xs text-gray-400">
          N/A
        </div>
      );
    },
    size: 60,
    enableSorting: false,
  },
  {
    accessorKey: 'name',
    header: 'Tên',
    cell: ({ row }) => {
      const merchant = row.original;
      return (
        <div className="space-y-1">
          <p className="font-medium text-sm">{merchant.name}</p>
          {merchant.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">{merchant.description}</p>
          )}
        </div>
      );
    },
    enableSorting: false,
  },
  {
    id: 'contact',
    header: 'Thông tin liên hệ',
    cell: ({ row }) => {
      const merchant = row.original;
      return (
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
      );
    },
    enableSorting: false,
  },
  {
    id: 'operating_hours',
    header: 'Giờ hoạt động',
    cell: ({ row }) => {
      const merchant = row.original;
      return (
        <div className="flex items-center text-muted-foreground">
          <Clock className="h-3 w-3 mr-1" />
          {formatOperatingHours(merchant.operating_hours_start, merchant.operating_hours_end)}
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: 'is_active',
    header: 'Trạng thái',
    cell: ({ row }) => {
      const merchant = row.original;
      return (
        <div className="flex gap-1 items-center">
          <div
            className={`size-1.5 rounded-full ${merchant.is_active ? 'bg-[#10B672]' : 'bg-[#FF4545]'}`}
          ></div>
          <span className={`${merchant.is_active ? 'text-[#10B672]' : 'text-[#FF4545]'}`}>
            {merchant.is_active ? 'Hoạt động' : 'Không hoạt động'}
          </span>
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: 'created_at',
    header: 'Ngày tạo',
    cell: ({ row }) => {
      return (
        <span className="text-sm text-muted-foreground">{formatDate(row.original.created_at)}</span>
      );
    },
    enableSorting: false,
  },
];
