import React, { useCallback, useMemo, useState } from 'react'
import { ChevronDown, ChevronRight, Search } from 'lucide-react'
import { Input } from './input'
import { Checkbox } from './checkbox'
import { CameraIcon, IndeterminateIcon } from './icons'

// Định nghĩa kiểu node cho tree camera
export interface CameraTreeNode {
  id: string
  name: string
  type: 'area' | 'camera'
  status?: 'active' | 'inactive'
  children?: Array<CameraTreeNode>
}

interface TreeViewCameraProps {
  data: Array<CameraTreeNode>
  selectedIds: Array<string>
  onSelectedIdsChange: (ids: Array<string>) => void
  searchPlaceholder?: string
  className?: string
  // callback khi chọn 1 node (ví dụ để highlight)
  onNodeFocus?: (id: string) => void
  focusedId?: string
}

// Icon trạng thái camera
const CameraStatusIcon = ({ status }: { status?: 'active' | 'inactive' }) => {
  if (status === 'active')
    return <span className="ml-1 text-green-500 text-xs">●</span>
  if (status === 'inactive')
    return <span className="ml-1 text-red-500 text-xs">●</span>
  return null
}

// Lấy tất cả id camera con của 1 node (đệ quy)
const getAllDescendantCameraIds = (node: CameraTreeNode): Array<string> => {
  let ids: Array<string> = []
  if (node.children && node.children.length > 0) {
    node.children.forEach((child) => {
      if (child.type === 'camera') {
        ids.push(child.id)
      }
      ids = ids.concat(getAllDescendantCameraIds(child))
    })
  }
  return ids
}

// Đệ quy render tree
const renderTree = (
  nodes: Array<CameraTreeNode>,
  expanded: Set<string>,
  toggleExpand: (id: string) => void,
  selectedIds: Array<string>,
  onCheck: (id: string, checked: boolean) => void,
  focusedId: string | undefined,
  onFocus: (id: string) => void,
  level = 0,
): Array<React.ReactNode> => {
  return nodes.flatMap((node) => {
    const isExpanded = expanded.has(node.id)
    const isFocused = focusedId === node.id
    const hasChildren = node.children && node.children.length > 0
    let isChecked = false
    let indeterminate = false
    if (node.type === 'camera') {
      // Node camera: checked nếu có trong selectedIds
      isChecked = selectedIds.includes(node.id)
    } else if (hasChildren) {
      // Node cha: checked/indeterminate dựa vào camera con
      const allCameraIds = getAllDescendantCameraIds(node)
      const checkedCount = allCameraIds.filter((id) =>
        selectedIds.includes(id),
      ).length
      if (checkedCount === 0) {
        isChecked = false
        indeterminate = false
      } else if (checkedCount === allCameraIds.length) {
        isChecked = true
        indeterminate = false
      } else {
        isChecked = false
        indeterminate = true
      }
    }

    const row = (
      <div
        key={node.id}
        className={`flex items-center text-sm group ${isFocused ? 'bg-[#F3F6FF]' : ''} rounded-lg px-2 ${level === 0 ? 'font-bold' : ''}`}
        style={{ marginLeft: level * 16, minHeight: 32 }}
        onClick={() => onFocus(node.id)}
      >
        {hasChildren ? (
          <button
            className="mr-1 focus:outline-none"
            onClick={(e) => {
              e.stopPropagation()
              toggleExpand(node.id)
            }}
            tabIndex={-1}
            aria-label={isExpanded ? 'Thu gọn' : 'Mở rộng'}
            type="button"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        ) : (
          <span style={{ width: 18, display: 'inline-block' }} />
        )}
        {node.type === 'camera' ? <CameraIcon /> : null}
        <span
          className={`flex-1 truncate ${node.type !== 'camera' && 'font-bold'} ${node.type === 'area' ? '' : 'pl-1'}`}
        >
          {node.name}
        </span>
        {node.type === 'camera' && <CameraStatusIcon status={node.status} />}
        {indeterminate ? (
          // Khi click vào icon bán tick sẽ tick hết các thằng con
          <button
            type="button"
            className="ml-2"
            onClick={(e) => {
              e.stopPropagation()
              onCheck(node.id, true) // Tick hết các thằng con
            }}
            tabIndex={-1}
            aria-label="Chọn tất cả"
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
            }}
          >
            <IndeterminateIcon />
          </button>
        ) : (
          <Checkbox
            checked={isChecked}
            onCheckedChange={(checked) => onCheck(node.id, !!checked)}
            className={`ml-2`}
            onClick={(e) => e.stopPropagation()}
          />
        )}
      </div>
    )
    if (hasChildren && isExpanded) {
      return [
        row,
        ...renderTree(
          node.children!,
          expanded,
          toggleExpand,
          selectedIds,
          onCheck,
          focusedId,
          onFocus,
          level + 1,
        ),
      ]
    }
    return [row]
  })
}

