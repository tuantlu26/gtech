import { memo } from 'react'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

// Component phân trang
const Pagination = memo(
  ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
    const renderPageButton = (page: number, isActive: boolean = false) => {
      return (
        <Button
          key={page}
          variant={isActive ? 'default' : 'outline'}
          size="sm"
          className={`w-8 h-8 p-0 text-base font-bold tracking-[0.32px] ${
            isActive
              ? 'bg-[#ecf0ff] text-[#2d5bff] border-[#ecf0ff]'
              : 'bg-white text-[#2d5bff] border-[#ecf0ff] hover:bg-[#ecf0ff]'
          }`}
          onClick={() => onPageChange(page)}
        >
          {page}
        </Button>
      )
    }

    const renderPaginationItems = () => {
      const items = []

      // Previous button
      items.push(
        <Button
          key="prev"
          variant="outline"
          size="sm"
          className="w-8 h-8 p-2 bg-[#efefef] border-[#efefef] hover:bg-[#e0e0e0]"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="w-4 h-4 text-[#7c7b7b]" />
        </Button>,
      )

      // Page numbers logic
      if (totalPages <= 7) {
        // Show all pages if total is 7 or less
        for (let i = 1; i <= totalPages; i++) {
          items.push(renderPageButton(i, i === currentPage))
        }
      } else {
        // Show smart pagination
        items.push(renderPageButton(1, currentPage === 1))

        if (currentPage > 3) {
          items.push(renderPageButton(2, currentPage === 2))
        }

        if (currentPage > 4) {
          items.push(
            <div
              key="dots1"
              className="w-8 h-8 flex items-center justify-center"
            >
              <MoreHorizontal className="w-4 h-4 text-[#7c7b7b]" />
            </div>,
          )
        }

        // Current page and surrounding pages
        const start = Math.max(2, currentPage - 1)
        const end = Math.min(totalPages - 1, currentPage + 1)

        for (let i = start; i <= end; i++) {
          if (i !== 1 && i !== totalPages) {
            items.push(renderPageButton(i, i === currentPage))
          }
        }

        if (currentPage < totalPages - 3) {
          items.push(
            <div
              key="dots2"
              className="w-8 h-8 flex items-center justify-center"
            >
              <MoreHorizontal className="w-4 h-4 text-[#7c7b7b]" />
            </div>,
          )
        }

        if (currentPage < totalPages - 2) {
          items.push(
            renderPageButton(totalPages - 1, currentPage === totalPages - 1),
          )
        }

        items.push(renderPageButton(totalPages, currentPage === totalPages))
      }

      // Next button
      items.push(
        <Button
          key="next"
          variant="default"
          size="sm"
          className="w-8 h-8 p-2 bg-[#2d5bff] hover:bg-[#1e4bdf] border-[#2d5bff]"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
        >
          <ChevronRight className="w-4 h-4 text-white" />
        </Button>,
      )

      return items
    }

    return (
      <div className="flex items-center justify-end gap-4 h-[37px]">
        <div className="flex items-center gap-1">{renderPaginationItems()}</div>
      </div>
    )
  },
)

Pagination.displayName = 'Pagination'

export default Pagination
