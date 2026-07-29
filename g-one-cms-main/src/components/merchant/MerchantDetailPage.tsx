import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { TabPanelRoot, TabPanelList, TabPanelTrigger, TabPanelContent } from '../ui/tab-panel';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useToast } from '../ui/use-toast';
import { Loader2, ArrowLeft, Edit2, Mail, Phone, Clock, Image as ImageIcon } from 'lucide-react';
import { getMerchantById, updateMerchant } from '../../api/merchant';
import { Merchant, CreateMerchantRequest, MerchantImage } from '../../types/merchant';
import MerchantForm from './MerchantForm';
import { FoodItemsTab } from './FoodItemsTab';
import { ROUTES } from '~/constants/routes';
import { TablePageLayout } from '../common';

export function MerchantDetailPage() {
  const { merchantId } = useParams({ from: '/merchant-management/$merchantId' });
  const navigate = useNavigate();
  const { toast } = useToast();

  // State management
  const [merchant, setMerchant] = useState<Merchant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Helper function to get image URL from MerchantImage object or string
  const getImageUrl = useCallback(
    (
      image: MerchantImage | string | null | undefined,
      size: 'thumbnail' | 'small' | 'medium' | 'large' | 'original' = 'medium',
    ): string | null => {
      if (!image) return null;

      // If it's already a string URL, return it
      if (typeof image === 'string') {
        return image;
      }

      // If it's a MerchantImage object, return the specified size
      if (typeof image === 'object' && image.sizes) {
        return image.sizes[size] || image.sizes.medium || image.sizes.original;
      }

      return null;
    },
    [],
  );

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
    } finally {
      setIsLoading(false);
    }
  }, [merchantId, toast]);

  // Load merchant on mount
  useEffect(() => {
    loadMerchant();
  }, [loadMerchant]);

  // Handle form submission
  const handleFormSubmit = useCallback(
    async (formData: CreateMerchantRequest) => {
      try {
        setIsSaving(true);
        await updateMerchant(merchantId, formData);
        await loadMerchant(); // Reload merchant data
        setIsEditing(false);
        toast({
          title: 'Thành công',
          description: 'Thông tin đối tác đã được cập nhật.',
        });
      } catch (error) {
        console.error('Failed to update đối tác:', error);
        toast({
          title: 'Lỗi',
          description: 'Không thể cập nhật thông tin đối tác.',
          variant: 'destructive',
        });
        throw error; // Re-throw to let MerchantForm handle it
      } finally {
        setIsSaving(false);
      }
    },
    [merchantId, loadMerchant, toast],
  );

  // Handle cancel edit
  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
  }, []);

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
      <div className="flex w-full min-h-screen bg-gray-50">
        <main className="flex-1 p-8">
          <div className="flex justify-center items-center h-full">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Đang tải thông tin đối tác...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!merchant) {
    return (
      <div className="flex w-full min-h-screen bg-gray-50">
        <main className="flex-1 p-8">
          <div className="flex justify-center items-center h-full">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Không tìm thấy đối tác</h2>
              <p className="text-muted-foreground mb-4">Đối tác không tồn tại hoặc đã bị xóa.</p>
              <Button onClick={() => navigate({ to: ROUTES.MERCHANT_MANAGEMENT } as never)}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại danh sách
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // If in editing mode, show the form
  if (isEditing) {
    return (
      <TablePageLayout>
        <div className="flex-1 w-full  min-h-screen">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => navigate({ to: '/merchant-management' } as never)}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Chỉnh sửa: {merchant.name}</h1>
                <p className="text-muted-foreground">
                  ID: {merchant.id} • Tạo lúc: {formatDate(merchant.created_at)}
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <MerchantForm
            merchant={merchant}
            onSubmit={handleFormSubmit}
            onCancel={handleCancelEdit}
            isLoading={isSaving}
          />
        </div>
      </TablePageLayout>
    );
  }

  // View mode - display merchant information
  return (
    <TablePageLayout>
      <div className="flex-1 w-full min-h-screen">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate({ to: ROUTES.MERCHANT_MANAGEMENT } as never)}
              className="cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Chi tiết đối tác: {merchant.name}</h1>
              <p className="text-muted-foreground"> Tạo lúc: {formatDate(merchant.created_at)}</p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <Button onClick={() => setIsEditing(true)} className="cursor-pointer">
              <Edit2 className="h-4 w-4" />
              Chỉnh sửa
            </Button>
          </div>
        </div>

        {/* TabPanel Layout */}
        <TabPanelRoot defaultValue="item-1" className="space-y-6">
          <TabPanelList>
            <TabPanelTrigger value="item-1" className="cursor-pointer">
              Thông tin cơ bản
            </TabPanelTrigger>
            <TabPanelTrigger value="item-2" className="cursor-pointer">
              Món ăn
            </TabPanelTrigger>
          </TabPanelList>
          <TabPanelContent value="item-1">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Information */}
              <div className="lg:col-span-2 space-y-6">
                {/* Basic Info Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Thông tin cơ bản</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Name */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-muted-foreground">Tên đối tác</h3>
                      <p className="text-lg font-semibold">{merchant.name}</p>
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-muted-foreground">Mô tả</h3>
                      <p className="text-sm">{merchant.description || 'Chưa có mô tả'}</p>
                    </div>

                    {/* Status */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-muted-foreground">Trạng thái</h3>
                      <div className="flex items-center gap-2">
                        <div
                          className={`size-1.5 rounded-full ${merchant.is_active ? 'bg-[#10B672]' : 'bg-[#FF4545]'}`}
                        ></div>
                        <span
                          className={`${merchant.is_active ? 'text-[#10B672]' : 'text-[#FF4545]'}`}
                        >
                          {merchant.is_active ? 'Hoạt động' : 'Không hoạt động'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Info Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Thông tin liên hệ
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Email */}
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Email liên hệ</p>
                        <p className="text-sm text-muted-foreground">
                          {merchant.contact_email || 'Chưa có email'}
                        </p>
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Số điện thoại</p>
                        <p className="text-sm text-muted-foreground">
                          {merchant.contact_phone || 'Chưa có số điện thoại'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Operating Hours Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Giờ hoạt động
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {formatOperatingHours(
                            merchant.operating_hours_start,
                            merchant.operating_hours_end,
                          )}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Images Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ImageIcon className="h-5 w-5" />
                      Hình ảnh
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Cover Image */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-muted-foreground">Ảnh bìa</h3>
                      {getImageUrl(merchant.cover_image) ? (
                        <img
                          src={getImageUrl(merchant.cover_image, 'medium')!}
                          alt="Cover"
                          className="w-full h-32 object-cover rounded-md"
                          onError={(e) => {
                            // Fallback to placeholder when image fails to load
                            e.currentTarget.src = '/place-holder-image.jpg';
                            e.currentTarget.onerror = () => {
                              // If placeholder also fails, hide the image
                              e.currentTarget.style.display = 'none';
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                const placeholder = document.createElement('div');
                                placeholder.className =
                                  'w-full h-32 bg-gray-100 rounded-md flex items-center justify-center';
                                placeholder.innerHTML =
                                  '<svg class="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                                parent.appendChild(placeholder);
                              }
                            };
                          }}
                        />
                      ) : (
                        <div className="w-full h-32 bg-gray-100 rounded-md flex items-center justify-center">
                          <img
                            src="/place-holder-image.jpg"
                            alt="Placeholder"
                            className="w-full h-32 object-cover rounded-md opacity-60"
                            onError={(e) => {
                              // If placeholder fails, show icon
                              e.currentTarget.style.display = 'none';
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                parent.innerHTML =
                                  '<svg class="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                              }
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Logo */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium text-muted-foreground">Logo</h3>
                      {getImageUrl(merchant.logo_image) ? (
                        <img
                          src={getImageUrl(merchant.logo_image, 'medium')!}
                          alt="Logo"
                          className="w-16 h-16 object-cover rounded-md"
                          onError={(e) => {
                            // Fallback to placeholder when image fails to load
                            e.currentTarget.src = '/place-holder-image.jpg';
                            e.currentTarget.onerror = () => {
                              // If placeholder also fails, hide the image
                              e.currentTarget.style.display = 'none';
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                const placeholder = document.createElement('div');
                                placeholder.className =
                                  'w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center';
                                placeholder.innerHTML =
                                  '<svg class="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                                parent.appendChild(placeholder);
                              }
                            };
                          }}
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center">
                          <img
                            src="/place-holder-image.jpg"
                            alt="Placeholder"
                            className="w-16 h-16 object-cover rounded-md opacity-60"
                            onError={(e) => {
                              // If placeholder fails, show icon
                              e.currentTarget.style.display = 'none';
                              const parent = e.currentTarget.parentElement;
                              if (parent) {
                                parent.innerHTML =
                                  '<svg class="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>';
                              }
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Stats Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Thống kê</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Ngày tạo:</span>
                      <span className="text-sm font-medium">{formatDate(merchant.created_at)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Cập nhật gần nhất:</span>
                      <span className="text-sm font-medium">{formatDate(merchant.updated_at)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Số món ăn:</span>
                      <span className="text-sm font-medium">
                        {merchant.food_items?.length || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Số đơn hàng:</span>
                      <span className="text-sm font-medium">
                        {merchant.merchant_orders?.length || 0}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabPanelContent>
          <TabPanelContent value="item-2">
            <FoodItemsTab merchantId={merchant.id} />
          </TabPanelContent>
        </TabPanelRoot>
      </div>
    </TablePageLayout>
  );
}
