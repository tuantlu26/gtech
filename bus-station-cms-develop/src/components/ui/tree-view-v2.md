# TreeView V2 - Component tối ưu và tái sử dụng

## Tổng quan

TreeViewV2 là phiên bản tối ưu hóa của TreeView component, được thiết kế theo pattern MVVM và OOP để dễ dàng tái sử dụng cho nhiều tính năng khác nhau.

## Kiến trúc

### 1. **useTreeView Hook** (`src/hooks/useTreeView.ts`)

- **TreeViewModel**: Class quản lý business logic (filter, exclude, selection)
- **State management**: Quản lý selectedId, expandedIds, searchTerm
- **Actions**: Các hành động như selectNode, toggleExpand, search
- **Computed values**: Các giá trị được tính toán như filteredData, isSelected

### 2. **TreeViewV2 Component** (`src/components/ui/tree-view-v2.tsx`)

- Component UI sử dụng useTreeView hook
- Hỗ trợ custom rendering, filtering, search
- Performance optimization với React.memo và useCallback

## Ưu điểm so với phiên bản cũ

### ✅ **Tách biệt logic và UI**

- Logic business được tách ra useTreeView hook
- Component chỉ lo render UI
- Dễ test và maintain

### ✅ **Tính tái sử dụng cao**

- Một hook có thể dùng cho nhiều component khác nhau
- Generic type support cho mọi loại data
- Customizable filter, render, validation functions

### ✅ **Performance tối ưu**

- React.memo cho TreeItem components
- useCallback cho event handlers
- Efficient state updates
- Smart re-rendering

### ✅ **Clean Architecture**

- MVVM pattern
- OOP principles
- Single responsibility
- Easy to extend

## Cách sử dụng

### 1. **Basic Usage**

```tsx
import TreeViewV2 from '@/components/ui/tree-view-v2'
import type { TreeNode } from '@/hooks/useTreeView'

interface MyNode extends TreeNode {
  type: string
  isActive: boolean
}

const MyComponent = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <TreeViewV2
      data={myData}
      initialSelectedId={selectedId}
      onSelectionChange={(nodeId, node) => setSelectedId(nodeId)}
    />
  )
}
```

### 2. **Custom Rendering**

```tsx
const renderNode = useCallback((node: MyNode, isSelected: boolean) => (
  <div className="flex items-center gap-2">
    <Icon className="h-4 w-4" />
    <span>{node.name}</span>
    {node.isActive && <Badge>Active</Badge>}
  </div>
), [])

<TreeViewV2
  data={data}
  renderNode={renderNode}
/>
```

### 3. **Custom Filtering**

```tsx
// Chỉ cho phép select nodes active
const selectableFilter = useCallback((node: MyNode) => {
  return node.isActive
}, [])

// Custom search logic
const filterFunction = useCallback((nodes: MyNode[], searchTerm: string) => {
  // Custom filter logic
  return filteredNodes
}, [])

<TreeViewV2
  data={data}
  selectableFilter={selectableFilter}
  filterFunction={filterFunction}
/>
```

### 4. **Exclude Nodes**

```tsx
const excludedIds = new Set(['node1', 'node2'])

<TreeViewV2
  data={data}
  excludeNodeIds={excludedIds}
/>
```

## Ví dụ thực tế

### 1. **File Explorer**

```tsx
interface FileNode extends TreeNode {
  type: 'file' | 'folder'
  size?: number
  extension?: string
}

const FileTree = () => {
  return (
    <TreeViewV2
      data={fileData}
      renderNode={(node, isSelected) => (
        <div className="flex items-center gap-2">
          {node.type === 'folder' ? <FolderIcon /> : <FileIcon />}
          <span>{node.name}</span>
          {node.extension && <Badge>{node.extension}</Badge>}
        </div>
      )}
      selectableFilter={(node) => node.type === 'file'}
      searchPlaceholder="Tìm kiếm files..."
    />
  )
}
```

### 2. **Organization Chart**

```tsx
interface OrgNode extends TreeNode {
  position: string
  isActive: boolean
  department: string
}

const OrgChart = () => {
  return (
    <TreeViewV2
      data={orgData}
      renderNode={(node, isSelected) => (
        <div className="flex flex-col">
          <span className="font-medium">{node.name}</span>
          <span className="text-sm text-gray-500">{node.position}</span>
        </div>
      )}
      selectableFilter={(node) => node.isActive}
      searchPlaceholder="Tìm kiếm nhân viên..."
    />
  )
}
```

### 3. **Area Selector**

```tsx
// Thay thế AreaTreeSelector cũ
const AreaSelector = ({ excludeAreaId, onSelect }) => {
  const excludedIds = useMemo(() => {
    // Logic tính excluded descendants
    return getExcludedAreaIds(excludeAreaId)
  }, [excludeAreaId])

  return (
    <TreeViewV2
      data={areaData}
      excludeNodeIds={excludedIds}
      renderNode={(node, isSelected) => (
        <div className="flex items-center gap-2">
          <MapPin className="h-3 w-3" />
          <span>{node.name}</span>
        </div>
      )}
      showClearOption={true}
      clearOptionText="-- Không có khu vực cha --"
      onSelectionChange={onSelect}
    />
  )
}
```

