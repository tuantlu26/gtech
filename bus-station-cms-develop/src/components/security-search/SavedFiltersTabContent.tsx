import { cn } from '@/lib/utils'

const SAVED_FILTERS = [
  { id: 1, name: 'Đám đông' },
  { id: 2, name: 'Cảnh báo đánh nhau' },
  { id: 3, name: 'Cảnh báo vũ khí' },
  { id: 4, name: 'Cảnh báo người bị ngã' },
  { id: 5, name: 'Cảnh báo khói cháy' },
]

export default function SavedFiltersTabContent({
  selectedFilterId,
  setSelectedFilterId,
}: {
  selectedFilterId?: string | null
  setSelectedFilterId: React.Dispatch<React.SetStateAction<string>>
}) {
  return (
    <div className="flex flex-col gap-2 px-2 pt-2">
      {SAVED_FILTERS.map((saved) => (
        <div
          key={saved.id}
          className={cn(
            'flex items-center justify-between rounded border border-muted px-2 py-2 bg-white',
            selectedFilterId === String(saved.id) &&
              'border-primary bg-primary/5 text-[#2D5BFF]',
          )}
          onClick={() => setSelectedFilterId(String(saved.id))}
        >
          <span className="text-sm font-medium cursor-pointer">
            {saved.name}
          </span>
        </div>
      ))}
    </div>
  )
}