// Lấy tất cả id con của 1 node (đệ quy)
const getAllDescendantIds = (node: CameraTreeNode): Array<string> => {
  let ids: Array<string> = []
  if (node.children && node.children.length > 0) {
    node.children.forEach((child) => {
      ids.push(child.id)
      ids = ids.concat(getAllDescendantIds(child))
    })
  }
  return ids
}

// Lấy tất cả id của node có children (expand all)
const getAllParentNodeIds = (nodes: Array<CameraTreeNode>): Array<string> => {
  let ids: Array<string> = []
  nodes.forEach((node) => {
    if (node.children && node.children.length > 0) {
      ids.push(node.id)
      ids = ids.concat(getAllParentNodeIds(node.children))
    }
  })
  return ids
}

// Component chính
export const TreeViewCamera: React.FC<TreeViewCameraProps> = ({
  data,
  selectedIds,
  onSelectedIdsChange,
  searchPlaceholder = 'Tìm kiếm',
  className,
  onNodeFocus,
  focusedId,
}) => {
  // Mặc định expand toàn bộ node cha khi khởi tạo
  const [expanded, setExpanded] = useState<Set<string>>(
    new Set(getAllParentNodeIds(data)),
  )

  // Luôn expand lại khi data thay đổi
  React.useEffect(() => {
    setExpanded(new Set(getAllParentNodeIds(data)))
  }, [data])
  const [search, setSearch] = useState('')

  // Lọc tree theo search
  const filterTree = useCallback(
    (nodes: Array<CameraTreeNode>): Array<CameraTreeNode> => {
      if (!search.trim()) return nodes
      return nodes
        .map((node) => {
          if (node.name.toLowerCase().includes(search.toLowerCase()))
            return node
          if (node.children) {
            const filtered = filterTree(node.children)
            if (filtered.length) return { ...node, children: filtered }
          }
          return null
        })
        .filter(Boolean) as Array<CameraTreeNode>
    },
    [search],
  )

  const filteredData = useMemo(() => filterTree(data), [data, filterTree])

  // Toggle expand/collapse
  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Xử lý check/uncheck
  const handleCheck = (id: string, checked: boolean) => {
    // Tìm node theo id trong data (cây gốc chưa filter)
    const findNode = (
      nodes: Array<CameraTreeNode>,
      id: string,
    ): CameraTreeNode | undefined => {
      for (const node of nodes) {
        if (node.id === id) return node
        if (node.children) {
          const found = findNode(node.children, id)
          if (found) return found
        }
      }
      return undefined
    }
    const node = findNode(data, id)
    if (!node) return
    let next: Array<string> = [...selectedIds]
    if (checked) {
      // Nếu là cha, tick tất cả con
      const allIds = [id, ...getAllDescendantIds(node)]
      next = Array.from(new Set([...next, ...allIds]))
    } else {
      // Nếu là cha, bỏ tick tất cả con
      const allIds = [id, ...getAllDescendantIds(node)]
      next = next.filter((sid) => !allIds.includes(sid))
    }
    onSelectedIdsChange(next)
  }

  // Xử lý focus (highlight row)
  const handleFocus = (id: string) => {
    onNodeFocus?.(id)
  }

  return (
    <div
      className={`bg-white w-full h-full flex flex-col ${className || ''}`}
      style={{ minWidth: 240 }}
    >
      <div className="relative mb-2">
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          <Search className="h-6 w-6 text-[#747474]" />
        </div>
        <Input
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 pr-3 py-3 h-10 bg-white border border-[#D7D7D7] rounded-[12px] text-[#747474] placeholder:text-[#747474] focus:border-[#2D5BFF] focus:ring-1 focus:ring-[#2D5BFF]"
        />
      </div>
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredData.length === 0 ? (
          <div className="text-center text-gray-400 mt-8">Không có dữ liệu</div>
        ) : (
          renderTree(
            filteredData,
            expanded,
            toggleExpand,
            selectedIds,
            handleCheck,
            focusedId,
            handleFocus,
          )
        )}
      </div>
    </div>
  )
}

export default TreeViewCamera
