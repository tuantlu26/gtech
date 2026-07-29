import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '../ui/dialog'
import { Input } from '../ui/input'
import { Button } from '../ui/button'

interface EditProfileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: {
    fullName?: string
    phoneNumber?: string
    email?: string
    employeeId?: string
  }
  onSave: (data: {
    fullName: string
    phoneNumber: string
    email: string
  }) => void
}

// Modal chỉnh sửa thông tin cá nhân, giống UI Figma
const EditProfileDialog: React.FC<EditProfileDialogProps> = ({
  open,
  onOpenChange,
  employee,
  onSave,
}) => {
  const [fullName, setFullName] = useState(employee.fullName || '')
  const [phoneNumber, setPhoneNumber] = useState(employee.phoneNumber || '')
  const [email, setEmail] = useState(employee.email || '')

  // Khi mở lại dialog, reset form theo employee
  useEffect(() => {
    setFullName(employee.fullName || '')
    setPhoneNumber(employee.phoneNumber || '')
    setEmail(employee.email || '')
  }, [employee, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ fullName, phoneNumber, email })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-8 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold mb-4">
            Sửa thông tin của {employee.employeeId || ''}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-gray-500 text-sm mb-1">Tên hiển thị</div>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-[#F6F7FB] font-semibold text-base"
                required
              />
            </div>
            <div>
              <div className="text-gray-500 text-sm mb-1">Điện thoại</div>
              <Input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="bg-[#F6F7FB] font-semibold text-base"
                required
              />
            </div>
          </div>
          <div>
            <div className="text-gray-500 text-sm mb-1">Email</div>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#F6F7FB] font-semibold text-base"
              required
            />
          </div>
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

export default React.memo(EditProfileDialog)
