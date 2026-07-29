// Form component for creating and editing merchants
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, Upload, X, ImageIcon } from 'lucide-react';
import { CreateMerchantRequest, Merchant, MerchantImage } from '../../types/merchant';
import {
  ImageUploadResponse,
  uploadMerchantCoverImage,
  uploadMerchantLogoImage,
} from '../../api/merchant';

interface MerchantFormProps {
  merchant?: Merchant; // If provided, this is edit mode
  onSubmit: (data: CreateMerchantRequest) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

interface ImageUploadState {
  file: File | null;
  preview: string | null;
  isUploading: boolean;
  uploadedImage: ImageUploadResponse | null;
}

const MerchantForm: React.FC<MerchantFormProps> = React.memo(
  ({ merchant, onSubmit, onCancel, isLoading = false }) => {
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

    // Helper: chuyển chuỗi giờ sang số phút để so sánh
    function toMinutes(str: string) {
      const [h, m] = str.split(':');
      return Number(h) * 60 + Number(m);
    }

    // Form state
    const [formData, setFormData] = useState<CreateMerchantRequest>({
      name: '',
      description: '',
      contact_phone: '',
      contact_email: '',
      operating_hours_start: '',
      operating_hours_end: '',
      cover_image: null,
      logo_image: null,
      is_active: true,
    });

    // Image upload states
    const [coverImage, setCoverImage] = useState<ImageUploadState>({
      file: null,
      preview: null,
      isUploading: false,
      uploadedImage: null,
    });

    const [logoImage, setLogoImage] = useState<ImageUploadState>({
      file: null,
      preview: null,
      isUploading: false,
      uploadedImage: null,
    });

    // File input refs
    const coverImageInputRef = useRef<HTMLInputElement>(null);
    const logoImageInputRef = useRef<HTMLInputElement>(null);

    // Validation errors
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Initialize form with merchant data in edit mode
    useEffect(() => {
      if (merchant) {
        setFormData({
          name: merchant.name || '',
          description: merchant.description || '',
          contact_phone: merchant.contact_phone || '',
          contact_email: merchant.contact_email || '',
          operating_hours_start: merchant.operating_hours_start || '',
          operating_hours_end: merchant.operating_hours_end || '',
          cover_image: merchant.cover_image || null,
          logo_image: merchant.logo_image || null,
          is_active: merchant.is_active ?? true,
        });
      }
    }, [merchant]);

    // Validate form data
    const validateForm = useCallback(() => {
      const newErrors: Record<string, string> = {};

      // Required fields
      if (!formData.name?.trim()) {
        newErrors.name = 'Tên đối tác là bắt buộc';
      }
      if (!formData.contact_email?.trim()) {
        newErrors.contact_email = 'Email liên hệ là bắt buộc';
      }
      if (!formData.contact_phone?.trim()) {
        newErrors.contact_phone = 'Số điện thoại là bắt buộc';
      }

      // Operating hours required validation
      if (!formData.operating_hours_start?.trim()) {
        newErrors.operating_hours_start = 'Giờ mở cửa là bắt buộc';
      }
      if (!formData.operating_hours_end?.trim()) {
        newErrors.operating_hours_end = 'Giờ đóng cửa là bắt buộc';
      }

      // Email validation
      if (formData.contact_email && !/\S+@\S+\.\S+/.test(formData.contact_email)) {
        newErrors.contact_email = 'Email không hợp lệ';
      }

      // Phone validation (simple check for Vietnamese phone numbers)
      if (
        formData.contact_phone &&
        !/^(\+84|84|0)[0-9]{8,9}$/.test(formData.contact_phone.replace(/\s/g, ''))
      ) {
        newErrors.contact_phone = 'Số điện thoại không hợp lệ';
      }

      // Operating hours validation
      if (formData.operating_hours_start && formData.operating_hours_end) {
        const startTime = formData.operating_hours_start;
        const endTime = formData.operating_hours_end;

        // Accept both HH:mm and HH:mm:ss
        const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/;

        if (!timeRegex.test(startTime)) {
          newErrors.operating_hours_start = 'Định dạng giờ không hợp lệ (HH:mm hoặc HH:mm:ss)';
        }

        if (!timeRegex.test(endTime)) {
          newErrors.operating_hours_end = 'Định dạng giờ không hợp lệ (HH:mm hoặc HH:mm:ss)';
        }

        // So sánh giờ (chuyển về số phút để so sánh)
        if (
          timeRegex.test(startTime) &&
          timeRegex.test(endTime) &&
          toMinutes(startTime) >= toMinutes(endTime)
        ) {
          newErrors.operating_hours_end = 'Giờ đóng cửa phải sau giờ mở cửa';
        }
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData]);

    // Handle input changes
    const handleInputChange = useCallback(
      (field: keyof CreateMerchantRequest, value: string | boolean) => {
        setFormData((prev) => ({
          ...prev,
          [field]: value,
        }));
        // Clear error for this field when user starts typing
        if (errors[field]) {
          setErrors((prev) => ({
            ...prev,
            [field]: '',
          }));
        }
      },
      [errors],
    );

    // Handle file selection
    const handleFileSelect = useCallback((type: 'cover' | 'logo', file: File | null) => {
      if (!file) return;

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        alert('Chỉ chấp nhận file ảnh (JPEG, PNG, WebP)');
        return;
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        alert('Kích thước file tối đa là 10MB');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const preview = e.target?.result as string;

        if (type === 'cover') {
          setCoverImage({
            file,
            preview,
            isUploading: false,
            uploadedImage: null,
          });
        } else {
          setLogoImage({
            file,
            preview,
            isUploading: false,
            uploadedImage: null,
          });
        }
      };
      reader.readAsDataURL(file);
    }, []);

    const uploadImages = useCallback(async () => {
      if (!merchant?.id) return; // Only upload in edit mode

      const uploadPromises: Promise<void>[] = [];

      // Upload cover image if selected
      if (coverImage.file) {
        uploadPromises.push(
          (async () => {
            setCoverImage((prev) => ({ ...prev, isUploading: true }));
            try {
              const response = await uploadMerchantCoverImage(merchant.id, coverImage.file!);
              setCoverImage((prev) => ({
                ...prev,
                isUploading: false,
                uploadedImage: response,
              }));
              // Update form data with new image object structure
              const imageObject: MerchantImage = {
                id: response.id,
                sizes: response.sizes,
                uploadedAt: response.uploadedAt,
                originalName: response.originalName,
              };
              setFormData((prev) => ({
                ...prev,
                cover_image: imageObject,
              }));
            } catch (error) {
              setCoverImage((prev) => ({ ...prev, isUploading: false }));
              throw error;
            }
          })(),
        );
      }

      // Upload logo image if selected
      if (logoImage.file) {
        uploadPromises.push(
          (async () => {
            setLogoImage((prev) => ({ ...prev, isUploading: true }));
            try {
              const response = await uploadMerchantLogoImage(merchant.id, logoImage.file!);
              setLogoImage((prev) => ({
                ...prev,
                isUploading: false,
                uploadedImage: response,
              }));
              // Update form data with new image object structure
              const imageObject: MerchantImage = {
                id: response.id,
                sizes: response.sizes,
                uploadedAt: response.uploadedAt,
                originalName: response.originalName,
              };
              setFormData((prev) => ({
                ...prev,
                logo_image: imageObject,
              }));
            } catch (error) {
              setLogoImage((prev) => ({ ...prev, isUploading: false }));
              throw error;
            }
          })(),
        );
      }

      await Promise.all(uploadPromises);
    }, [merchant?.id, coverImage.file, logoImage.file]);

    // Handle form submission
    const handleSubmit = useCallback(
      async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
          return;
        }

        if (merchant?.id) {
          await uploadImages();
        }

        // Chuẩn hoá giá trị logo_image và cover_image:
        // - Nếu user chọn ảnh mới: truyền file
        // - Nếu không chọn ảnh mới: truyền null khi tạo mới, hoặc giữ object MerchantImage khi edit
        let logoImageValue: File | MerchantImage | null = null;
        let coverImageValue: File | MerchantImage | null = null;
        if (logoImage.file) {
          logoImageValue = logoImage.file;
        } else if (merchant && merchant.logo_image) {
          logoImageValue = merchant.logo_image;
        } else {
          logoImageValue = null;
        }
        if (coverImage.file) {
          coverImageValue = coverImage.file;
        } else if (merchant && merchant.cover_image) {
          coverImageValue = merchant.cover_image;
        } else {
          coverImageValue = null;
        }

        // Gọi onSubmit với giá trị chuẩn hoá
        await onSubmit({
          ...formData,
          logo_image: logoImageValue as File | MerchantImage | null,
          cover_image: coverImageValue as File | MerchantImage | null,
        });
      },
      [
        formData,
        validateForm,
        onSubmit,
        logoImage.file,
        coverImage.file,
        merchant,
        merchant?.id,
        uploadImages,
      ],
    );

