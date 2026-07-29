import React, { useState, useEffect, useCallback } from 'react';
import { createFileRoute, useNavigate, useParams } from '@tanstack/react-router';
import { Button } from '~/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '~/components/ui/use-toast';
import MerchantForm from '~/components/merchant/MerchantForm';
import { getMerchantById, updateMerchant } from '~/api/merchant';
import { CreateMerchantRequest, Merchant } from '~/types/merchant';
import { ROUTES } from '~/constants/routes';
import { TablePageLayout } from '~/components/common';

const EditMerchantPage: React.FC = () => {
  const { merchantId } = useParams({ from: '/merchant-management/edit/$merchantId' });
  const navigate = useNavigate();
  const { toast } = useToast();

  // State management
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load merchant data
  const loadMerchant = useCallback(async () => {
    try {
      setIsLoading(true);
      const merchantData = await getMerchantById(merchantId);
      setMerchant(merchantData);
    } catch (error) {
      console.error('Failed to load đối tác:', error);
      toast({
        title: 'Lỗi',
        description: 'Không thể tải thông tin đối tác.',
        variant: 'destructive',
      });
      // Navigate back to merchant list if failed to load
      navigate({ to: ROUTES.MERCHANT_MANAGEMENT } as never);
    } finally {
      setIsLoading(false);
    }
  }, [merchantId, toast, navigate]);

  // Load merchant on mount
  useEffect(() => {
    loadMerchant();
  }, [loadMerchant]);

  // Handle form submission
  const handleUpdateMerchant = useCallback(
    async (formData: CreateMerchantRequest) => {
      try {
        setIsSaving(true);
        await updateMerchant(merchantId, formData);
        toast({
          title: 'Thành công',
          description: 'Thông tin đối tác đã được cập nhật thành công.',
        });
        // Navigate back to merchant detail page
        navigate({ to: '/merchant-management/$merchantId', params: { merchantId } });
      } catch (error: unknown) {
        console.error('Failed to update đối tác:', error);
        const errorMessage = error instanceof Error ? error.message : 'Không thể cập nhật đối tác.';
        toast({
          title: 'Lỗi',
          description: errorMessage,
          variant: 'destructive',
        });
        throw error; // Re-throw to let form handle loading state
      } finally {
        setIsSaving(false);
      }
    },
    [merchantId, navigate, toast],
  );

  // Handle cancel
  const handleCancel = useCallback(() => {
    navigate({ to: '/merchant-management/$merchantId', params: { merchantId } });
  }, [navigate, merchantId]);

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
      <div className="flex-1 w-full min-h-screen">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin mb-4" />
            <p className="text-muted-foreground">Đang tải thông tin đối tác...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!merchant) {
    return (
      <div className="flex-1 w-full min-h-screen">
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Không tìm thấy đối tác</h2>
            <p className="text-muted-foreground mb-4">Merchant không tồn tại hoặc đã bị xóa.</p>
            <Button onClick={() => navigate({ to: ROUTES.MERCHANT_MANAGEMENT } as never)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Quay lại danh sách
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TablePageLayout>
      <div className="flex-1 w-full min-h-screen">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={handleCancel}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Chỉnh sửa: {merchant.name}</h1>
            <p className="text-muted-foreground">Tạo lúc: {formatDate(merchant.created_at)}</p>
          </div>
        </div>

        {/* Form */}
        <MerchantForm
          merchant={merchant}
          onSubmit={handleUpdateMerchant}
          onCancel={handleCancel}
          isLoading={isSaving}
        />
      </div>
    </TablePageLayout>
  );
};

// Define the route
export const Route = createFileRoute(ROUTES.MERCHANT_MANAGEMENT_EDIT)({
  component: EditMerchantPage,
});
