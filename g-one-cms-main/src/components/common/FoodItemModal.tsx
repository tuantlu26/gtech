import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FoodItem,
  CreateFoodItemRequest,
  UpdateFoodItemRequest,
  FoodItemTag,
  FOOD_ITEM_TAG_OPTIONS,
  getFoodItemTagLabel,
} from '../../types/foodItem';
import { useFoodItems } from '../../hooks/useFoodItems';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from '../ui/use-toast';
import { X, Upload, Trash2, Star, StarOff, Eye, Edit2, AlertCircle } from 'lucide-react';

// Types cho modal modes
export type ModalMode = 'create' | 'edit' | 'view' | 'delete';

interface FoodItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: ModalMode;
  foodItem?: FoodItem | null; // Food item để edit/view/delete
  merchantId?: string; // Required for create mode
}

// Validation types
interface ValidationErrors {
  name?: string;
  price?: string;
}

// Validation rules
const VALIDATION_RULES = {
  name: {
    minLength: 2,
    maxLength: 100,
    required: true,
  },
  price: {
    min: 100, // Giá tối thiểu 1,000 VNĐ
    max: 10000000, // Giá tối đa 10,000,000 VNĐ
    required: true,
  },
};

/**
 * Modal dùng chung cho các thao tác CRUD với food items
 * Hỗ trợ tạo mới, chỉnh sửa, xem chi tiết, xóa và upload ảnh
 */
