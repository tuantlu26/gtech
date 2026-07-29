import React, { useCallback, useState } from 'react'
import TreeView from './tree-view'
import { Badge } from './badge'
import type { TreeNode } from './tree-view'

// Ví dụ 1: Danh sách thư mục files
interface FileNode extends TreeNode {
  type: 'file' | 'folder'
  size?: number
  extension?: string
}

// Ví dụ 2: Cấu trúc tổ chức
interface OrgNode extends TreeNode {
  position: string
  employeeCount?: number
  department: string
}

export const FileTreeExample: React.FC = () => {
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null)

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
            },
            {
              id: '4',
              name: 'Input.tsx',
              type: 'file',
              size: 2048,
              extension: 'tsx',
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
    },
  ]

  // Custom render function cho file nodes
  const renderFileNode = useCallback((node: FileNode) => {
    return (
      <div className="flex items-center gap-2 flex-1">
        <span className="text-sm">
          {node.type === 'folder' ? '📁' : '📄'} {node.name}
        </span>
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
    )
  }, [])

  return (
    <div className="h-96 border rounded-lg">
      <div className="p-3 border-b">
        <h3 className="font-medium">File Explorer</h3>
      </div>
      <TreeView
        data={fileData}
        selectedId={selectedFileId}
        onSelect={setSelectedFileId}
        renderNode={renderFileNode}
        searchPlaceholder="Tìm kiếm files..."
        showSearch={true}
      />
    </div>
  )
}

export const OrganizationTreeExample: React.FC = () => {
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null)

  const orgData: Array<OrgNode> = [
    {
      id: '1',
      name: 'Nguyễn Văn An',
      position: 'CEO',
      department: 'Executive',
      employeeCount: 150,
      children: [
        {
          id: '2',
          name: 'Trần Thị Bình',
          position: 'CTO',
          department: 'Technology',
          employeeCount: 50,
          children: [
            {
              id: '3',
              name: 'Lê Văn Công',
              position: 'Senior Developer',
              department: 'Technology',
            },
            {
              id: '4',
              name: 'Phạm Thị Dung',
              position: 'QA Lead',
              department: 'Technology',
            },
          ],
        },
        {
          id: '5',
          name: 'Hoàng Văn Em',
          position: 'CFO',
          department: 'Finance',
          employeeCount: 25,
          children: [
            {
              id: '6',
              name: 'Vũ Thị Giang',
              position: 'Accountant',
              department: 'Finance',
            },
          ],
        },
      ],
    },
  ]

  // Custom render function cho org nodes
  const renderOrgNode = useCallback((node: OrgNode) => {
    return (
      <div className="flex items-center gap-2 flex-1">
        <div className="flex flex-col">
          <span className="text-sm font-medium">{node.name}</span>
          <span className="text-xs text-gray-500">{node.position}</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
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
    )
  }, [])

  return (
    <div className="h-96 border rounded-lg">
      <div className="p-3 border-b">
        <h3 className="font-medium">Sơ đồ tổ chức</h3>
      </div>
      <TreeView
        data={orgData}
        selectedId={selectedOrgId}
        onSelect={setSelectedOrgId}
        renderNode={renderOrgNode}
        searchPlaceholder="Tìm kiếm nhân viên..."
        showSearch={true}
      />
    </div>
  )
}

export const TreeViewExamples: React.FC = () => {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="text-xl font-bold mb-4">TreeView Component Examples</h2>
        <p className="text-gray-600 mb-6">
          Đây là các ví dụ sử dụng TreeView component cho nhiều loại dữ liệu
          khác nhau
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FileTreeExample />
        <OrganizationTreeExample />
      </div>
    </div>
  )
}

export default TreeViewExamples
