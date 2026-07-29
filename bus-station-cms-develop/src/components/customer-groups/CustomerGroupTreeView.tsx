import React from 'react'
import { ChevronDown, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import type { CustomerCollection } from '@/lib/parking-service/types/customer.types'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface CustomerGroupTreeViewProps {
  data: Array<CustomerCollection>
  isLoading?: boolean
  onEdit: (item: CustomerCollection) => void
  onDelete: (id: string) => void
}

interface TreeNode extends CustomerCollection {
  children: Array<TreeNode>
  level: number
}

// Chuyển đổi flat array thành tree structure
const buildTree = (items: Array<CustomerCollection>): Array<TreeNode> => {
  const itemMap = new Map<string, TreeNode>()
  const roots: Array<TreeNode> = []

  // Tạo map của tất cả items
  items.forEach((item) => {
    itemMap.set(item.id!, {
      ...item,
      children: [],
      level: 0,
    })
  })

  // Xây dựng tree structure
  items.forEach((item) => {
    const node = itemMap.get(item.id!)!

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

  // Sắp xếp theo thời gian tạo (mới nhất trước)
  const sortNodes = (nodes: Array<TreeNode>) => {
    nodes.sort((a, b) => {
      if (a.created_utc && b.created_utc) {
        return (
          new Date(b.created_utc).getTime() - new Date(a.created_utc).getTime()
        )
      }
      return 0
    })
    nodes.forEach((node) => {
      if (node.children.length > 0) {
        sortNodes(node.children)
      }
    })
  }

  sortNodes(roots)
  return roots
}

const CustomerGroupTreeView: React.FC<CustomerGroupTreeViewProps> = ({
  data,
  isLoading,
  onEdit,
  onDelete,
}) => {
  const navigate = useNavigate()
  const [expandedNodes, setExpandedNodes] = React.useState<Set<string>>(
    new Set(),
  )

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

  // Handle click vào số xe để navigate đến trang vehicles với filter
  const handleVehicleCountClick = (node: TreeNode) => {
    // Chỉ navigate khi có phương tiện
    if (node.numberOfVehicle && node.numberOfVehicle > 0) {
      navigate({
        to: '/identity-management/vehicles',
        search: {
          customerGroupIds: [node.id!],
        },
      })
    }
  }

  const tree = React.useMemo(() => buildTree(data), [data])

  const renderNode = (node: TreeNode) => {
    const hasChildren = node.children.length > 0
    const isExpanded = expandedNodes.has(node.id!)
    const indent = node.level * 24 // 24px indent per level

    return (
      <div key={node.id} className="w-full">
        <div
          className="flex items-center gap-2 py-2 px-3 hover:bg-gray-50 border-b border-gray-100"
          style={{ paddingLeft: `${12 + indent}px` }}
        >
          {/* Expand/Collapse Button */}
          <div className="w-5 h-5 flex items-center justify-center">
            {hasChildren && (
              <Button
                variant="ghost"
                size="sm"
                className="w-5 h-5 cursor-pointer"
                onClick={() => toggleNode(node.id!)}
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>

          {/* Node Content */}
          <div className="flex-1 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-medium text-sm">{node.name}</span>
            </div>

            <div className="flex items-center gap-4">
              {/* Chỉ hiển thị autoRenewal khi có giá trị */}
              {node.autoRenewal && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="text-sm text-gray-600 cursor-default">
                      {node.autoRenewal} ngày
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="text-sm font-medium">
                    <p>Thời gian gia hạn tự động sau khi hết</p>
                  </TooltipContent>
                </Tooltip>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => handleVehicleCountClick(node)}
                    className={`text-sm text-gray-600 hover:text-blue-600 transition-colors ${
                      node.numberOfVehicle && node.numberOfVehicle > 0
                        ? 'cursor-pointer hover:underline'
                        : 'cursor-default'
                    }`}
                    disabled={
                      !node.numberOfVehicle || node.numberOfVehicle === 0
                    }
                  >
                    {node.numberOfVehicle || 0} xe
                  </button>
                </TooltipTrigger>
                <TooltipContent className="text-sm font-medium max-w-[250px]">
                  <p>
                    {node.numberOfVehicle && node.numberOfVehicle > 0
                      ? 'Đây là số lượng phương tiện mà nhóm khách hàng đã đăng ký trong hệ thống'
                      : 'Nhóm khách hàng này chưa có phương tiện nào'}
                  </p>
                </TooltipContent>
              </Tooltip>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onEdit(node)}
                  className="h-8 w-8 cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(node.id!)}
                  className="h-8 w-8 cursor-pointer text-red-600 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Render children */}
        {hasChildren && isExpanded && (
          <div>{node.children.map((child) => renderNode(child))}</div>
        )}
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    )
  }

  if (tree.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Không có nhóm khách hàng nào</div>
      </div>
    )
  }

  return (
    <div className="w-full border rounded-lg bg-white overflow-hidden">
      <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
        {tree.map((node) => renderNode(node))}
      </div>
    </div>
  )
}

export default CustomerGroupTreeView
