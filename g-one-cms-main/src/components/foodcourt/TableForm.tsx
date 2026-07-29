// Form component for creating and editing foodcourt tables
import React, { useState, useCallback } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, RotateCcw } from 'lucide-react';
import { CreateTableRequest, FoodCourtTable } from '../../types/foodcourt';
import { generateQRCode } from '../../api/foodcourt';

interface TableFormProps {
  table?: FoodCourtTable; // If provided, this is edit mode
  onSubmit: (data: CreateTableRequest) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const TableForm: React.FC<TableFormProps> = React.memo(
  ({ table, onSubmit, onCancel, isLoading = false }) => {
    // Form state
    const [formData, setFormData] = useState({
      table_number: table?.table_number || '',
      qr_code: table?.qr_code || '',
      is_active: table?.is_active ?? true,
    });

    // Form validation errors
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Validate form data
    const validateForm = useCallback((): boolean => {
      const newErrors: Record<string, string> = {};

      if (!formData.table_number.trim()) {
        newErrors.table_number = 'Số bàn là bắt buộc';
      } else if (formData.table_number.length > 50) {
        newErrors.table_number = 'Số bàn phải ít hơn 50 ký tự';
      }

      if (!formData.qr_code.trim()) {
        newErrors.qr_code = 'Mã QR là bắt buộc';
      } else if (formData.qr_code.length > 255) {
        newErrors.qr_code = 'Mã QR phải ít hơn 255 ký tự';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData]);

    // Handle form submission
    const handleSubmit = useCallback(
      async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
          return;
        }

        try {
          await onSubmit(formData);
        } catch (error) {
          console.error('Form submission error:', error);
        }
      },
      [formData, validateForm, onSubmit],
    );

    // Handle input changes
    const handleInputChange = useCallback(
      (field: string, value: string | boolean) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
          setErrors((prev) => ({ ...prev, [field]: '' }));
        }
      },
      [errors],
    );

    // Generate new QR code
    const handleGenerateQRCode = useCallback(() => {
      if (formData.table_number.trim()) {
        const newQRCode = generateQRCode(formData.table_number);
        handleInputChange('qr_code', newQRCode);
      }
    }, [formData.table_number, handleInputChange]);

    const isEditMode = !!table;

    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle>
            {isEditMode ? `Chỉnh sửa bàn ${table.table_number}` : 'Tạo bàn mới'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Table Number Field */}
            <div className="space-y-2">
              <Label htmlFor="table_number">Số bàn</Label>
              <Input
                id="table_number"
                value={formData.table_number}
                onChange={(e) => handleInputChange('table_number', e.target.value)}
                placeholder="VD: T-001"
                disabled={isLoading}
                className={errors.table_number ? 'border-red-500' : ''}
              />
              {errors.table_number && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.table_number}</AlertDescription>
                </Alert>
              )}
            </div>

            {/* QR Code Field */}
            <div className="space-y-2">
              <Label htmlFor="qr_code">Mã QR</Label>
              <div className="flex gap-2">
                <Input
                  id="qr_code"
                  value={formData.qr_code}
                  onChange={(e) => handleInputChange('qr_code', e.target.value)}
                  placeholder="Mã QR sẽ được tạo tự động"
                  disabled={isLoading}
                  className={errors.qr_code ? 'border-red-500' : ''}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleGenerateQRCode}
                  disabled={isLoading || !formData.table_number.trim()}
                  title="Tạo mã QR"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
              {errors.qr_code && (
                <Alert variant="destructive">
                  <AlertDescription>{errors.qr_code}</AlertDescription>
                </Alert>
              )}
            </div>

            {/* Active Status Switch */}
            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => handleInputChange('is_active', checked)}
                disabled={isLoading}
              />
              <Label htmlFor="is_active">Hoạt động</Label>
            </div>

            {/* Form Actions */}
            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={isLoading} className="flex-1">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditMode ? 'Đang cập nhật...' : 'Đang tạo...'}
                  </>
                ) : isEditMode ? (
                  'Cập nhật bàn'
                ) : (
                  'Tạo bàn'
                )}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
                Hủy
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    );
  },
);

TableForm.displayName = 'TableForm';

export default TableForm;
