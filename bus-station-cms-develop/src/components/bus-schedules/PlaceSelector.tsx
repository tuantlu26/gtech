import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, MapPin, Search } from 'lucide-react'
import type { Place } from '@/types/place.types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { usePlaces } from '@/hooks/usePlaces'

interface PlaceSelectorProps {
  value?: number | null
  onValueChange: (value: number | null) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

// Component chọn địa điểm với tính năng local search
export const PlaceSelector = React.memo<PlaceSelectorProps>(
  ({
    value,
    onValueChange,
    placeholder = 'Chọn địa điểm',
    disabled,
    className,
  }) => {
    const [open, setOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedPlace, setSelectedPlace] = useState<Place | null>(null)

    // Hook để load tất cả data
    const { data: allPlaces = [], isLoading } = usePlaces()

    // Logic local search - filter places dựa trên searchTerm
    const displayPlaces = useMemo(() => {
      if (!searchTerm.trim()) {
        return allPlaces
      }

      const lowerSearchTerm = searchTerm.toLowerCase().trim()
      return allPlaces.filter(
        (place) =>
          place.name.toLowerCase().includes(lowerSearchTerm) ||
          place.code.toLowerCase().includes(lowerSearchTerm),
      )
    }, [allPlaces, searchTerm])

    // Tìm place được chọn khi value thay đổi
    useEffect(() => {
      if (value && allPlaces.length > 0) {
        const found = allPlaces.find((place) => place.id === value)
        setSelectedPlace(found || null)
      } else {
        setSelectedPlace(null)
      }
    }, [value, allPlaces])

    // Xử lý chọn địa điểm
    const handleSelect = useCallback(
      (place: Place) => {
        setSelectedPlace(place)
        onValueChange(place.id)
        setOpen(false)
        setSearchTerm('')
      },
      [onValueChange],
    )

    // Xử lý clear selection
    const handleClear = useCallback(() => {
      setSelectedPlace(null)
      onValueChange(null)
      setSearchTerm('')
    }, [onValueChange])

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn('w-full justify-between', className)}
            disabled={disabled}
          >
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="truncate">
                {selectedPlace ? selectedPlace.name : placeholder}
              </span>
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[194px] p-0 z-[1000]"
          side="bottom"
          align="start"
          avoidCollisions={true}
          collisionPadding={10}
        >
          <div className="flex flex-col">
            {/* Search input */}
            <div className="border-b p-2">
              <div className="flex items-center gap-2 px-2 py-1 border rounded-md">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Tìm kiếm địa điểm..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* Scrollable list */}
            <div className="h-[200px] overflow-y-scroll overscroll-contain">
              {isLoading ? (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  Đang tải...
                </div>
              ) : displayPlaces.length === 0 ? (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  Không tìm thấy địa điểm nào.
                </div>
              ) : (
                displayPlaces.map((place) => (
                  <div
                    key={place.id}
                    onClick={() => handleSelect(place)}
                    className="flex items-center px-3 py-2 cursor-pointer hover:bg-accent hover:text-accent-foreground text-sm"
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        selectedPlace?.id === place.id
                          ? 'opacity-100'
                          : 'opacity-0',
                      )}
                    />
                    <span className="font-medium truncate">{place.name}</span>
                  </div>
                ))
              )}
            </div>

            {/* Clear button */}
            {selectedPlace && (
              <div className="border-t p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClear}
                  className="w-full text-muted-foreground"
                >
                  Xóa lựa chọn
                </Button>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    )
  },
)

PlaceSelector.displayName = 'PlaceSelector'