    // Remove image selection
    const removeImageSelection = useCallback((type: 'cover' | 'logo') => {
      if (type === 'cover') {
        setCoverImage({
          file: null,
          preview: null,
          isUploading: false,
          uploadedImage: null,
        });
        if (coverImageInputRef.current) {
          coverImageInputRef.current.value = '';
        }
      } else {
        setLogoImage({
          file: null,
          preview: null,
          isUploading: false,
          uploadedImage: null,
        });
        if (logoImageInputRef.current) {
          logoImageInputRef.current.value = '';
        }
      }
    }, []);

    // Render image upload component
    const renderImageUpload = (
      type: 'cover' | 'logo',
      label: string,
      currentImage: MerchantImage | string | null | undefined,
      imageState: ImageUploadState,
      inputRef: React.RefObject<HTMLInputElement | null>,
    ) => {
      const displayImage = imageState.preview || getImageUrl(currentImage, 'medium');
      const isUploading = imageState.isUploading;

      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-gray-400 transition-colors">
            {displayImage ? (
              <div className="relative">
                <img
                  src={displayImage}
                  alt={label}
                  className={`w-50 h-50 object-cover rounded-md ${
                    type === 'cover' ? 'h-32 w-32' : 'h-20 w-20'
                  } ${isUploading ? 'opacity-50' : ''}`}
                />
                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                )}
                {!isUploading && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6 cursor-pointer"
                    onClick={() => removeImageSelection(type)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ) : (
              <div
                className="flex flex-col items-center justify-center py-8 cursor-pointer"
                onClick={() => inputRef.current?.click()}
              >
                <ImageIcon className="h-12 w-12 text-gray-400 mb-2" />
                <p className="text-sm text-gray-500 text-center">
                  Nhấp để chọn {label.toLowerCase()}
                </p>
                <p className="text-xs text-gray-400 mt-1">JPEG, PNG, WebP (tối đa 10MB)</p>
              </div>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFileSelect(type, e.target.files?.[0] || null)}
          />
          {displayImage && !isUploading && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              className="cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              Thay đổi ảnh
            </Button>
          )}
        </div>
      );
    };

    const isSubmitting = isLoading || coverImage.isUploading || logoImage.isUploading;

    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>{merchant ? 'Chỉnh sửa đối tác' : 'Thêm đối tác mới'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column - Basic Information */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Thông tin cơ bản</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Name Field */}
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        Tên đối tác <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Nhập tên đối tác"
                        className={errors.name ? 'border-red-500' : ''}
                      />
                      {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                    </div>

                    {/* Description Field */}
                    <div className="space-y-2">
                      <Label htmlFor="description">Mô tả</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder="Nhập mô tả đối tác"
                        rows={3}
                        className={errors.description ? 'border-red-500' : ''}
                      />
                      {errors.description && (
                        <p className="text-sm text-red-500">{errors.description}</p>
                      )}
                    </div>

                    {/* Status Field */}
                    <div className="space-y-2">
                      <Label>Trạng thái</Label>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={formData.is_active}
                          onCheckedChange={(checked) => handleInputChange('is_active', checked)}
                        />
                        <Label>Kích hoạt đối tác</Label>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Thông tin liên hệ</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Email Field */}
                    <div className="space-y-2">
                      <Label htmlFor="contact_email">
                        Email liên hệ <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="contact_email"
                        type="email"
                        value={formData.contact_email}
                        onChange={(e) => handleInputChange('contact_email', e.target.value)}
                        placeholder="contact@merchant.com"
                        className={errors.contact_email ? 'border-red-500' : ''}
                      />
                      {errors.contact_email && (
                        <p className="text-sm text-red-500">{errors.contact_email}</p>
                      )}
                    </div>

                    {/* Phone Field */}
                    <div className="space-y-2">
                      <Label htmlFor="contact_phone">
                        Số điện thoại <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="contact_phone"
                        type="tel"
                        value={formData.contact_phone}
                        onChange={(e) => handleInputChange('contact_phone', e.target.value)}
                        placeholder="+84901234567"
                        className={errors.contact_phone ? 'border-red-500' : ''}
                      />
                      {errors.contact_phone && (
                        <p className="text-sm text-red-500">{errors.contact_phone}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Operating Hours & Images */}
              <div className="space-y-6">
                {/* Operating Hours */}
                <Card>
                  <CardHeader>
                    <CardTitle>Giờ hoạt động</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {/* Start Time */}
                      <div className="space-y-2">
                        <Label htmlFor="operating_hours_start">
                          Giờ mở cửa <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="operating_hours_start"
                          type="time"
                          step="1"
                          value={
                            formData.operating_hours_start
                              ? formData.operating_hours_start.split(':').slice(0, 2).join(':')
                              : ''
                          }
                          onChange={(e) =>
                            handleInputChange('operating_hours_start', e.target.value)
                          }
                          className={errors.operating_hours_start ? 'border-red-500' : ''}
                        />
                        {errors.operating_hours_start && (
                          <p className="text-sm text-red-500">{errors.operating_hours_start}</p>
                        )}
                      </div>

                      {/* End Time */}
                      <div className="space-y-2">
                        <Label htmlFor="operating_hours_end">
                          Giờ đóng cửa <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="operating_hours_end"
                          type="time"
                          step="1"
                          value={
                            formData.operating_hours_end
                              ? formData.operating_hours_end.split(':').slice(0, 2).join(':')
                              : ''
                          }
                          onChange={(e) => handleInputChange('operating_hours_end', e.target.value)}
                          className={errors.operating_hours_end ? 'border-red-500' : ''}
                        />
                        {errors.operating_hours_end && (
                          <p className="text-sm text-red-500">{errors.operating_hours_end}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Images */}
                <Card>
                  <CardHeader>
                    <CardTitle>Hình ảnh</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Cover Image */}
                    {renderImageUpload(
                      'cover',
                      'Ảnh bìa',
                      formData.cover_image instanceof File ? null : formData.cover_image,
                      coverImage,
                      coverImageInputRef,
                    )}

                    {/* Logo */}
                    {renderImageUpload(
                      'logo',
                      'Logo',
                      formData.logo_image instanceof File ? null : formData.logo_image,
                      logoImage,
                      logoImageInputRef,
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isSubmitting}
                className="cursor-pointer"
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting || isLoading} className="cursor-pointer">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {merchant ? 'Đang cập nhật...' : 'Đang tạo...'}
                  </>
                ) : merchant ? (
                  'Cập nhật'
                ) : (
                  'Tạo mới'
                )}
              </Button>
            </div>

            {/* Upload Info */}
            {merchant && (coverImage.file || logoImage.file) && (
              <Alert>
                <AlertDescription>
                  Hình ảnh sẽ được tải lên khi bạn nhấn "Cập nhật". Vui lòng chờ quá trình hoàn tất.
                </AlertDescription>
              </Alert>
            )}
          </form>
        </CardContent>
      </Card>
    );
  },
);

MerchantForm.displayName = 'MerchantForm';

export default MerchantForm;
