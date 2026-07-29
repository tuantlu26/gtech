import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import type {
  CreateFleetRequest,
  Fleet,
  UpdateFleetRequest,
} from '@/lib/fleet-service'
import { useCreateFleet, useUpdateFleet } from '@/hooks/useFleets'
import { useUploadFleetImage } from '@/hooks/useFleetImages'
import { fleetService } from '@/lib/fleet-service'

// Interface cho form data
interface FleetFormData {
  name: string
  phone: string
  contractStartDate: string
  vehicleCount: number
  isActive: boolean
  description: string
  policy: string
}

// Interface cho tài khoản ngân hàng
export interface BankAccount {
  id: string
  bankName: string
  accountNumber: string
  accountName: string
  notes?: string
}

// Khởi tạo form data mặc định
const getInitialFormData = (): FleetFormData => ({
  name: '',
  phone: '',
  contractStartDate: '',
  vehicleCount: 0,
  isActive: true,
  description: '',
  policy: '',
})

// Khởi tạo bank account mặc định
const getInitialBankAccount = (): BankAccount => ({
  id: '1',
  bankName: '',
  accountNumber: '',
  accountName: '',
})

/**
 * Custom hook để quản lý form state và logic cho FleetModal
 * Tách biệt logic khỏi UI component để dễ maintain và test
 */
