import React, { useCallback, useState } from 'react'
import { Building2, FileText, Folder, UserCheck, Users } from 'lucide-react'
import type { TreeNode } from '@/hooks/useTreeView'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import TreeViewV2 from '@/components/ui/tree-view-v2'

// ==================== FILE TREE EXAMPLE ====================
interface FileNode extends TreeNode {
  type: 'file' | 'folder'
  size?: number
  extension?: string
  lastModified?: Date
}

const fileData: Array<FileNode> = [
  {
    id: '1',
    name: 'src',
    type: 'folder',
    children: [
      {
        id: '2',
        name: 'components',
        type: 'folder',
        children: [
          {
            id: '3',
            name: 'Button.tsx',
            type: 'file',
            size: 1024,
            extension: 'tsx',
            lastModified: new Date('2024-01-15'),
          },
          {
            id: '4',
            name: 'Input.tsx',
            type: 'file',
            size: 2048,
            extension: 'tsx',
            lastModified: new Date('2024-01-10'),
          },
        ],
      },
      {
        id: '5',
        name: 'utils',
        type: 'folder',
        children: [
          {
            id: '6',
            name: 'helpers.ts',
            type: 'file',
            size: 512,
            extension: 'ts',
            lastModified: new Date('2024-01-05'),
          },
        ],
      },
    ],
  },
  {
    id: '7',
    name: 'package.json',
    type: 'file',
    size: 256,
    extension: 'json',
    lastModified: new Date('2024-01-20'),
  },
]

// ==================== ORGANIZATION TREE EXAMPLE ====================
interface OrgNode extends TreeNode {
  position: string
  employeeCount?: number
  department: string
  email?: string
  isActive?: boolean
}

const orgData: Array<OrgNode> = [
  {
    id: '1',
    name: 'Nguyễn Văn An',
    position: 'CEO',
    department: 'Executive',
    email: 'an.nguyen@company.com',
    employeeCount: 150,
    isActive: true,
    children: [
      {
        id: '2',
        name: 'Trần Thị Bình',
        position: 'CTO',
        department: 'Technology',
        email: 'binh.tran@company.com',
        employeeCount: 50,
        isActive: true,
        children: [
          {
            id: '3',
            name: 'Lê Văn Công',
            position: 'Senior Developer',
            department: 'Technology',
            email: 'cong.le@company.com',
            isActive: true,
          },
          {
            id: '4',
            name: 'Phạm Thị Dung',
            position: 'QA Lead',
            department: 'Technology',
            email: 'dung.pham@company.com',
            isActive: false, // Nghỉ việc
          },
        ],
      },
      {
        id: '5',
        name: 'Hoàng Văn Em',
        position: 'CFO',
        department: 'Finance',
        email: 'em.hoang@company.com',
        employeeCount: 25,
        isActive: true,
        children: [
          {
            id: '6',
            name: 'Vũ Thị Giang',
            position: 'Accountant',
            department: 'Finance',
            email: 'giang.vu@company.com',
            isActive: true,
          },
        ],
      },
    ],
  },
]

// ==================== MENU TREE EXAMPLE ====================
interface MenuNode extends TreeNode {
  icon?: string
  path?: string
  permission?: string
  isActive?: boolean
  badge?: number
}

const menuData: Array<MenuNode> = [
  {
    id: '1',
    name: 'Quản lý hệ thống',
    icon: '⚙️',
    isActive: true,
    children: [
      {
        id: '2',
        name: 'Người dùng',
        icon: '👥',
        path: '/users',
        permission: 'user.view',
        isActive: true,
        badge: 5,
      },
      {
        id: '3',
        name: 'Phân quyền',
        icon: '🔐',
        path: '/permissions',
        permission: 'permission.view',
        isActive: true,
      },
    ],
  },
  {
    id: '4',
    name: 'Báo cáo',
    icon: '📊',
    isActive: true,
    children: [
      {
        id: '5',
        name: 'Doanh thu',
        icon: '💰',
        path: '/reports/revenue',
        permission: 'report.revenue',
        isActive: true,
        badge: 2,
      },
      {
        id: '6',
        name: 'Thống kê',
        icon: '📈',
        path: '/reports/stats',
        permission: 'report.stats',
        isActive: false, // Maintenance
      },
    ],
  },
]

