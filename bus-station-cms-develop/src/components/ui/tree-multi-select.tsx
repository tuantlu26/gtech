import React, { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, ChevronRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Command, CommandInput, CommandList } from '@/components/ui/command'
import { Badge } from '@/components/ui/badge'

interface TreeOption {
  id: string
  name: string
  code?: string
  parentId?: string | null
}

interface TreeNode extends TreeOption {
  children: Array<TreeNode>
  level: number
}

interface TreeMultiSelectProps {
  options: Array<TreeOption>
  value?: Array<string>
  onValueChange: (value: Array<string>) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  clearable?: boolean
  className?: string
  initialExpandedNodes?: Set<string>
  maxDisplayItems?: number
}

// Chuyển đổi flat array thành tree structure
const buildTree = (items: Array<TreeOption>): Array<TreeNode> => {
  const itemMap = new Map<string, TreeNode>()
  const roots: Array<TreeNode> = []

  // Tạo map của tất cả items
  items.forEach((item) => {
    itemMap.set(item.id, {
      ...item,
      children: [],
      level: 0,
    })
  })

  // Xây dựng tree structure
  items.forEach((item) => {
    const node = itemMap.get(item.id)!

    if (item.parentId) {
      const parent = itemMap.get(item.parentId)
      if (parent) {
        parent.children.push(node)
        node.level = parent.level + 1
      } else {
        // Parent không tồn tại, đặt làm root
        roots.push(node)
      }
    } else {
      // Là root node
      roots.push(node)
    }
  })

  return roots
}

// Flatten tree để search
const flattenTree = (nodes: Array<TreeNode>): Array<TreeNode> => {
  const result: Array<TreeNode> = []

  const traverse = (nodes: Array<TreeNode>) => {
    nodes.forEach((node) => {
      result.push(node)
      if (node.children.length > 0) {
        traverse(node.children)
      }
    })
  }

  traverse(nodes)
  return result
}

