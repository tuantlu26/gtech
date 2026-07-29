import React, { memo } from 'react'
import { BankAccountSection } from './BankAccountSection'
import { ImageUploadSection } from './ImageUploadSection'
import type { Fleet } from '@/lib/fleet-service'
import { PolicyEditor } from '@/components/PolicyEditor'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { CustomModal } from '@/components/ui/custom-modal'
import { useFleetForm } from '@/hooks/useFleetForm'

interface FleetModalProps {
  isOpen: boolean
  onClose: () => void
  fleet?: Fleet | null // undefined = create mode, Fleet = edit mode
  onSuccess?: () => void
}

/**
 * Modal tạo mới và chỉnh sửa thông tin nhà xe
 * Đã được tối ưu hóa bằng cách tách logic vào custom hook và component con
 */
export const FleetModal: React.FC<FleetModalProps> = memo(
  ({ isOpen, onClose, fleet, onSuccess }) => {
    // Sử dụng custom hook để quản lý form state và logic
    const {
      formData,
      bankAccounts,
      errors,
      selectedImage,
      isUploading,
      isEditMode,
      handleInputChange,
      handleBankAccountChange,
      addBankAccount,
      removeBankAccount,
      handleImageSelect,
      removeSelectedImage,
      handleSubmit,
      // resetForm,
      getCurrentFleetImage,
    } = useFleetForm(fleet, onSuccess, onClose)

    // Xử lý đóng modal
    const handleClose = () => {
      // resetForm()
      onClose()
    }

    // Xử lý chọn file cho image upload
    const handleImageSelectWrapper = (file: File) => {
      handleImageSelect(file)
    }

    return (
      <CustomModal
        isOpen={isOpen}
        onClose={handleClose}
        title={isEditMode ? 'Chỉnh sửa nhà xe' : 'Thêm mới nhà xe'}
        className="w-full max-w-4xl h-[90vh] flex flex-col"
        contentClassName="flex flex-col h-full p-0"
      >
        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-6">
          <form className="space-y-6">
            <div className="flex flex-row gap-8">
              {/* Left Column - Image Upload */}
              <div className="space-y-6">
                <ImageUploadSection
                  selectedImage={selectedImage}
                  currentImageUrl={getCurrentFleetImage()}
                  onImageSelect={handleImageSelectWrapper}
                  onRemoveSelectedImage={removeSelectedImage}
                />
              </div>

              {/* Right Column - Basic Info */}
              <div className="flex-1 flex gap-6">
                {/* Column 1 */}
                <div className="flex-1 space-y-4">
                  {/* Tên nhà xe */}
                  <div className="relative">
                    <div className="bg-[#f8f8f8] rounded-lg">
                      <div className="px-4 py-1.5">
                        <div className="mb-1">
                          <Label className="text-[#5c5c5c] text-[12px] font-bold leading-[16px]">
                            Tên nhà xe <span className="text-red-500">*</span>
                          </Label>
                        </div>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) =>
                            handleInputChange('name', e.target.value)
                          }
                          placeholder="Nhập tên nhà xe..."
                          className={`border-0 bg-transparent p-1 h-auto text-[#181818] text-[14px] font-bold leading-[18px] focus:ring-0 focus:border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 rounded-lg ${errors.name ? 'text-red-500' : ''}`}
                        />
                        {errors.name && (
                          <p className="absolute top-full left-1 text-sm text-red-600 mt-1 z-10 bg-white px-1 rounded shadow-sm">
                            {errors.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Trạng thái hoạt động */}
                  <div className="h-[50px] flex items-center gap-3 ml-2">
                    <Label className="text-[#5c5c5c] text-[12px] font-bold leading-[16px]">
                      Trạng thái hoạt động
                    </Label>
                    <Switch
                      id="isActive"
                      checked={formData.isActive}
                      onCheckedChange={(checked) =>
                        handleInputChange('isActive', checked)
                      }
                      className="data-[state=checked]:bg-[#2d5bff] data-[state=unchecked]:bg-gray-300"
                    />
                  </div>
                </div>

                {/* Column 2 */}
                <div className="flex-1 space-y-4">
                  {/* Điện thoại */}
                  <div className="relative">
                    <div className="bg-[#f8f8f8] rounded-lg">
                      <div className="px-4 py-1.5">
                        <div className="mb-1">
                          <Label className="text-[#5c5c5c] text-[12px] font-bold leading-[16px]">
                            Điện thoại <span className="text-red-500">*</span>
                          </Label>
                        </div>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) =>
                            handleInputChange('phone', e.target.value)
                          }
                          placeholder="Nhập số điện thoại..."
                          className={`border-0 bg-transparent p-1 h-auto text-[#181818] text-[14px] font-bold leading-[18px] focus:ring-0 focus:border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 rounded-lg ${errors.phone ? 'text-red-500' : ''}`}
                        />
                        {errors.phone && (
                          <p className="absolute top-full left-1 text-sm text-red-600 mt-1 z-10 bg-white px-1 rounded shadow-sm">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mô tả */}
            <div className="mt-15">
              <Label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Mô tả
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  handleInputChange('description', e.target.value)
                }
                placeholder="Text"
                rows={6}
                maxLength={200}
                className="resize-none bg-gray-100"
              />
              <div className="text-right text-xs text-gray-500 mt-1">
                {formData.description.length}/200
              </div>
            </div>

            {/* Tài khoản ngân hàng - Sử dụng component riêng */}
            <BankAccountSection
              bankAccounts={bankAccounts}
              errors={errors}
              onBankAccountChange={handleBankAccountChange}
              onAddBankAccount={addBankAccount}
              onRemoveBankAccount={removeBankAccount}
            />

            {/* Chính sách - Full width */}
            <div>
              <Label
                htmlFor="policy"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Chính sách
              </Label>
              <PolicyEditor
                value={formData.policy}
                onChange={(value) => handleInputChange('policy', value)}
              />
            </div>
          </form>
        </div>

        {/* Fixed Buttons at bottom */}
        <div className="flex-shrink-0 bg-white border-t px-6 py-2">
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={handleClose}>
              Bỏ qua
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isUploading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isUploading ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </div>
        </div>
      </CustomModal>
    )
  },
)

FleetModal.displayName = 'FleetModal'
