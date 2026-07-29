import { useCallback, useState } from 'react'
import { Plus, Upload } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface SearchByImageModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImageSelected?: (file: File) => void
}

const SearchByImageModal = ({
  open,
  onOpenChange,
  onImageSelected,
}: SearchByImageModalProps) => {
  const [dragActive, setDragActive] = useState(false)

  // Xử lý drag and drop
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)

      if (e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0]
        if (file.type.startsWith('image/')) {
          onImageSelected?.(file)
          onOpenChange(false)
        }
      }
    },
    [onImageSelected, onOpenChange],
  )

  // Xử lý chọn file từ input
  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.[0]) {
        const file = e.target.files[0]
        if (file.type.startsWith('image/')) {
          onImageSelected?.(file)
          onOpenChange(false)
        }
      }
      // Reset input để có thể chọn cùng file nhiều lần
      e.target.value = ''
    },
    [onImageSelected, onOpenChange],
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] p-6">
        <DialogHeader className="text-center">
          <DialogTitle className="text-xl font-semibold text-[#181818]">
            Tìm kiếm đối tượng bằng hình ảnh
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-4">
          {/* Drop Zone */}
          <div
            className={`w-full h-[160px] border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer ${
              dragActive
                ? 'border-[#2d5bff] bg-[#f0f4ff]'
                : 'border-[#e5e7eb] bg-[#fafafa]'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById('image-upload')?.click()}
          >
            <div className="w-12 h-12 rounded-full bg-[#f3f4f6] flex items-center justify-center">
              <Plus className="w-6 h-6 text-[#6b7280]" />
            </div>
            <p className="text-sm font-normal text-[#6b7280]">
              Kéo hình ảnh vào đây
            </p>
          </div>

          {/* Divider */}
          <div className="w-full flex items-center gap-4">
            <div className="flex-1 h-px bg-[#e5e7eb]"></div>
            <span className="text-xs font-bold text-[#9ca3af] tracking-wider">
              HOẶC
            </span>
            <div className="flex-1 h-px bg-[#e5e7eb]"></div>
          </div>

          {/* Upload Button */}
          <Button
            className="w-full bg-[#2d5bff] hover:bg-[#1e40af] text-white font-semibold py-3 px-6 rounded-lg flex items-center justify-center gap-2"
            onClick={() => document.getElementById('image-upload')?.click()}
          >
            <Upload className="w-4 h-4" />
            Tải ảnh lên
          </Button>

          {/* Hidden File Input */}
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default SearchByImageModal
