import React, { useCallback } from 'react'
import {
  ChevronDown,
  ChevronRight,
  PenLine,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import type { TreeNode, TreeViewConfig } from '@/hooks/useTreeView'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { useTreeView } from '@/hooks/useTreeView'

// Props cho TreeItem component
interface TreeItemProps<T extends TreeNode> {
  node: T
  isSelected: boolean
  isExpanded: boolean
  isSelectable: boolean
  onSelect: (nodeId: string) => void
  onToggleExpand: (nodeId: string) => void
  renderNode?: (node: T, isSelected: boolean) => React.ReactNode
  level: number
  className?: string
  // Thêm computed functions để tránh type issues
  getIsSelected: (nodeId: string) => boolean
  getIsExpanded: (nodeId: string) => boolean
  getIsSelectable: (node: T) => boolean
}

// TreeItem component - sử dụng function component để tránh generic memo issues
const TreeItem = <T extends TreeNode>({
  node,
  isSelected,
  isExpanded,
  isSelectable,
  onSelect,
  onToggleExpand,
  renderNode,
  level,
  className = '',
  getIsSelected,
  getIsExpanded,
  getIsSelectable,
}: TreeItemProps<T>) => {
  // Handlers được memoize
  const handleSelect = useCallback(() => {
    if (isSelectable) {
      onSelect(node.id)
    }
  }, [node.id, onSelect, isSelectable])

  const handleToggleExpand = useCallback(() => {
    onToggleExpand(node.id)
  }, [node.id, onToggleExpand])

  const hasChildren = node.children && node.children.length > 0

  // Tính toán indentation theo Figma design: 16px, 30px, 52px, 76px cho levels 0,1,2,3
  const getIndentLevel = (level: number) => {
    if (level === 0) return 16 // Root level - 16px padding
    if (level === 1) return 30 // First child level
    if (level === 2) return 52 // Second child level
    return 76 // Third+ child level
  }

  // Style cho font Mulish - áp dụng chung cho tất cả text
  const fontStyle = { fontFamily: "'Mulish', sans-serif", fontSize: '14px' }

  // Render custom node content hoặc default
  const nodeContent = renderNode ? (
    renderNode(node, isSelected)
  ) : (
    <span className="font-bold leading-5" style={fontStyle}>
      {node.name}
    </span>
  )

  return (
    <div className={`w-full ${className}`}>
      {hasChildren ? (
        <Collapsible
          open={isExpanded}
          //
        >
          <CollapsibleTrigger asChild>
            <div
              className={`flex items-center w-full py-1.5 cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[#2D5BFF] rounded-lg text-white'
                  : isSelectable
                    ? 'hover:bg-gray-50 text-[#181818]'
                    : 'text-gray-400 cursor-not-allowed'
              }`}
              onClick={handleSelect}
              style={{
                paddingLeft: `${getIndentLevel(level)}px`,
                paddingRight: '12px',
                ...fontStyle,
              }}
            >
              <div className="flex items-center gap-2">
                {isExpanded ? (
                  <ChevronDown
                    onClick={handleToggleExpand}
                    className="h-4 w-4 flex-shrink-0"
                  />
                ) : (
                  <ChevronRight
                    onClick={handleToggleExpand}
                    className="h-4 w-4 flex-shrink-0"
                  />
                )}
                <div>{nodeContent}</div>
              </div>
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            {node.children?.map((child) => (
              <TreeItem
                key={child.id}
                node={child as T}
                isSelected={getIsSelected(child.id)}
                isExpanded={getIsExpanded(child.id)}
                isSelectable={getIsSelectable(child as T)}
                onSelect={onSelect}
                onToggleExpand={onToggleExpand}
                renderNode={renderNode}
                level={level + 1}
                className={className}
                getIsSelected={getIsSelected}
                getIsExpanded={getIsExpanded}
                getIsSelectable={getIsSelectable}
              />
            ))}
          </CollapsibleContent>
        </Collapsible>
      ) : (
        <div
          className={`flex items-center w-full py-1.5 cursor-pointer transition-colors ${
            isSelected
              ? 'bg-[#2D5BFF] rounded-lg text-white'
              : isSelectable
                ? 'hover:bg-gray-50 text-[#181818]'
                : 'text-gray-400 cursor-not-allowed'
          }`}
          onClick={handleSelect}
          style={{
            paddingLeft: `${getIndentLevel(level)}px`,
            paddingRight: '12px',
            ...fontStyle,
          }}
        >
          <div>{nodeContent}</div>
        </div>
      )}
    </div>
  )
}

// Props cho main TreeView component
export interface TreeViewV2Props<T extends TreeNode>
  extends Omit<TreeViewConfig<T>, 'data'> {
  data: Array<T>
  renderNode?: (node: T, isSelected: boolean) => React.ReactNode
  searchPlaceholder?: string
  showSearch?: boolean
  className?: string
  headerActions?: React.ReactNode
  showClearOption?: boolean
  clearOptionText?: string
  emptyStateText?: string
  onSelectionChange?: (nodeId: string | null, node: T | null) => void
  title?: string
  showHeader?: boolean
  showDefaultActions?: boolean
  maxHeightContent?: string
}

// Main TreeView component sử dụng useTreeView hook
export const TreeViewV2 = <T extends TreeNode>({
  data,
  renderNode,
  searchPlaceholder = 'Tìm kiếm khu vực',
  showSearch = true,
  className = '',
  headerActions,
  showClearOption = false,
  clearOptionText = '-- Không chọn --',
  emptyStateText = 'Không có dữ liệu',
  onSelectionChange,
  title = 'DS phòng ban',
  showHeader = true,
  showDefaultActions = false,
  maxHeightContent,
  ...config
}: TreeViewV2Props<T>) => {
  // Sử dụng useTreeView hook để quản lý state và logic
  const { state, actions, computed } = useTreeView({
    ...config,
    data,
  })

  // Handle selection change callback
  const handleSelect = useCallback(
    (nodeId: string | null) => {
      actions.selectNode(nodeId)

      if (onSelectionChange) {
        const selectedNode = nodeId ? computed.selectedNode : null
        onSelectionChange(nodeId, selectedNode)
      }
    },
    [actions, computed.selectedNode, onSelectionChange],
  )

  // Style cho font Mulish - áp dụng cho toàn bộ component
  const fontStyle = { fontFamily: "'Mulish', sans-serif", fontSize: '14px' }

  return (
    <div
      className={`bg-white rounded-xl border border-[#ededed] ${className}`}
      style={fontStyle}
    >
      <div className="p-4 flex flex-col gap-2">
        {/* Header với title và actions */}
        {showHeader && (
          <div className="flex items-center justify-between py-1">
            <p className="font-bold leading-5 text-base text-[#181818]">
              {title}
            </p>
            <div className="flex items-center gap-3">
              {showDefaultActions && (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-[#ECF0FF] hover:bg-[#E0E7FF] p-1.5 h-auto"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-[#ECF0FF] hover:bg-[#E0E7FF] p-1.5 h-auto"
                  >
                    <PenLine className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-[#ECF0FF] hover:bg-[#E0E7FF] p-1.5 h-auto"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              )}
              {headerActions}
            </div>
          </div>
        )}

        {/* Search input */}
        {showSearch && (
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Search className="h-6 w-6 text-[#747474]" />
            </div>
            <Input
              placeholder={searchPlaceholder}
              value={state.searchTerm}
              onChange={(e) => actions.setSearchTerm(e.target.value)}
              className="pl-10 pr-3 py-3 h-10 bg-white border border-[#d7d7d7] rounded-xl text-[#747474] placeholder:text-[#747474] focus:border-[#2D5BFF] focus:ring-1 focus:ring-[#2D5BFF]"
              style={fontStyle}
            />
          </div>
        )}

        {/* Tree content */}
        <div className="flex flex-col">
          {/* Clear selection option */}
          {showClearOption && (
            <div
              className={`flex items-center w-full py-1.5 cursor-pointer transition-colors ${
                state.selectedId === null
                  ? 'bg-[#2D5BFF] rounded-lg text-white'
                  : 'hover:bg-gray-50 text-[#181818]'
              }`}
              onClick={() => handleSelect(null)}
              style={{
                paddingLeft: '16px',
                paddingRight: '12px',
                ...fontStyle,
              }}
            >
              <span className="font-bold leading-5" style={fontStyle}>
                {clearOptionText}
              </span>
            </div>
          )}

          {/* Tree nodes */}
          <div className={`${maxHeightContent} overflow-y-auto`}>
            {computed.filteredData.length > 0 ? (
              computed.filteredData.map((node) => (
                <TreeItem
                  key={node.id}
                  node={node}
                  isSelected={computed.isNodeSelected(node.id)}
                  isExpanded={computed.isNodeExpanded(node.id)}
                  isSelectable={computed.isNodeSelectable(node)}
                  onSelect={handleSelect}
                  onToggleExpand={actions.toggleExpand}
                  renderNode={renderNode}
                  level={0}
                  className=""
                  getIsSelected={computed.isNodeSelected}
                  getIsExpanded={computed.isNodeExpanded}
                  getIsSelectable={computed.isNodeSelectable}
                />
              ))
            ) : (
              <div className="text-center text-gray-500 py-8" style={fontStyle}>
                <span style={fontStyle}>{emptyStateText}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TreeViewV2
