import React, { memo } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { BankAccount } from '@/hooks/useFleetForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Danh sách ngân hàng phổ biến tại Việt Nam
const VIETNAMESE_BANKS = [
  'Vietcombank',
  'VietinBank',
  'BIDV',
  'Agribank',
  'ACB',
  'Techcombank',
  'VPBank',
  'MB Bank',
  'TPBank',
  'Sacombank',
  'HDBank',
  'SHB',
  'VIB',
  'OCB',
  'SeABank',
  'LienVietPostBank',
  'Nam A Bank',
  'Bac A Bank',
  'NCB',
  'Dong A Bank',
  'Eximbank',
  'PVcomBank',
  'Oceanbank',
  'Kienlongbank',
  'GPBank',
  'BaoViet Bank',
  'ABBANK',
  'VietBank',
  'BVBank',
  'CBBank',
  'IVB',
  'Viet A Bank',
  'PGBank',
  'MSB',
  'Khác',
] as const

interface BankAccountSectionProps {
  bankAccounts: Array<BankAccount>
  errors: Record<string, string>
  onBankAccountChange: (
    accountId: string,
    field: keyof BankAccount,
    value: string,
  ) => void
  onAddBankAccount: () => void
  onRemoveBankAccount: (accountId: string) => void
}

/**
 * Component quản lý section tài khoản ngân hàng
 * Tách riêng để tối ưu hóa performance và dễ maintain
 */
export const BankAccountSection: React.FC<BankAccountSectionProps> = memo(
  ({
    bankAccounts,
    errors,
    onBankAccountChange,
    onAddBankAccount,
    onRemoveBankAccount,
  }) => {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Label className="block text-sm font-medium text-gray-700">
            Tài khoản ngân hàng <span className="text-red-500">*</span>
          </Label>
        </div>

        {/* Hiển thị lỗi validation nếu có */}
        {errors.bankAccounts && (
          <p className="text-sm text-red-600 mt-1">{errors.bankAccounts}</p>
        )}

        {/* Bank Account Fields */}
        <div className="space-y-4">
          {/* Header labels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Label className="text-sm font-medium text-gray-700">
              Ngân hàng liên kết
            </Label>
            <Label className="text-sm font-medium text-gray-700">
              Số tài khoản
            </Label>
            <Label className="text-sm font-medium text-gray-700">
              Chủ tài khoản
            </Label>
          </div>

          {/* Bank Account Rows */}
          {bankAccounts.map((account) => (
            <div
              key={account.id}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center"
            >
              {/* Ngân hàng liên kết - Dropdown */}
              <div className="relative">
                <Select
                  key={`${account.id}-${account.bankName}`}
                  value={
                    account.bankName &&
                    VIETNAMESE_BANKS.includes(
                      account.bankName as (typeof VIETNAMESE_BANKS)[number],
                    )
                      ? account.bankName
                      : ''
                  }
                  onValueChange={(value) => {
                    onBankAccountChange(account.id, 'bankName', value)
                  }}
                >
                  <SelectTrigger className="w-full px-3 py-2">
                    <SelectValue placeholder="Chọn ngân hàng" />
                  </SelectTrigger>
                  <SelectContent>
                    {VIETNAMESE_BANKS.map((bank) => (
                      <SelectItem key={bank} value={bank}>
                        {bank}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Số tài khoản */}
              <div className="relative">
                <Input
                  value={account.accountNumber}
                  onChange={(e) =>
                    onBankAccountChange(
                      account.id,
                      'accountNumber',
                      e.target.value,
                    )
                  }
                  placeholder="0988888888"
                  className="w-full h-9 px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Chủ tài khoản */}
              <div className="relative flex items-center gap-2">
                <Input
                  value={account.accountName}
                  onChange={(e) =>
                    onBankAccountChange(
                      account.id,
                      'accountName',
                      e.target.value,
                    )
                  }
                  placeholder="Nguyễn Văn A"
                  className="flex-1 h-9 px-3 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />

                {/* Delete button - chỉ hiển thị nếu có nhiều hơn 1 tài khoản */}
                {bankAccounts.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveBankAccount(account.id)}
                    className="p-2 text-gray-400 hover:text-red-500 h-10 w-10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}

          {/* Nút thêm tài khoản */}
          <Button
            type="button"
            variant="outline"
            onClick={onAddBankAccount}
            className="w-full flex items-center justify-center gap-2 border-dashed border-2 border-blue-300 text-blue-600 hover:bg-blue-50 h-10"
          >
            <Plus className="h-4 w-4" />
            Thêm tài khoản
          </Button>
        </div>
      </div>
    )
  },
)

BankAccountSection.displayName = 'BankAccountSection'