export const FoodItemModal: React.FC<FoodItemModalProps> = React.memo(
  ({ isOpen, onClose, mode, foodItem, merchantId }) => {
    // Form state
    const [formData, setFormData] = useState<CreateFoodItemRequest>({
      merchant_id: merchantId || '',
      name: '',
      description: '',
      price: 0,
      image_url: '',
      is_available: true,
      is_highlighted: false,
      tag: 'food', // Default tag
    });

    // Validation state
    const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
    const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

    // Upload state
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');

    // Modal mode state để handle chuyển từ view sang edit
    const [currentMode, setCurrentMode] = useState<ModalMode>(mode);

    // Validation functions
    const validateName = useCallback((name: string): string | undefined => {
      if (!name.trim()) {
        return 'Tên món ăn không được để trống';
      }
      if (name.trim().length < VALIDATION_RULES.name.minLength) {
        return `Tên món ăn phải có ít nhất ${VALIDATION_RULES.name.minLength} ký tự`;
      }
      if (name.trim().length > VALIDATION_RULES.name.maxLength) {
        return `Tên món ăn không được vượt quá ${VALIDATION_RULES.name.maxLength} ký tự`;
      }
      // Kiểm tra ký tự đặc biệt không hợp lệ
      const invalidChars = /[<>{}[\]\\\/]/;
      if (invalidChars.test(name)) {
        return 'Tên món ăn không được chứa các ký tự đặc biệt: < > { } [ ] \\ /';
      }
      return undefined;
    }, []);

    const validatePrice = useCallback((price: number): string | undefined => {
      if (!price || price === 0) {
        return 'Giá món ăn không được để trống';
      }
      if (price < VALIDATION_RULES.price.min) {
        return `Giá món ăn phải ít nhất ${VALIDATION_RULES.price.min.toLocaleString('vi-VN')}đ`;
      }
      if (price > VALIDATION_RULES.price.max) {
        return `Giá món ăn không được vượt quá ${VALIDATION_RULES.price.max.toLocaleString('vi-VN')}đ`;
      }
      return undefined;
    }, []);

    // Validate form data
    const validateForm = useCallback((): boolean => {
      const errors: ValidationErrors = {};

      const nameError = validateName(formData.name);
      if (nameError) errors.name = nameError;

      const priceError = validatePrice(formData.price);
      if (priceError) errors.price = priceError;

      setValidationErrors(errors);
      return Object.keys(errors).length === 0;
    }, [formData.name, formData.price, validateName, validatePrice]);

    // Real-time validation when user types
    const validateField = useCallback(
      (field: keyof ValidationErrors, value: string | number) => {
        if (!hasAttemptedSubmit) return; // Only validate after first submit attempt

        const errors = { ...validationErrors };

        if (field === 'name') {
          const error = validateName(value as string);
          if (error) {
            errors.name = error;
          } else {
            delete errors.name;
          }
        } else if (field === 'price') {
          const error = validatePrice(value as number);
          if (error) {
            errors.price = error;
          } else {
            delete errors.price;
          }
        }

        setValidationErrors(errors);
      },
      [hasAttemptedSubmit, validationErrors, validateName, validatePrice],
    );

    // Hooks
    const {
      createFoodItem,
      isCreatingFoodItem,
      updateFoodItem,
      isUpdatingFoodItem,
      deleteFoodItem,
      isDeletingFoodItem,
      highlightFoodItem,
      isHighlightingFoodItem,
      unhighlightFoodItem,
      isUnhighlightingFoodItem,
      uploadImage,
      isUploadingImage,
      uploadImageData,
    } = useFoodItems();

    // Sync currentMode with prop mode
    useEffect(() => {
      setCurrentMode(mode);
    }, [mode]);

    // Reset validation when modal opens/closes or mode changes
    useEffect(() => {
      setValidationErrors({});
      setHasAttemptedSubmit(false);
    }, [isOpen, currentMode]);

    // Initialize form data when foodItem changes
    useEffect(() => {
      if (foodItem && (currentMode === 'edit' || currentMode === 'view')) {
        setFormData({
          merchant_id: foodItem.merchant_id,
          name: foodItem.name,
          description: foodItem.description || '',
          price: foodItem.price,
          image_url: foodItem.image_url || '',
          is_available: foodItem.is_available,
          is_highlighted: foodItem.is_highlighted,
          tag: foodItem.tag,
        });
        setPreviewUrl(foodItem.image_url || '');
      } else if (currentMode === 'create') {
        setFormData({
          merchant_id: merchantId || '',
          name: '',
          description: '',
          price: 0,
          image_url: '',
          is_available: true,
          is_highlighted: false,
          tag: 'food', // Default tag
        });
        setPreviewUrl('');
      }
    }, [foodItem, currentMode, merchantId]);

    // Update image_url when upload completes
    useEffect(() => {
      if (uploadImageData?.sizes?.medium) {
        setFormData((prev) => ({
          ...prev,
          image_url: uploadImageData.sizes.medium,
        }));
        setPreviewUrl(uploadImageData.sizes.medium);
        toast({
          title: 'Upload thành công',
          description: 'Ảnh đã được upload và cập nhật.',
        });
      }
    }, [uploadImageData]);

    // Handle file selection
    const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        // Validate file type
        if (!file.type.startsWith('image/')) {
          toast({
            title: 'Lỗi',
            description: 'Vui lòng chọn file ảnh.',
            variant: 'destructive',
          });
          return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
          toast({
            title: 'Lỗi',
            description: 'Kích thước file không được vượt quá 5MB.',
            variant: 'destructive',
          });
          return;
        }

        setSelectedFile(file);

        // Create preview URL
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreviewUrl(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    }, []);

    // Handle upload image
    const handleUploadImage = useCallback(() => {
      if (!selectedFile) {
        toast({
          title: 'Lỗi',
          description: 'Vui lòng chọn ảnh để upload.',
          variant: 'destructive',
        });
        return;
      }

      if (!foodItem?.id) {
        toast({
          title: 'Lỗi',
          description: 'Cần có food item để upload ảnh.',
          variant: 'destructive',
        });
        return;
      }

      uploadImage({
        id: foodItem.id,
        file: selectedFile,
        generateWebP: true,
      });
    }, [selectedFile, foodItem?.id, uploadImage]);

    // Handle form input changes
    const handleInputChange = useCallback(
      (field: keyof CreateFoodItemRequest, value: string | number | boolean | FoodItemTag) => {
        setFormData((prev) => ({
          ...prev,
          [field]: value,
        }));

        // Real-time validation for name and price
        if (field === 'name' || field === 'price') {
          validateField(field as keyof ValidationErrors, value as string | number);
        }
      },
      [validateField],
    );

    // Handle form submission
    const handleSubmit = useCallback(
      (e: React.FormEvent) => {
        e.preventDefault();
        setHasAttemptedSubmit(true);

        // Validate form before submission
        if (!validateForm()) {
          return;
        }

        if (currentMode === 'create') {
          createFoodItem(formData, {
            onSuccess: async (createdItem) => {
              // Nếu có file ảnh, upload sau khi tạo thành công
              if (selectedFile && createdItem?.id) {
                try {
                  const uploadRes = await uploadImage({
                    id: createdItem.id,
                    file: selectedFile,
                    generateWebP: true,
                  });
                  type ImageUploadRes = { sizes?: { medium?: string } };
                  const uploadResTyped = uploadRes as unknown as ImageUploadRes;
                  if (uploadResTyped?.sizes?.medium) {
                    await updateFoodItem({
                      id: createdItem.id,
                      data: { image_url: uploadResTyped.sizes.medium },
                    });
                  }
                } catch (err) {
                  toast({
                    title: 'Lỗi',
                    description: 'Tạo món ăn thành công nhưng upload ảnh thất bại.',
                    variant: 'destructive',
                  });
                  onClose();
                  return;
                }
              }
              toast({
                title: 'Thành công',
                description: 'Tạo món ăn mới thành công.',
              });
              onClose();
            },
            onError: (error: unknown) => {
              toast({
                title: 'Lỗi',
                description: (error as Error)?.message || 'Có lỗi xảy ra khi tạo món ăn.',
                variant: 'destructive',
              });
            },
          });
        } else if (currentMode === 'edit' && foodItem?.id) {
          const updateData: UpdateFoodItemRequest = {
            name: formData.name,
            description: formData.description,
            price: formData.price,
            image_url: formData.image_url,
            is_available: formData.is_available,
            is_highlighted: formData.is_highlighted,
            tag: formData.tag,
          };

          updateFoodItem(
            { id: foodItem.id, data: updateData },
            {
              onSuccess: async () => {
                // Nếu user chọn ảnh mới, upload sau khi update thành công
                if (selectedFile) {
                  try {
                    const uploadRes = await uploadImage({
                      id: foodItem.id,
                      file: selectedFile,
                      generateWebP: true,
                    });
                    type ImageUploadRes = { sizes?: { medium?: string } };
                    const uploadResTyped = uploadRes as unknown as ImageUploadRes;
                    if (uploadResTyped?.sizes?.medium) {
                      await updateFoodItem({
                        id: foodItem.id,
                        data: { image_url: uploadResTyped.sizes.medium },
                      });
                    }
                  } catch (err) {
                    toast({
                      title: 'Lỗi',
                      description: 'Cập nhật món ăn thành công nhưng upload ảnh thất bại.',
                      variant: 'destructive',
                    });
                    onClose();
                    return;
                  }
                }
                toast({
                  title: 'Thành công',
                  description: 'Cập nhật món ăn thành công.',
                });
                onClose();
              },
              onError: (error: unknown) => {
                toast({
                  title: 'Lỗi',
                  description: (error as Error)?.message || 'Có lỗi xảy ra khi cập nhật món ăn.',
                  variant: 'destructive',
                });
              },
            },
          );
        }
      },
      [
        currentMode,
        formData,
        foodItem?.id,
        createFoodItem,
        updateFoodItem,
        onClose,
        selectedFile,
        uploadImage,
        validateForm,
      ],
    );

    // Handle delete
    const handleDelete = useCallback(() => {
      if (!foodItem?.id) return;

      deleteFoodItem(foodItem.id, {
        onSuccess: () => {
          toast({
            title: 'Thành công',
            description: 'Xóa món ăn thành công.',
          });
          onClose();
        },
        onError: (error: unknown) => {
          toast({
            title: 'Lỗi',
            description: (error as Error)?.message || 'Có lỗi xảy ra khi xóa món ăn.',
            variant: 'destructive',
          });
        },
      });
    }, [foodItem?.id, deleteFoodItem, onClose]);

    // Handle highlight toggle
    const handleHighlightToggle = useCallback(() => {
      if (!foodItem?.id) return;

      const action = foodItem.is_highlighted ? unhighlightFoodItem : highlightFoodItem;
      const actionText = foodItem.is_highlighted ? 'bỏ đánh dấu' : 'đánh dấu';

      action(foodItem.id, {
        onSuccess: () => {
          toast({
            title: 'Thành công',
            description: `${actionText} món ăn nổi bật thành công.`,
          });
        },
        onError: (error: unknown) => {
          toast({
            title: 'Lỗi',
            description: (error as Error)?.message || `Có lỗi xảy ra khi ${actionText} món ăn.`,
            variant: 'destructive',
          });
        },
      });
    }, [foodItem?.id, foodItem?.is_highlighted, highlightFoodItem, unhighlightFoodItem]);

    // Handle switch to edit mode
    const handleSwitchToEdit = useCallback(() => {
      setCurrentMode('edit');
    }, []);

    // Modal title based on mode
    const modalTitle = useMemo(() => {
      switch (currentMode) {
        case 'create':
          return 'Tạo món ăn mới';
        case 'edit':
          return 'Chỉnh sửa món ăn';
        case 'view':
          return 'Chi tiết món ăn';
        case 'delete':
          return 'Xóa món ăn';
        default:
          return 'Food Item';
      }
    }, [currentMode]);

    // Check if form is readonly
    const isReadonly = currentMode === 'view' || currentMode === 'delete';

    // Loading state
    const isLoading = isCreatingFoodItem || isUpdatingFoodItem || isDeletingFoodItem;

    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="!max-w-6xl h-[95vh] flex flex-col" style={{ maxWidth: '72rem' }}>
          <DialogHeader className="space-y-3 flex-shrink-0">
            <DialogTitle className="flex items-center gap-3 text-xl">
              {currentMode === 'view' && <Eye className="h-6 w-6" />}
              {currentMode === 'edit' && <Edit2 className="h-6 w-6" />}
              {currentMode === 'delete' && <Trash2 className="h-6 w-6 text-destructive" />}
              {modalTitle}
            </DialogTitle>
            <DialogDescription className="text-base">
              {currentMode === 'create' && 'Điền thông tin để tạo món ăn mới'}
              {currentMode === 'edit' && 'Chỉnh sửa thông tin món ăn'}
              {currentMode === 'view' && 'Xem chi tiết thông tin món ăn'}
              {currentMode === 'delete' && 'Xác nhận xóa món ăn này khỏi hệ thống'}
            </DialogDescription>
          </DialogHeader>

          {/* Scrollable content area */}
          <div className="flex-1 overflow-y-auto pr-2 pb-2">
            {currentMode === 'delete' ? (
              // Delete confirmation content
              <div className="space-y-6">
                <div className="p-6 border rounded-lg">
                  <h4 className="font-semibold mb-3 text-lg">{foodItem?.name}</h4>
                  <p className="text-base text-muted-foreground mb-3">{foodItem?.description}</p>
                  <div className="flex items-center gap-3 mb-3">
                    <Badge variant="outline" className="text-sm">
                      {foodItem?.tag && getFoodItemTagLabel(foodItem.tag)}
                    </Badge>
                    <span className="text-base font-semibold">
                      Giá: {foodItem?.price?.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>

                <p className="text-base text-destructive">
                  ⚠️ Hành động này không thể hoàn tác. Món ăn sẽ bị xóa vĩnh viễn khỏi hệ thống.
                </p>
              </div>
            ) : (
              // Form content
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Main layout: Image on left, form on right */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Image section - 1/3 width */}
                  <div className="space-y-4">
                    <Label className="text-lg font-semibold">Hình ảnh món ăn</Label>

                    {/* Square image preview */}
                    <div className="relative w-full aspect-square border rounded-lg overflow-hidden bg-gray-50">
                      {previewUrl ? (
                        <>
                          <img
                            src={previewUrl}
                            alt="Preview"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              // Fallback to placeholder when image fails to load
                              e.currentTarget.src = '/place-holder-image.jpg';
                            }}
                          />
                          {!isReadonly && (
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute top-2 right-2"
                              onClick={() => {
                                setPreviewUrl('');
                                setSelectedFile(null);
                                handleInputChange('image_url', '');
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </>
                      ) : (
                        // Placeholder when no image
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-center">
                            <img
                              src="/place-holder-image.jpg"
                              alt="Placeholder"
                              className="w-full h-full object-cover opacity-50"
                              onError={(e) => {
                                // Fallback to icon if placeholder image doesn't exist
                                e.currentTarget.style.display = 'none';
                                const parent = e.currentTarget.parentElement?.parentElement;
                                if (parent) {
                                  parent.innerHTML = `
                                    <div class="w-full h-full flex items-center justify-center bg-gray-100">
                                      <div class="text-center">
                                        <div class="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-lg flex items-center justify-center">
                                          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                                          </svg>
                                        </div>
                                        <p class="text-sm text-gray-500">Chưa có ảnh món ăn</p>
                                        <p class="text-xs text-gray-400">Chọn file để cập nhật ảnh</p>
                                      </div>
                                    </div>
                                  `;
                                }
                              }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="text-center">
                                <div className="w-12 h-12 mx-auto mb-2 bg-white/80 rounded-lg flex items-center justify-center backdrop-blur-sm">
                                  <Upload className="w-6 h-6 text-gray-600" />
                                </div>
                                <p className="text-sm text-gray-700 font-medium">Chưa có ảnh</p>
                                <p className="text-xs text-gray-500">Chọn file để cập nhật ảnh</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* File input and upload */}
                    {!isReadonly && (
                      <div className="space-y-3">
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            id="file-upload"
                          />
                          <div className="flex items-center justify-center w-full h-10 px-3 py-2 text-sm border border-input bg-background rounded-md cursor-pointer hover:bg-accent hover:text-accent-foreground">
                            <Upload className="h-4 w-4 mr-2" />
                            {selectedFile ? selectedFile.name : 'Chọn file ảnh...'}
                          </div>
                        </div>
                        {selectedFile && foodItem?.id && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleUploadImage}
                            disabled={isUploadingImage}
                            className="w-full text-sm"
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            {isUploadingImage ? 'Đang cập nhật...' : 'Cập nhật ảnh'}
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Image URL input */}
                    <div>
                      <Label htmlFor="image_url" className="text-sm font-medium">
                        URL ảnh
                      </Label>
                      <Input
                        id="image_url"
                        value={formData.image_url}
                        onChange={(e) => handleInputChange('image_url', e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        readOnly={isReadonly}
                        className="mt-1 text-sm"
                      />
                    </div>
                  </div>

                  {/* Form fields - 2/3 width */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Row 1: Name and Price */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="name" className="text-base font-medium">
                          Tên món ăn <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          placeholder="Nhập tên món ăn"
                          required
                          readOnly={isReadonly}
                          className={`mt-2 text-base h-12 ${validationErrors.name ? 'border-red-500 focus:border-red-500' : ''}`}
                        />
                        {validationErrors.name && (
                          <p className="text-xs text-red-500 mt-1 flex items-center">
                            <AlertCircle className="h-3 w-3 mr-1 flex-shrink-0" />
                            {validationErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="price" className="text-base font-medium">
                          Giá (VNĐ) <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="price"
                          type="number"
                          value={formData.price}
                          onChange={(e) => handleInputChange('price', Number(e.target.value))}
                          placeholder="0"
                          min="0"
                          required
                          readOnly={isReadonly}
                          className={`mt-2 text-base h-12 ${validationErrors.price ? 'border-red-500 focus:border-red-500' : ''}`}
                        />
                        {validationErrors.price && (
                          <p className="text-xs text-red-500 mt-1 flex items-center">
                            <AlertCircle className="h-3 w-3 mr-1 flex-shrink-0" />
                            {validationErrors.price}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 2: Tag */}
                    <div>
                      <Label htmlFor="tag" className="text-base font-medium">
                        Loại món *
                      </Label>
                      {isReadonly ? (
                        <div className="flex items-center h-12 mt-2">
                          <Badge variant="outline" className="text-base px-4 py-2">
                            {getFoodItemTagLabel(formData.tag)}
                          </Badge>
                        </div>
                      ) : (
                        <Select
                          value={formData.tag}
                          onValueChange={(value: FoodItemTag) => handleInputChange('tag', value)}
                        >
                          <SelectTrigger className="mt-2 text-base h-12">
                            <SelectValue placeholder="Chọn loại món" />
                          </SelectTrigger>
                          <SelectContent>
                            {FOOD_ITEM_TAG_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                                className="text-base"
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>

                    {/* Row 3: Description */}
                    <div>
                      <Label htmlFor="description" className="text-base font-medium">
                        Mô tả
                      </Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder="Mô tả món ăn"
                        rows={4}
                        readOnly={isReadonly}
                        className="mt-2 text-base"
                      />
                    </div>

                    {/* Row 4: Status controls */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <Label className="text-base font-medium">Trạng thái bán</Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            Món ăn có đang được bán hay không
                          </p>
                        </div>
                        <Switch
                          checked={formData.is_available}
                          onCheckedChange={(checked) => handleInputChange('is_available', checked)}
                          disabled={isReadonly}
                          className="scale-125"
                        />
                      </div>

                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <Label className="text-base font-medium">Món ăn nổi bật</Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            Đánh dấu món ăn này là nổi bật
                          </p>
                        </div>
                        <Switch
                          checked={formData.is_highlighted}
                          onCheckedChange={(checked) =>
                            handleInputChange('is_highlighted', checked)
                          }
                          disabled={isReadonly}
                          className="scale-125"
                        />
                      </div>
                    </div>

                    {/* View mode additional info */}
                    {currentMode === 'view' && foodItem && (
                      <>
                        <Separator />
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-6 text-base">
                            <div>
                              <Label className="font-medium">ID</Label>
                              <p className="mt-1 text-sm">{foodItem.id}</p>
                            </div>
                            <div>
                              <Label className="font-medium">Đối tác ID</Label>
                              <p className="mt-1 text-sm">{foodItem.merchant_id}</p>
                            </div>
                            <div>
                              <Label className="font-medium">Ngày tạo</Label>
                              <p className="mt-1 text-sm">
                                {new Date(foodItem.created_at).toLocaleString('vi-VN')}
                              </p>
                            </div>
                            <div>
                              <Label className="font-medium">Cập nhật lần cuối</Label>
                              <p className="mt-1 text-sm">
                                {new Date(foodItem.updated_at).toLocaleString('vi-VN')}
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-3 flex-wrap">
                            <div className="flex items-center gap-2">
                              <div
                                className={`size-1.5 rounded-full ${foodItem.is_available ? 'bg-[#10B672]' : 'bg-[#FF4545]'}`}
                              ></div>
                              <span
                                className={`${foodItem.is_available ? 'text-[#10B672]' : 'text-[#FF4545]'}`}
                              >
                                {foodItem.is_available ? 'Đang bán' : 'Ngừng bán'}
                              </span>
                            </div>
                            <Badge
                              variant={foodItem.is_highlighted ? 'default' : 'outline'}
                              className="text-sm px-3 py-1"
                            >
                              {foodItem.is_highlighted ? 'Nổi bật' : 'Thường'}
                            </Badge>
                            <Badge variant="outline" className="text-sm px-3 py-1">
                              {getFoodItemTagLabel(foodItem.tag)}
                            </Badge>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* Fixed action buttons at bottom */}
          <div className="flex-shrink-0 border-t pt-4 mt-4">
            <div className="flex justify-between">
              <div className="flex gap-3">
                {/* Highlight toggle for view mode */}
                {currentMode === 'view' && foodItem && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleHighlightToggle}
                    disabled={isHighlightingFoodItem || isUnhighlightingFoodItem}
                    className="text-base px-6 cursor-pointer"
                  >
                    {foodItem.is_highlighted ? (
                      <>
                        <StarOff className="h-5 w-5 mr-2" />
                        Bỏ nổi bật
                      </>
                    ) : (
                      <>
                        <Star className="h-5 w-5 mr-2" />
                        Đánh dấu nổi bật
                      </>
                    )}
                  </Button>
                )}

                {/* Switch to edit button for view mode */}
                {currentMode === 'view' && foodItem && (
                  <Button
                    type="button"
                    variant="default"
                    onClick={handleSwitchToEdit}
                    className="text-base px-6 cursor-pointer"
                  >
                    <Edit2 className="h-5 w-5 mr-2" />
                    Chỉnh sửa
                  </Button>
                )}
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="text-base px-6 cursor-pointer"
                >
                  {currentMode === 'view' ? 'Đóng' : 'Hủy'}
                </Button>

                {currentMode === 'delete' && (
                  <Button
                    variant="destructive"
                    onClick={handleDelete}
                    disabled={isDeletingFoodItem}
                    className="text-base px-6 cursor-pointer"
                  >
                    {isDeletingFoodItem ? 'Đang xóa...' : 'Xóa món ăn'}
                  </Button>
                )}

                {(currentMode === 'create' || currentMode === 'edit') && (
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="text-base px-6 cursor-pointer"
                    onClick={handleSubmit}
                  >
                    {isLoading
                      ? 'Đang xử lý...'
                      : currentMode === 'create'
                        ? 'Tạo món ăn'
                        : 'Cập nhật'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  },
);
