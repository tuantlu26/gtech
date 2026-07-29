import React from 'react'

/**
 * MultiSelectFleet: Component chọn nhiều nhà xe với checkbox và search.
 * Props:
 * - value: Array<string> (các id nhà xe đã chọn)
 * - onChange: (val: Array<string>) => void
 * - options: Array<{ id: string; name: string }>
 * - disabled?: boolean
 */
const MultiSelectFleet: React.FC<{
  value: Array<string>
  onChange: (val: Array<string>) => void
  options: Array<{ id: string; name: string }>
  disabled?: boolean
}> = React.memo(({ value, onChange, options, disabled }) => {
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState('')
  const ref = React.useRef<HTMLDivElement>(null)
  // Lọc theo search
  const filtered = React.useMemo(
    () =>
      options.filter((f) =>
        f.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [options, search],
  )
  // Đóng dropdown khi click ngoài
  React.useEffect(() => {
    if (!open) return
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])
  // Lấy tên các fleet đã chọn - sử dụng useMemo để tối ưu performance
  const selectedFleets = React.useMemo(
    () => options.filter((f) => value.includes(f.id)),
    [options, value],
  )
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="border rounded px-2 py-1 w-full text-left bg-white min-h-[36px] flex items-center justify-between"
        onClick={() => setOpen((v) => !v)}
        disabled={disabled}
      >
        <span className="truncate text-sm">
          {selectedFleets.length > 0
            ? `${selectedFleets.length} nhà xe đã chọn`
            : 'Chọn nhà xe...'}
        </span>
        <svg
          className={`w-4 h-4 ml-2 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
        >
          <path
            d="M7 7l3-3 3 3"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full bg-white border rounded shadow-lg max-h-60 overflow-y-auto p-2">
          <input
            className="border px-2 py-1 rounded text-sm w-full mb-2"
            placeholder="Tìm nhà xe..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            disabled={disabled}
            autoFocus
          />
          <div className="divide-y divide-gray-100">
            {filtered.length === 0 && (
              <div className="text-xs text-gray-400 py-2 text-center">
                Không có nhà xe
              </div>
            )}
            {filtered.map((fleet) => (
              <label
                key={fleet.id}
                className="flex items-center px-1 py-1 cursor-pointer gap-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={value.includes(fleet.id)}
                  onChange={() => {
                    if (value.includes(fleet.id)) {
                      onChange(value.filter((id) => id !== fleet.id))
                    } else {
                      onChange([...value, fleet.id])
                    }
                  }}
                  disabled={disabled}
                />
                <span className="truncate">{fleet.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
      {/* Hiển thị các nhà xe đã chọn dưới chân */}
      {selectedFleets.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {selectedFleets.map((fleet) => (
            <span
              key={fleet.id}
              className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs flex items-center gap-1"
            >
              {fleet.name}
              <button
                type="button"
                className="ml-1 text-blue-500 hover:text-red-500 cursor-pointer"
                onClick={() => onChange(value.filter((id) => id !== fleet.id))}
                tabIndex={-1}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
})

export default MultiSelectFleet
