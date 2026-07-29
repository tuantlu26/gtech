# TreeView Component

TreeView là một component generic có thể tái sử dụng để hiển thị dữ liệu có cấu trúc cây (tree structure) với các tính năng expand/collapse, selection, và tìm kiếm.

## Tính năng chính

- **Generic Type Support**: Hỗ trợ bất kỳ loại dữ liệu nào extend từ `TreeNode` interface
- **Tìm kiếm**: Tích hợp sẵn tính năng tìm kiếm với filter function tùy chỉnh
- **Selection**: Hỗ trợ single selection với callback handlers
- **Expand/Collapse**: Quản lý trạng thái mở/đóng của tree nodes
- **Custom Rendering**: Cho phép tùy chỉnh cách hiển thị từng node
- **Header Actions**: Hỗ trợ thêm các action buttons ở header

## Interface

### TreeNode

```typescript
export interface TreeNode {
  id: string
  name: string
  children?: TreeNode[]
  [key: string]: any // Allow additional properties
}
```

### TreeViewProps

```typescript
export interface TreeViewProps<T extends TreeNode> {
  data: T[] // Dữ liệu tree
  selectedId?: string | null // ID node đang được chọn
  onSelect?: (nodeId: string | null) => void // Callback khi chọn node
  searchTerm?: string // Từ khóa tìm kiếm
  onSearchChange?: (term: string) => void // Callback thay đổi search
  searchPlaceholder?: string // Placeholder cho ô tìm kiếm
  showSearch?: boolean // Hiển thị ô tìm kiếm (default: true)
  renderNode?: (node: T, isSelected: boolean) => React.ReactNode // Custom render
  filterFunction?: (nodes: T[], searchTerm: string) => T[] // Custom filter function
  expandedIds?: Set<string> // External expand state
  onToggleExpand?: (nodeId: string) => void // Callback expand/collapse
  className?: string // CSS class tùy chỉnh
  headerActions?: React.ReactNode // Actions ở header
}
```

## Cách sử dụng cơ bản

### 1. Sử dụng đơn giản

```typescript
import TreeView, { TreeNode } from '@/components/ui/tree-view'

const data: TreeNode[] = [
  {
    id: '1',
    name: 'Parent 1',
    children: [
      { id: '2', name: 'Child 1' },
      { id: '3', name: 'Child 2' }
    ]
  }
]

function MyComponent() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <TreeView
      data={data}
      selectedId={selectedId}
      onSelect={setSelectedId}
    />
  )
}
```

### 2. Với custom data type

```typescript
interface FileNode extends TreeNode {
  type: 'file' | 'folder'
  size?: number
}

const fileData: FileNode[] = [
  {
    id: '1',
    name: 'src',
    type: 'folder',
    children: [
      {
        id: '2',
        name: 'app.tsx',
        type: 'file',
        size: 1024
      }
    ]
  }
]

function FileExplorer() {
  const renderFileNode = useCallback((node: FileNode, isSelected: boolean) => (
    <div className="flex items-center gap-2">
      <span>{node.type === 'folder' ? '📁' : '📄'}</span>
      <span>{node.name}</span>
      {node.size && <span className="text-xs text-gray-500">{node.size}B</span>}
    </div>
  ), [])

  return (
    <TreeView
      data={fileData}
      renderNode={renderFileNode}
      searchPlaceholder="Tìm kiếm file..."
    />
  )
}
```

### 3. Với header actions

```typescript
function AreaManagement() {
  const headerActions = (
    <div className="flex gap-2">
      <Button onClick={handleAdd}>
        <Plus className="h-4 w-4" />
      </Button>
      <Button onClick={handleEdit} disabled={!selectedId}>
        <Edit className="h-4 w-4" />
      </Button>
    </div>
  )

  return (
    <TreeView
      data={areas}
      selectedId={selectedId}
      onSelect={setSelectedId}
      headerActions={headerActions}
      searchPlaceholder="Tìm kiếm khu vực..."
    />
  )
}
```

### 4. Với custom filter function

```typescript
const customFilter = useCallback((nodes: MyNode[], term: string) => {
  // Custom logic để filter nodes
  return nodes.filter(node =>
    node.name.includes(term) ||
    node.customProperty?.includes(term)
  )
}, [])

return (
  <TreeView
    data={data}
    filterFunction={customFilter}
  />
)
```

## Ví dụ thực tế

Xem file `tree-view-example.tsx` để có các ví dụ đầy đủ về:

- File Explorer với icons và file sizes
- Organization Chart với employee information
- Cách sử dụng custom render functions
- Tích hợp với shadcn/ui components

## Best Practices

1. **Memoization**: Sử dụng `useCallback` cho render functions và event handlers
2. **Key stability**: Đảm bảo ID của nodes là unique và stable
3. **Performance**: Với dữ liệu lớn, cân nhắc sử dụng virtualization
4. **Accessibility**: TreeView đã tích hợp basic accessibility, có thể mở rộng thêm
5. **Custom styling**: Sử dụng className prop hoặc CSS modules để custom styling

## Migration từ AreaTreeItem

Nếu bạn đang sử dụng AreaTreeItem cũ:

```typescript
// Cũ
<AreaTreeItem
  area={area}
  selectedAreaId={selectedId}
  onSelectArea={setSelectedId}
/>

// Mới
<TreeView
  data={[area]}
  selectedId={selectedId}
  onSelect={setSelectedId}
/>
```
