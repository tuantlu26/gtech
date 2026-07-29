import React, { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Upload, X } from 'lucide-react'
import type { CreateFleetRequest } from '@/lib/fleet-service'
import { PolicyEditor } from '@/components/PolicyEditor'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useCreateFleet } from '@/hooks/useFleets'
import { fleetService } from '@/lib/fleet-service'

export function CreateFleet() {
  const navigate = useNavigate()
  const createFleetMutation = useCreateFleet()

  const [formData, setFormData] = useState<CreateFleetRequest>({
    name: '',
    description: '',
    policy: '',
    phone_number: '',
    bank_transfers: [],
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Tên nhà xe là bắt buộc'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      setIsUploading(true)
      const result = await createFleetMutation.mutateAsync(formData)

      // Then upload image if selected
      if (selectedImage) {
        await fleetService.uploadFleetImage(result.id, selectedImage)
      }

      navigate({ to: '/fleets' })
    } catch (error) {
      console.error('Error creating fleet:', error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedImage(e.target.files[0])
    }
  }

  const removeSelectedImage = () => {
    setSelectedImage(null)
  }

  const handleInputChange = (
    field: keyof CreateFleetRequest,
    value: string,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          to="/fleets"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Quay lại danh sách nhà xe
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Tạo nhà xe mới</h1>
        <p className="text-gray-600 mt-1">
          Tạo một nhà xe mới để quản lý các xe buýt
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin nhà xe</CardTitle>
          <CardDescription>
            Điền thông tin cơ bản cho nhà xe mới
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Fleet Name */}
            <div>
              <Label htmlFor="name">Tên nhà xe *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Ví dụ: nhà xe Express"
                required
                className={errors.name ? 'border-red-500' : ''}
              />
              {errors.name && (
                <p className="text-sm text-red-600 mt-1">{errors.name}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">Mô tả</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  handleInputChange('description', e.target.value)
                }
                placeholder="Mô tả về nhà xe này..."
                rows={3}
              />
              <p className="text-sm text-muted-foreground mt-1">
                Mô tả ngắn gọn về nhà xe này (không bắt buộc)
              </p>
            </div>

            {/* Policy */}
            <div>
              <Label htmlFor="policy">Chính sách</Label>
              <PolicyEditor
                value={formData.policy || ''}
                onChange={(value) => handleInputChange('policy', value)}
              />
            </div>

            {/* Image Upload */}
            <div>
              <Label htmlFor="image">Hình ảnh nhà xe</Label>
              <div className="mt-2">
                {!selectedImage ? (
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
                    onClick={() =>
                      document.getElementById('image-input')?.click()
                    }
                  >
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      Click để chọn hình ảnh
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      JPG, PNG, GIF, WebP • Tối đa 5MB
                    </p>
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={URL.createObjectURL(selectedImage)}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2 h-6 w-6 p-0"
                      onClick={removeSelectedImage}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    <p className="text-xs text-gray-600 mt-2">
                      {selectedImage.name}
                    </p>
                  </div>
                )}
                <input
                  id="image-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageSelect}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Thêm hình ảnh đại diện cho nhà xe (không bắt buộc)
              </p>
            </div>

            {/* Error Display */}
            {createFleetMutation.error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">
                  Lỗi: {createFleetMutation.error.message}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-4 pt-6">
              <Link to="/fleets">
                <Button type="button" variant="outline" disabled={isUploading}>
                  Hủy
                </Button>
              </Link>
              <Button type="submit" disabled={isUploading}>
                {isUploading ? 'Đang tạo...' : 'Tạo nhà xe'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