export function TreeMultiSelect({
  options,
  value = [],
  onValueChange,
  placeholder = 'Chọn...',
  searchPlaceholder = 'Tìm kiếm...',
  emptyMessage = 'Không tìm thấy kết quả',
  clearable = false,
  className,
  initialExpandedNodes,
}: TreeMultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(
    initialExpandedNodes || new Set(),
  )
  const triggerRef = useRef<HTMLButtonElement>(null)

  // Build tree structure
  const tree = React.useMemo(() => buildTree(options), [options])
  const flatOptions = React.useMemo(() => flattenTree(tree), [tree])

  // Find selected options
  const selectedOptions = flatOptions.filter((option) =>
    value.includes(option.id),
  )

  // Filter options theo search
  const filteredOptions = React.useMemo(() => {
    if (!searchValue) return flatOptions
    return flatOptions.filter(
      (option) =>
        option.name.toLowerCase().includes(searchValue.toLowerCase()) ||
        (option.code &&
          option.code.toLowerCase().includes(searchValue.toLowerCase())),
    )
  }, [flatOptions, searchValue])

  // Toggle node expansion
  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId)
      } else {
        newSet.add(nodeId)
      }
      return newSet
    })
  }

  // Handle selection - không đóng dropdown khi click vào item
  const handleSelect = (optionId: string) => {
    const newValue = value.includes(optionId)
      ? value.filter((id) => id !== optionId)
      : [...value, optionId]
    onValueChange(newValue)
    setSearchValue('')
  }

  // Clear all selections
  const handleClearAll = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    // Đảm bảo không mở dropdown khi click vào clear all
    setOpen(false)
    onValueChange([])
  }

  // Remove single selection
  const handleRemoveItem = (optionId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    // Đảm bảo không mở dropdown khi click vào X
    setOpen(false)
    const newValue = value.filter((id) => id !== optionId)
    onValueChange(newValue)
  }

  // Handle click outside để đóng dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        const popoverContent = document.querySelector(
          '[data-radix-popper-content-wrapper]',
        )
        if (popoverContent && !popoverContent.contains(event.target as Node)) {
          setOpen(false)
        }
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open])

  // Handle click on trigger - prevent opening when clicking on X buttons
  const handleTriggerClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    // Check if click is on X button or its children
    if (
      target.closest('[data-remove-item]') ||
      target.closest('[data-clear-all]')
    ) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    // Normal click - toggle dropdown
    setOpen(!open)
  }

  // Render tree node
  const renderNode = (node: TreeNode, isFiltered = false) => {
    const hasChildren = node.children.length > 0
    const isExpanded = expandedNodes.has(node.id)
    const isSelected = value.includes(node.id)
    const indent = isFiltered ? 0 : node.level * 16 // 16px indent per level

    // Nếu đang filter và node này không match, không hiển thị
    if (isFiltered && !filteredOptions.some((opt) => opt.id === node.id)) {
      return null
    }

    return (
      <div key={node.id} className="w-full">
        <div
          className={cn(
            'flex items-center gap-2 py-2 px-2 hover:bg-gray-50 cursor-pointer text-sm',
            isSelected && 'bg-blue-50 text-blue-600',
          )}
          style={{ paddingLeft: `${8 + indent}px` }}
          onClick={() => handleSelect(node.id)}
        >
          {/* Expand/Collapse Button */}
          <div className="w-6 h-6 flex items-center justify-center">
            {hasChildren && !isFiltered && (
              <Button
                variant="ghost"
                size="sm"
                className="w-6 h-6 p-0 hover:bg-transparent"
                onClick={(e) => {
                  e.stopPropagation()
                  toggleNode(node.id)
                }}
              >
                {isExpanded ? (
                  <ChevronDown className="h-6 w-6" />
                ) : (
                  <ChevronRight className="h-6 w-6" />
                )}
              </Button>
            )}
          </div>

          {/* Node Content */}
          <div className="flex-1 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-medium">{node.name}</span>
            </div>

            {isSelected && <Check className="h-4 w-4 text-blue-600" />}
          </div>
        </div>

        {/* Render children */}
        {hasChildren && isExpanded && !isFiltered && (
          <div>{node.children.map((child) => renderNode(child, false))}</div>
        )}
      </div>
    )
  }

  // Render display text
  const renderDisplayText = () => {
    if (selectedOptions.length === 0) {
      return <span className="text-gray-500">{placeholder}</span>
    }

    return (
      <div className="flex flex-wrap gap-1">
        {selectedOptions.map((option) => (
          <Badge
            key={option.id}
            variant="secondary"
            className="text-xs font-normal"
          >
            {option.name}
            <button
              type="button"
              className="ml-1 rounded-full outline-none bg-gray-200 p-0.5"
              onMouseDown={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              onClick={(e: React.MouseEvent<HTMLButtonElement>) =>
                handleRemoveItem(option.id, e)
              }
            >
              <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
            </button>
          </Badge>
        ))}
      </div>
    )
  }

  return (
    <div className={cn('w-full', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={triggerRef}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-auto hover:bg-gray-100 hover:text-gray-700"
            onClick={handleTriggerClick}
          >
            <div className="flex-1 text-left overflow-hidden">
              {renderDisplayText()}
            </div>
            <div className="flex items-center gap-1 ml-2">
              {clearable && selectedOptions.length > 0 ? (
                <button
                  type="button"
                  className="ml-1 rounded-full outline-none bg-gray-200 p-0.5"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleClearAll(e)
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                  }}
                >
                  <X
                    data-clear-all
                    className="h-4 w-4 text-gray-400 hover:text-gray-600"
                  />
                </button>
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
              )}
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[350px] p-0" align="start">
          <Command>
            <CommandInput
              placeholder={searchPlaceholder}
              value={searchValue}
              onValueChange={setSearchValue}
            />
            <CommandList>
              <div className="max-h-[300px] overflow-y-auto">
                {searchValue ? (
                  // Filtered mode - hiển thị flat list
                  filteredOptions.length > 0 ? (
                    filteredOptions.map((option) => renderNode(option, true))
                  ) : (
                    <div className="py-6 text-center text-sm text-gray-500">
                      {emptyMessage}
                    </div>
                  )
                ) : // Tree mode - hiển thị tree structure
                tree.length > 0 ? (
                  tree.map((node) => renderNode(node, false))
                ) : (
                  <div className="py-6 text-center text-sm text-gray-500">
                    {emptyMessage}
                  </div>
                )}
              </div>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
