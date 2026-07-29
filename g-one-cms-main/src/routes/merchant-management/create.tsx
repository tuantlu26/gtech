import React, { useCallback } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Button } from '~/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '~/components/ui/use-toast';
import MerchantForm from '~/components/merchant/MerchantForm';
import { createMerchant, uploadMerchantCoverImage, uploadMerchantLogoImage } from '~/api/merchant';
import { CreateMerchantRequest } from '~/types/merchant';
import { ROUTES } from '~/constants/routes';
import { TablePageLayout } from '~/components/common';

const CreateMerchantPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Handle form submission
  const handleCreateMerchant = useCallback(
    async (data: CreateMerchantRequest) => {
      setIsSubmitting(true);
      try {
        const { logo_image, cover_image, ...rest } = data;
        const created = await createMerchant(rest);
        // 2. Nếu có file ảnh, upload ảnh với merchantId
        if (logo_image && logo_image instanceof File) {
          await uploadMerchantLogoImage(created.id, logo_image);
        }
        if (cover_image && cover_image instanceof File) {
          await uploadMerchantCoverImage(created.id, cover_image);
        }

        toast({
          title: 'Thành công',
          description: 'Đối tác đã được tạo thành công.',
        });
        navigate({ to: ROUTES.MERCHANT_MANAGEMENT } as never);
      } catch (error: unknown) {
        console.error('Failed to create đối tác:', error);
        const errorMessage = error instanceof Error ? error.message : 'Không thể tạo đối tác.';
        toast({
          title: 'Lỗi',
          description: errorMessage,
          variant: 'destructive',
        });
        throw error;
      } finally {
        setIsSubmitting(false);
      }
    },
    [navigate, toast],
  );

  // Handle cancel
  const handleCancel = useCallback(() => {
    navigate({ to: ROUTES.MERCHANT_MANAGEMENT } as never);
  }, [navigate]);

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
            <h1 className="text-3xl font-bold">Thêm đối tác mới</h1>
          </div>
        </div>

        {/* Form */}
        <MerchantForm
          onSubmit={handleCreateMerchant}
          onCancel={handleCancel}
          isLoading={isSubmitting}
        />
      </div>
    </TablePageLayout>
  );
};

// Define the route
export const Route = createFileRoute(ROUTES.MERCHANT_MANAGEMENT_CREATE)({
  component: CreateMerchantPage,
});
