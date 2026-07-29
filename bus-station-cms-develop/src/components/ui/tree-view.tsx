import React, { useCallback, useMemo, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

// Generic tree node interface
export interface TreeNode {
  id: string
  name: string
  children?: Array<TreeNode>
  [key: string]: any // Allow additional properties
}

// Tree item component props
interface TreeItemProps<T extends TreeNode> {
  node: T
  selectedId: string | null
  onSelect: (nodeId: string) => void
  renderNode?: (node: T, isSelected: boolean) => React.ReactNode
  expandedIds?: Set<string>
  onToggleExpand?: (nodeId: string) => void
  level?: number
}

// Generic tree item component
const TreeItem = <T extends TreeNode>({
  node,
  selectedId,
  onSelect,
  renderNode,
  expandedIds,
  onToggleExpand,
  level = 0,
}: TreeItemProps<T>) => {
  const [internalIsOpen, setInternalIsOpen] = useState(true)

  // Sử dụng external expanded state nếu có, otherwise dùng internal state
  const isOpen = expandedIds ? expandedIds.has(node.id) : internalIsOpen

  const handleToggleExpand = useCallback(() => {
    if (onToggleExpand) {
      onToggleExpand(node.id)
    } else {
      setInternalIsOpen(!internalIsOpen)
    }
  }, [node.id, onToggleExpand, internalIsOpen])

  const handleSelect = useCallback(() => {
    onSelect(node.id)
  }, [node.id, onSelect])

  const hasChildren = node.children && node.children.length > 0
  const isSelected = selectedId === node.id

  // Render custom node content hoặc default
  const nodeContent = renderNode ? (
    renderNode(node, isSelected)
  ) : (
    <span className="text-sm">{node.name}</span>
  )

  const indentStyle = { marginLeft: `${level * 16}px` }

  return (
    <div className="w-full">
      {hasChildren ? (
        <Collapsible open={isOpen} onOpenChange={handleToggleExpand}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className={`w-full justify-start text-base font-bold px-2 py-1 h-8 ${
                isSelected
                  ? 'bg-blue-700 text-white'
                  : 'hover:bg-blue-100 text-[#181818]'
              }`}
              onClick={handleSelect}
              style={indentStyle}
            >
              {isOpen ? (
                <ChevronDown className="h-4 w-4 mr-1 flex-shrink-0" />
              ) : (
                <ChevronRight className="h-4 w-4 mr-1 flex-shrink-0" />
              )}
              {nodeContent}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            {node.children?.map((child) => (
              <TreeItem
                key={child.id}
                node={child as T}
                selectedId={selectedId}
                onSelect={onSelect}
                renderNode={renderNode}
                expandedIds={expandedIds}
                onToggleExpand={onToggleExpand}
                level={level + 1}
              />
            ))}
          </CollapsibleContent>
        </Collapsible>
      ) : (
        <Button
          variant="ghost"
          className={`w-full justify-start text-base font-bold px-2 py-1 h-8 ${
            isSelected
              ? 'bg-blue-700 text-white'
              : 'hover:bg-blue-100 text-[#181818]'
          }`}
          onClick={handleSelect}
          style={{ marginLeft: `${(level + 1) * 16}px` }}
        >
          {nodeContent}
        </Button>
      )}
    </div>
  )
}

// Main TreeView props
export interface TreeViewProps<T extends TreeNode> {
  data: Array<T>
  selectedId?: string | null
  onSelect?: (nodeId: string | null) => void
  searchTerm?: string
  onSearchChange?: (term: string) => void
  searchPlaceholder?: string
  showSearch?: boolean
  renderNode?: (node: T, isSelected: boolean) => React.ReactNode
  filterFunction?: (nodes: Array<T>, searchTerm: string) => Array<T>
  expandedIds?: Set<string>
  onToggleExpand?: (nodeId: string) => void
  className?: string
  headerActions?: React.ReactNode
}

// Main TreeView component
export const TreeView = <T extends TreeNode>({
  data,
  selectedId = null,
  onSelect,
  searchTerm = '',
  onSearchChange,
  searchPlaceholder = 'Tìm kiếm...',
  showSearch = true,
  renderNode,
  filterFunction,
  expandedIds,
  onToggleExpand,
  className = '',
  headerActions,
}: TreeViewProps<T>) => {
  const [internalSearchTerm, setInternalSearchTerm] = useState('')

  // Sử dụng external search term nếu có
  const currentSearchTerm = searchTerm || internalSearchTerm

  // Default filter function
  const defaultFilterFunction = useCallback(
    (nodes: Array<T>, term: string): Array<T> => {
      if (!term) return nodes

      const filterNodes = (nodes: Array<T>): Array<T> => {
        return nodes.reduce((acc: Array<T>, node) => {
          const matchesName = node.name
            .toLowerCase()
            .includes(term.toLowerCase())
          const filteredChildren = node.children
            ? filterNodes(node.children as Array<T>)
            : []

          if (matchesName || filteredChildren.length > 0) {
            acc.push({
              ...node,
              children:
                filteredChildren.length > 0 ? filteredChildren : node.children,
            } as T)
          }

          return acc
        }, [])
      }

      return filterNodes(nodes)
    },
    [],
  )

  // Apply filter
  const filteredData = useMemo(() => {
    const filterFunc = filterFunction || defaultFilterFunction
    return filterFunc(data, currentSearchTerm)
  }, [data, currentSearchTerm, filterFunction, defaultFilterFunction])

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      if (onSearchChange) {
        onSearchChange(value)
      } else {
        setInternalSearchTerm(value)
      }
    },
    [onSearchChange],
  )

  const handleSelect = useCallback(
    (nodeId: string) => {
      onSelect?.(nodeId)
    },
    [onSelect],
  )

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header với search và actions */}
      {(showSearch || headerActions) && (
        <div className="border-b border-gray-200">
          {headerActions && <div className="mb-3">{headerActions}</div>}

          {showSearch && (
            <div className="relative">
              <Input
                placeholder={searchPlaceholder}
                value={currentSearchTerm}
                onChange={handleSearchChange}
                className="w-full"
              />
            </div>
          )}
        </div>
      )}

      {/* Tree content */}
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-1">
          {filteredData.map((node) => (
            <TreeItem
              key={node.id}
              node={node}
              selectedId={selectedId}
              onSelect={handleSelect}
              renderNode={renderNode}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              level={0}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

export default TreeView
