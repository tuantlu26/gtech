import React, { useCallback, useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

interface CustomModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string | React.ReactNode
  children: React.ReactNode
  contentClassName?: string
  className?: string
}

// Custom Modal component với khả năng scroll
export const CustomModal = React.memo<CustomModalProps>(
  ({
    isOpen,
    onClose,
    title,
    children,
    contentClassName = '',
    className = '',
  }) => {
    // Đóng modal khi nhấn ESC
    const handleKeyDown = useCallback(
      (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose()
        }
      },
      [onClose],
    )

    // Ngăn scroll của body khi modal mở
    useEffect(() => {
      if (isOpen) {
        document.body.style.overflow = 'hidden'
        document.addEventListener('keydown', handleKeyDown)
      } else {
        document.body.style.overflow = 'unset'
      }

      return () => {
        document.body.style.overflow = 'unset'
        document.removeEventListener('keydown', handleKeyDown)
      }
    }, [isOpen, handleKeyDown])

    // Đóng modal khi click backdrop
    const handleBackdropClick = useCallback(
      (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      },
      [onClose],
    )

    if (!isOpen) return null

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        onClick={handleBackdropClick}
      >
        <div
          className={cn(
            'bg-background rounded-lg shadow-lg max-h-[90vh] flex flex-col',
            className,
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between p-2 border-b">
              <div className="text-lg font-semibold">{title}</div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-6 w-6 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Content - có thể scroll */}
          <div
            className={cn(
              'flex-1 overflow-y-auto p-4 rounded-lg',
              contentClassName,
            )}
          >
            {children}
          </div>
        </div>
      </div>
    )
  },
)

CustomModal.displayName = 'CustomModal'