## API Reference

### TreeViewV2Props

| Prop                | Type                                                | Default              | Description                     |
| ------------------- | --------------------------------------------------- | -------------------- | ------------------------------- |
| `data`              | `Array<T extends TreeNode>`                         | -                    | **Required.** Dữ liệu tree      |
| `initialSelectedId` | `string \| null`                                    | `null`               | ID node được chọn ban đầu       |
| `renderNode`        | `(node: T, isSelected: boolean) => ReactNode`       | -                    | Custom render function          |
| `selectableFilter`  | `(node: T) => boolean`                              | -                    | Filter nodes có thể select      |
| `filterFunction`    | `(nodes: T[], searchTerm: string) => T[]`           | -                    | Custom search logic             |
| `excludeNodeIds`    | `Set<string>`                                       | -                    | Set IDs của nodes bị loại trừ   |
| `searchPlaceholder` | `string`                                            | `'Tìm kiếm...'`      | Placeholder cho search input    |
| `showSearch`        | `boolean`                                           | `true`               | Hiển thị search box             |
| `showClearOption`   | `boolean`                                           | `false`              | Hiển thị option bỏ chọn         |
| `clearOptionText`   | `string`                                            | `'-- Không chọn --'` | Text cho clear option           |
| `emptyStateText`    | `string`                                            | `'Không có dữ liệu'` | Text khi không có data          |
| `onSelectionChange` | `(nodeId: string \| null, node: T \| null) => void` | -                    | Callback khi selection thay đổi |
| `className`         | `string`                                            | `''`                 | CSS class                       |
| `headerActions`     | `ReactNode`                                         | -                    | Custom actions trong header     |

### useTreeView Hook

```tsx
const { state, actions, computed } = useTreeView(config)
```

#### State

- `selectedId`: ID của node được chọn
- `expandedIds`: Set các node đang được expand
- `searchTerm`: Search term hiện tại

#### Actions

- `selectNode(nodeId)`: Chọn node
- `toggleExpand(nodeId)`: Toggle expand state
- `setSearchTerm(term)`: Set search term
- `expandAll()`: Expand tất cả nodes
- `collapseAll()`: Collapse tất cả nodes
- `reset()`: Reset về state ban đầu

#### Computed

- `filteredData`: Data sau khi filter
- `isNodeSelected(nodeId)`: Check node có được chọn
- `isNodeExpanded(nodeId)`: Check node có được expand
- `isNodeSelectable(node)`: Check node có thể select
- `selectedNode`: Node object được chọn

## Migration từ phiên bản cũ

### Before (TreeView cũ)

```tsx
// Code dài và phức tạp
const AreaTreeSelector = ({ areas, selectedId, onSelect, excludeId }) => {
  const [isOpen, setIsOpen] = useState({})
  const [searchTerm, setSearchTerm] = useState('')

  // Nhiều logic phức tạp...

  return <div>{/* Render tree manually */}</div>
}
```

### After (TreeViewV2)

```tsx
// Code ngắn gọn và dễ hiểu
const AreaTreeSelector = ({ areas, selectedId, onSelect, excludeId }) => {
  const excludedIds = useMemo(() => getExcludedAreaIds(excludeId), [excludeId])

  return (
    <TreeViewV2
      data={areas}
      initialSelectedId={selectedId}
      excludeNodeIds={excludedIds}
      renderNode={renderAreaNode}
      onSelectionChange={onSelect}
      showClearOption={true}
    />
  )
}
```

## Best Practices

### ✅ **DO**

- Sử dụng useCallback cho render functions
- Sử dụng useMemo cho expensive computations
- Implement TreeNode interface đúng cách
- Sử dụng selectableFilter thay vì disable logic
- Tận dụng computed values từ hook

### ❌ **DON'T**

- Tạo inline functions trong render
- Mutate data trực tiếp
- Bypass hook state management
- Hardcode styles trong component
- Sử dụng index làm key

## Performance Tips

1. **Memoize render functions**

   ```tsx
   const renderNode = useCallback((node, isSelected) => (
     // render logic
   ), [dependencies])
   ```

2. **Optimize filter functions**

   ```tsx
   const selectableFilter = useCallback((node) => {
     return node.isActive // Simple boolean check
   }, [])
   ```

3. **Use stable keys**

   ```tsx
   // Good: Use unique, stable IDs
   data.map((node) => ({ ...node, id: node.id }))

   // Bad: Use index
   data.map((node, index) => ({ ...node, id: index }))
   ```

4. **Minimize re-renders**
   - Sử dụng React.memo cho components
   - Tránh tạo objects/arrays mới trong render
   - Sử dụng proper dependencies trong hooks

## Testing

```tsx
import { renderHook } from '@testing-library/react'
import { useTreeView } from '@/hooks/useTreeView'

test('should select node', () => {
  const { result } = renderHook(() => useTreeView({ data: mockData }))

  act(() => {
    result.current.actions.selectNode('node-1')
  })

  expect(result.current.state.selectedId).toBe('node-1')
})
```