export const TreeViewExamples: React.FC = () => {
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null)
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null)
  const [selectedMenuId, setSelectedMenuId] = useState<string | null>(null)

  // ==================== RENDER FUNCTIONS ====================

  // File tree renderer
  const renderFileNode = useCallback(
    (node: FileNode) => (
      <div className="flex items-center gap-2 flex-1">
        {node.type === 'folder' ? (
          <Folder className="h-4 w-4 text-blue-500" />
        ) : (
          <FileText className="h-4 w-4 text-gray-500" />
        )}
        <span className="text-sm">{node.name}</span>
        {node.type === 'file' && node.extension && (
          <Badge variant="secondary" className="text-xs">
            {node.extension}
          </Badge>
        )}
        {node.size && (
          <span className="text-xs text-gray-500 ml-auto">
            {(node.size / 1024).toFixed(1)}KB
          </span>
        )}
      </div>
    ),
    [],
  )

  // Organization tree renderer
  const renderOrgNode = useCallback(
    (node: OrgNode) => (
      <div className="flex items-center gap-2 flex-1">
        <Users className="h-4 w-4 text-green-500" />
        <div className="flex flex-col flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{node.name}</span>
            {!node.isActive && (
              <Badge variant="destructive" className="text-xs">
                Inactive
              </Badge>
            )}
          </div>
          <span className="text-xs text-gray-500">{node.position}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {node.department}
          </Badge>
          {node.employeeCount && (
            <span className="text-xs text-gray-500">
              {node.employeeCount} người
            </span>
          )}
        </div>
      </div>
    ),
    [],
  )

  // Menu tree renderer
  const renderMenuNode = useCallback(
    (node: MenuNode) => (
      <div className="flex items-center gap-2 flex-1">
        <span className="text-lg">{node.icon}</span>
        <span className="text-sm font-medium">{node.name}</span>
        {node.badge && node.badge > 0 && (
          <Badge variant="destructive" className="text-xs ml-auto">
            {node.badge}
          </Badge>
        )}
        {!node.isActive && (
          <Badge variant="secondary" className="text-xs ml-auto">
            Bảo trì
          </Badge>
        )}
      </div>
    ),
    [],
  )

  // ==================== FILTER FUNCTIONS ====================

  // Chỉ cho phép select file, không cho phép select folder
  const fileSelectableFilter = useCallback((node: FileNode) => {
    return node.type === 'file'
  }, [])

  // Chỉ cho phép select nhân viên active
  const orgSelectableFilter = useCallback((node: OrgNode) => {
    return node.isActive === true
  }, [])

  // Chỉ cho phép select menu active và có path
  const menuSelectableFilter = useCallback((node: MenuNode) => {
    return node.isActive === true && !!node.path
  }, [])

  // Custom filter function cho file search
  const fileFilterFunction = useCallback(
    (nodes: Array<FileNode>, searchTerm: string) => {
      if (!searchTerm) return nodes

      const filterNodes = (_nodes: Array<FileNode>): Array<FileNode> => {
        return _nodes.reduce((acc: Array<FileNode>, node) => {
          const matchesName = node.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
          const matchesExtension = node.extension
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())

          const filteredChildren = node.children
            ? filterNodes(node.children as Array<FileNode>)
            : []

          if (matchesName || matchesExtension || filteredChildren.length > 0) {
            acc.push({
              ...node,
              children:
                filteredChildren.length > 0 ? filteredChildren : node.children,
            } as FileNode)
          }

          return acc
        }, [])
      }

      return filterNodes(nodes)
    },
    [],
  )

  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">TreeView V2 - Ví dụ sử dụng</h2>
        <p className="text-gray-600">
          Các ví dụ cho thấy tính linh hoạt và khả năng tái sử dụng của
          TreeViewV2 component
        </p>
      </div>

      <Tabs defaultValue="files" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="files">File Explorer</TabsTrigger>
          <TabsTrigger value="organization">Sơ đồ tổ chức</TabsTrigger>
          <TabsTrigger value="menu">Menu hệ thống</TabsTrigger>
        </TabsList>

        <TabsContent value="files" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Folder className="h-5 w-5" />
                File Explorer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 border rounded-lg">
                <TreeViewV2
                  data={fileData}
                  initialSelectedId={selectedFileId}
                  renderNode={renderFileNode}
                  selectableFilter={fileSelectableFilter}
                  filterFunction={fileFilterFunction}
                  searchPlaceholder="Tìm kiếm files..."
                  showSearch={true}
                  showClearOption={true}
                  clearOptionText="-- Bỏ chọn file --"
                  emptyStateText="Không tìm thấy file nào"
                  onSelectionChange={(nodeId, node) => {
                    setSelectedFileId(nodeId)
                    if (node) {
                      console.log('Selected file:', node)
                    }
                  }}
                  className="h-full"
                />
              </div>
              {selectedFileId && (
                <div className="mt-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm">
                    <strong>Selected file ID:</strong> {selectedFileId}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="organization" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Sơ đồ tổ chức
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 border rounded-lg">
                <TreeViewV2
                  data={orgData}
                  initialSelectedId={selectedOrgId}
                  renderNode={renderOrgNode}
                  selectableFilter={orgSelectableFilter}
                  searchPlaceholder="Tìm kiếm nhân viên..."
                  showSearch={true}
                  showClearOption={true}
                  clearOptionText="-- Bỏ chọn nhân viên --"
                  emptyStateText="Không tìm thấy nhân viên nào"
                  onSelectionChange={(nodeId, node) => {
                    setSelectedOrgId(nodeId)
                    if (node) {
                      console.log('Selected employee:', node)
                    }
                  }}
                  className="h-full"
                />
              </div>
              {selectedOrgId && (
                <div className="mt-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm">
                    <strong>Selected employee ID:</strong> {selectedOrgId}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="menu" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Menu hệ thống
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 border rounded-lg">
                <TreeViewV2
                  data={menuData}
                  initialSelectedId={selectedMenuId}
                  renderNode={renderMenuNode}
                  selectableFilter={menuSelectableFilter}
                  searchPlaceholder="Tìm kiếm menu..."
                  showSearch={true}
                  showClearOption={true}
                  clearOptionText="-- Bỏ chọn menu --"
                  emptyStateText="Không tìm thấy menu nào"
                  onSelectionChange={(nodeId, node) => {
                    setSelectedMenuId(nodeId)
                    if (node) {
                      console.log('Selected menu:', node)
                    }
                  }}
                  className="h-full"
                />
              </div>
              {selectedMenuId && (
                <div className="mt-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm">
                    <strong>Selected menu ID:</strong> {selectedMenuId}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
