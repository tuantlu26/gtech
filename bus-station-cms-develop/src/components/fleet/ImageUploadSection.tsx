import React, { memo } from 'react'
import { Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ImageUploadSectionProps {
  selectedImage: File | null
  currentImageUrl: string | null
  onImageSelect: (file: File) => void
  onRemoveSelectedImage: () => void
}

/**
 * Component quản lý upload và hiển thị hình ảnh nhà xe
 * Tách riêng để tối ưu hóa performance và dễ maintain
 */
export const ImageUploadSection: React.FC<ImageUploadSectionProps> = memo(
  ({
    selectedImage,
    currentImageUrl,
    onImageSelect,
    onRemoveSelectedImage,
  }) => {
    // Xử lý click để mở file dialog
    const handleUploadClick = () => {
      document.getElementById('image-input')?.click()
    }

    // Xử lý chọn file
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.[0]) {
        onImageSelect(e.target.files[0])
      }
    }

    // Lấy URL để hiển thị ảnh
    const getDisplayImageUrl = () => {
      if (selectedImage) {
        return URL.createObjectURL(selectedImage)
      }
      return currentImageUrl
    }

    const displayImageUrl = getDisplayImageUrl()

    return (
      <div className="w-[120px] h-[120px]">
        {!displayImageUrl ? (
          // Upload placeholder khi chưa có ảnh
          <div
            className="w-[120px] h-[120px] border-2 border-dashed border-blue-500 rounded-lg p-8 text-center hover:border-blue-600 transition-colors cursor-pointer bg-blue-50 h-40 flex flex-col items-center justify-center"
            onClick={handleUploadClick}
          >
            <Upload className="h-8 w-8 text-blue-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-blue-600 mb-1">
              Tải lên ảnh nhà xe
            </p>
          </div>
        ) : (
          // Hiển thị ảnh khi đã có
          <div className="relative group">
            <img
              src={displayImageUrl}
              alt="Fleet preview"
              className="w-[120px] h-[120px] object-cover rounded-lg"
            />

            {/* Nút xóa ảnh - chỉ hiển thị khi có selectedImage (ảnh mới) */}
            {selectedImage && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2 h-5 w-5 p-0 rounded-full"
                onClick={onRemoveSelectedImage}
              >
                <X className="h-3 w-3" />
              </Button>
            )}

            {/* Nút cập nhật ảnh - hiển thị khi hover */}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="absolute bottom-2 left-2 h-6 px-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              onClick={handleUploadClick}
            >
              Cập nhật
            </Button>
          </div>
        )}

        {/* Ghi chú về giới hạn file */}
        <p className="text-xs text-gray-500 mt-2">
          Max size-25Mb.
          <br />
          Jpg, Png, Gif
        </p>

        {/* Hidden file input */}
        <input
          id="image-input"
          type="file"
          accept="image/jpeg,image/png,image/gif"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    )
  },
)

ImageUploadSection.displayName = 'ImageUploadSection'
