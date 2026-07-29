import React, { useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  Search,
  CctvIcon,
  Check,
} from 'lucide-react'
import { SuccessIcon, ErrorIcon } from '../ui/icons'

const treeData = [
  {
    id: 'bxys',
    name: 'Bến xe Yên Sở',
    children: [
      {
        id: 'khu1',
        name: 'Khu vực 1',
        children: [],
      },
      {
        id: 'khu2',
        name: 'Khu vực 2',
        children: [
          {
            id: 'cam-khu-2-4',
            name: 'Camera #1',
            type: 'camera',
            status: 'error',
          },
          {
            id: 'cam-khu-2-5',
            name: 'Camera #2',
            type: 'camera',
            status: 'active',
          },
          {
            id: 'cam-khu-2-6',
            name: 'Camera #3',
            type: 'camera',
            status: 'active',
          },
          {
            id: 'cam-khu-2-7',
            name: 'Camera #4',
            type: 'camera',
            status: 'active',
          },
        ],
      },
      {
        id: 'khu3',
        name: 'Khu vực 3',
        children: [
          {
            id: 'cam1',
            name: 'Camera 1',
            type: 'camera',
            status: 'error',
          },
          {
            id: 'cam2',
            name: 'Camera 2',
            type: 'camera',
            status: 'active',
          },
          {
            id: 'cam3',
            name: 'Camera 3',
            type: 'camera',
            status: 'active',
          },
        ],
      },
      {
        id: 'cong1',
        name: 'Cổng 1',
        children: [],
      },
      {
        id: 'cong2',
        name: 'Cổng 2',
        children: [
          {
            id: 'cam4',
            name: 'Camera #1',
            type: 'camera',
            status: 'error',
          },
          {
            id: 'cam5',
            name: 'Camera #2',
            type: 'camera',
            status: 'active',
          },
          {
            id: 'cam6',
            name: 'Camera #3',
            type: 'camera',
            status: 'active',
          },
          {
            id: 'cam7',
            name: 'Camera #4',
            type: 'camera',
            status: 'active',
          },
        ],
      },
      {
        id: 'hl1',
        name: 'Hành lang 1',
        children: [],
      },
    ],
  },
]

function StatusBadge({ status }: { status: 'active' | 'error' }) {
  return status === 'active' ? <SuccessIcon /> : <ErrorIcon />
}

function TreeNode({ node, level, selectedCameraIds, onCameraSelect }: any) {
  const [expanded, setExpanded] = useState(level < 1)
  const isCamera = node.type === 'camera'
  const isSelected = isCamera && selectedCameraIds.includes(String(node.id))
  const hasChildren = node.children && node.children.length > 0
  return (
    <div>
      <div
        className={`flex items-center gap-2 justify-start py-1.5 px-2 rounded-lg cursor-pointer transition-colors hover:bg-[#2D5BFF] hover:text-white text-[#181818]`}
        style={{
          paddingLeft: 16 + level * 18,
          fontFamily: 'Mulish, sans-serif',
          fontSize: 14,
          fontWeight: hasChildren ? 700 : 500,
        }}
        onClick={() => {
          if (isCamera) {
            onCameraSelect(String(node.id))
          } else if (hasChildren) {
            setExpanded((v) => !v)
          }
        }}
      >
        {hasChildren && (
          <span className="mr-1">
            {expanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </span>
        )}
        {isCamera && <CctvIcon className="w-4 h-4 mr-1" />}
        <span className="truncate">{node.name}</span>
        {isCamera && <StatusBadge status={node.status} />}
        {isCamera && isSelected && (
          <Check className="w-4 h-4 text-blue-600 ml-1" />
        )}
      </div>
      {hasChildren && expanded && (
        <div>
          {node.children.map((child: any) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              selectedCameraIds={selectedCameraIds}
              onCameraSelect={onCameraSelect}
            />
          ))}
        </div>
      )}
    </div>
  )
}

const MonitoringTreeView: React.FC<{
  onCameraSelect: (id: string) => void
  selectedCameraIds: string[]
}> = ({ onCameraSelect, selectedCameraIds }) => {
  const [search, setSearch] = useState('')
  // Lọc node theo search nếu cần
  return (
    <div className="bg-white rounded-lg border p-3 min-w-[240px] max-w-[260px] h-full flex flex-col">
      <div className="mb-2">
        <div className="relative">
          <input
            className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="Tìm kiếm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ fontFamily: 'Mulish, sans-serif' }}
          />
          <Search className="absolute left-2 top-2.5 w-4 h-4 text-gray-400" />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {treeData.map((node) => (
          <TreeNode
            key={node.id}
            node={node}
            level={0}
            selectedCameraIds={selectedCameraIds}
            onCameraSelect={onCameraSelect}
          />
        ))}
      </div>
    </div>
  )
}

export default MonitoringTreeView
