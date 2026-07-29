import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '../ui/dialog'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Eye, EyeOff } from 'lucide-react'

interface ChangePasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: { currentPassword: string; newPassword: string }) => void
}

// Modal đổi mật khẩu cá nhân, giống UI Figma
const ChangePasswordDialog: React.FC<ChangePasswordDialogProps> = ({
  open,
  onOpenChange,
  onSave,
}) => {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Vui lòng nhập đầy đủ thông tin')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu mới không khớp')
      return
    }
    onSave({ currentPassword, newPassword })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-8 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold mb-4">
            Đổi mật khẩu
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              type={showCurrent ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="bg-[#F6F7FB] font-semibold text-base pr-10"
              placeholder="Mật khẩu hiện tại"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              tabIndex={-1}
              onClick={() => setShowCurrent((v) => !v)}
            >
              {showCurrent ? <EyeOff /> : <Eye />}
            </button>
          </div>
          <div className="relative">
            <Input
              type={showNew ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="bg-[#F6F7FB] font-semibold text-base pr-10"
              placeholder="Mật khẩu mới"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              tabIndex={-1}
              onClick={() => setShowNew((v) => !v)}
            >
              {showNew ? <EyeOff /> : <Eye />}
            </button>
          </div>
          <div className="relative">
            <Input
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="bg-[#F6F7FB] font-semibold text-base pr-10"
              placeholder="Xác nhận mật khẩu mới"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              tabIndex={-1}
              onClick={() => setShowConfirm((v) => !v)}
            >
              {showConfirm ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
          <div className="flex justify-end gap-4 mt-6">
            <DialogClose asChild>
              <Button
                type="button"
                variant="secondary"
                className="bg-[#EEF2FF] text-[#3B5FFF] font-semibold px-8 py-2"
              >
                Bỏ qua
              </Button>
            </DialogClose>
            <Button
              type="submit"
              className="bg-[#3B5FFF] text-white font-semibold px-8 py-2"
            >
              Lưu
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default React.memo(ChangePasswordDialog)