export const useFleetForm = (
  fleet?: Fleet | null,
  onSuccess?: () => void,
  onClose?: () => void,
) => {
  // Mutations
  const createFleetMutation = useCreateFleet()
  const updateFleetMutation = useUpdateFleet()
  const uploadImageMutation = useUploadFleetImage()

  // Form state
  const [formData, setFormData] = useState<FleetFormData>(getInitialFormData())
  const [bankAccounts, setBankAccounts] = useState<Array<BankAccount>>([
    getInitialBankAccount(),
  ])
  const [originalIsActive, setOriginalIsActive] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const isEditMode = !!fleet

  // Khởi tạo form data từ fleet
  const initializeFormData = useCallback(() => {
    if (fleet) {
      setFormData({
        name: fleet.name || '',
        phone: fleet.phone_number || '',
        contractStartDate: '',
        vehicleCount: fleet.busCount || 0,
        isActive: fleet.is_active,
        description: fleet.description || '',
        policy: fleet.policy || '',
      })

      // Khởi tạo bank accounts từ fleet data
      if (fleet.bank_transfers && fleet.bank_transfers.length > 0) {
        const loadedAccounts = fleet.bank_transfers.map((transfer, index) => ({
          id: (index + 1).toString(),
          bankName: transfer.bank_name || '',
          accountName: transfer.account_name || '',
          accountNumber: transfer.account_number || '',
          notes: transfer.notes,
        }))
        setBankAccounts(loadedAccounts)
      } else {
        setBankAccounts([getInitialBankAccount()])
      }

      setOriginalIsActive(fleet.is_active)
    } else {
      setFormData(getInitialFormData())
      setBankAccounts([getInitialBankAccount()])
      setOriginalIsActive(true)
    }

    setErrors({})
    setSelectedImage(null)
  }, [fleet])

  // Reset form về trạng thái ban đầu
  const resetForm = useCallback(() => {
    setFormData(getInitialFormData())
    setBankAccounts([getInitialBankAccount()])
    setOriginalIsActive(true)
    setErrors({})
    setSelectedImage(null)
    setIsUploading(false)
  }, [])

  // Validate form data
  const validateForm = useCallback((): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Tên nhà xe là bắt buộc'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Điện thoại là bắt buộc'
    }

    // Validate bank accounts - bắt buộc phải có ít nhất 1 tài khoản hợp lệ
    const validBankAccounts = bankAccounts.filter(
      (account) =>
        account.bankName && account.accountName && account.accountNumber,
    )

    if (validBankAccounts.length === 0) {
      newErrors.bankAccounts = 'Phải có ít nhất 1 tài khoản ngân hàng hợp lệ'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData, bankAccounts])

  // Xử lý thay đổi input
  const handleInputChange = useCallback(
    (field: keyof FleetFormData, value: string | number | boolean) => {
      setFormData((prev) => ({ ...prev, [field]: value }))

      // Xóa lỗi khi user bắt đầu nhập
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: '' }))
      }
    },
    [errors],
  )

  // Xử lý thay đổi bank account
  const handleBankAccountChange = useCallback(
    (accountId: string, field: keyof BankAccount, value: string) => {
      setBankAccounts((prev) =>
        prev.map((account) =>
          account.id === accountId ? { ...account, [field]: value } : account,
        ),
      )
    },
    [],
  )

  // Thêm bank account mới
  const addBankAccount = useCallback(() => {
    const newId = Date.now().toString()
    setBankAccounts((prev) => [
      ...prev,
      {
        id: newId,
        bankName: '',
        accountNumber: '',
        accountName: '',
      },
    ])
  }, [])

  // Xóa bank account
  const removeBankAccount = useCallback((accountId: string) => {
    setBankAccounts((prev) => {
      if (prev.length > 1) {
        return prev.filter((account) => account.id !== accountId)
      }
      return prev
    })
  }, [])

  // Xử lý chọn hình ảnh
  const handleImageSelect = useCallback((file: File) => {
    // Validate file size (25MB max)
    if (file.size > 25 * 1024 * 1024) {
      toast.error('Kích thước file không được vượt quá 25MB')
      return
    }

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
      toast.error('Chỉ hỗ trợ file JPG, PNG, GIF')
      return
    }

    setSelectedImage(file)
  }, [])

  // Xóa hình ảnh đã chọn
  const removeSelectedImage = useCallback(() => {
    setSelectedImage(null)
  }, [])

  // Xử lý submit form
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!validateForm()) {
        return
      }

      try {
        setIsUploading(true)

        // Filter valid bank accounts
        const validBankAccounts = bankAccounts.filter(
          (account) =>
            account.bankName.trim() &&
            account.accountName.trim() &&
            account.accountNumber.trim(),
        )

        const bankTransfers = validBankAccounts.map((account) => ({
          bank_name: account.bankName.trim(),
          account_name: account.accountName.trim(),
          account_number: account.accountNumber.trim(),
          notes:
            account.notes && account.notes.trim()
              ? account.notes.trim()
              : 'Primary business account',
        }))

        if (isEditMode) {
          // Update mode
          const updateData: UpdateFleetRequest = {
            name: formData.name,
            description: formData.description,
            phone_number: formData.phone,
            policy: formData.policy,
            bank_transfers: bankTransfers,
          }

          await updateFleetMutation.mutateAsync({
            fleetId: fleet.id,
            updateData,
          })

          // Xử lý thay đổi trạng thái active/inactive
          if (formData.isActive !== originalIsActive) {
            if (formData.isActive) {
              await fleetService.activateFleet(fleet.id)
            } else {
              await fleetService.deactivateFleet(fleet.id)
            }
          }

          // Upload hình ảnh nếu có
          if (selectedImage) {
            await uploadImageMutation.mutateAsync({
              fleetId: fleet.id,
              file: selectedImage,
            })
          }

          toast.success('Cập nhật thông tin nhà xe thành công')
        } else {
          // Create mode
          const createData: CreateFleetRequest = {
            name: formData.name,
            description: formData.description,
            policy: formData.policy,
            phone_number: formData.phone,
            bank_transfers: bankTransfers,
          }

          const result = await createFleetMutation.mutateAsync(createData)

          // Upload hình ảnh nếu có
          if (selectedImage) {
            await fleetService.uploadFleetImage(result.id, selectedImage)
          }

          toast.success('Tạo nhà xe mới thành công')
        }

        onSuccess?.()
        onClose?.()
      } catch (error) {
        toast.error(
          isEditMode
            ? 'Có lỗi xảy ra khi cập nhật thông tin'
            : 'Có lỗi xảy ra khi tạo nhà xe',
        )
        console.error('Error with fleet operation:', error)
      } finally {
        setIsUploading(false)
      }
    },
    [
      validateForm,
      bankAccounts,
      isEditMode,
      fleet,
      formData,
      originalIsActive,
      selectedImage,
      updateFleetMutation,
      uploadImageMutation,
      createFleetMutation,
      onSuccess,
      onClose,
    ],
  )

  // Effect để khởi tạo form khi fleet thay đổi
  useEffect(() => {
    initializeFormData()
  }, [initializeFormData])

  return {
    // State
    formData,
    bankAccounts,
    errors,
    selectedImage,
    isUploading,
    isEditMode,

    // Actions
    handleInputChange,
    handleBankAccountChange,
    addBankAccount,
    removeBankAccount,
    handleImageSelect,
    removeSelectedImage,
    handleSubmit,
    resetForm,

    // Computed values
    getCurrentFleetImage: () => {
      if (fleet?.images && fleet.images.length > 0) {
        return fleet.images[0].sizes.medium || fleet.images[0].sizes.original
      }
      return null
    },
  }
}
