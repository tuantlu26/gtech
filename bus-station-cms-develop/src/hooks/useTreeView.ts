import { useMemo, useState } from 'react'

export interface TreeNode {
  id: string
  name: string
  children?: Array<TreeNode>
  [key: string]: any
}

export interface TreeViewState {
  selectedId: string | null
  expandedIds: Set<string>
  searchTerm: string
}

export interface TreeViewConfig<T extends TreeNode> {
  data: Array<T>
  initialSelectedId?: string | null
  initialExpandedIds?: Set<string>
  initialSearchTerm?: string
  filterFunction?: (nodes: Array<T>, searchTerm: string) => Array<T>
  excludeNodeIds?: Set<string>
  selectableFilter?: (node: T) => boolean
}

// TreeView Model - quản lý business logic
export class TreeViewModel<T extends TreeNode> {
  private config: TreeViewConfig<T>

  constructor(config: TreeViewConfig<T>) {
    this.config = config
  }

  // Default filter function cho search
  defaultFilterFunction = (nodes: Array<T>, searchTerm: string): Array<T> => {
    if (!searchTerm) return nodes

    const filterNodes = (_nodes: Array<T>): Array<T> => {
      return _nodes.reduce((acc: Array<T>, node) => {
        const matchesName = node.name
          .toLowerCase()
          .includes(searchTerm.toLowerCase())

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
  }

  // Filter nodes dựa trên exclude logic
  filterExcludedNodes = (nodes: Array<T>): Array<T> => {
    if (!this.config.excludeNodeIds?.size) return nodes

    const filterNodes = (_nodes: Array<T>): Array<T> => {
      return _nodes.filter((node) => {
        if (this.config.excludeNodeIds?.has(node.id)) return false

        if (node.children) {
          node.children = filterNodes(node.children as Array<T>)
        }

        return true
      })
    }

    return filterNodes(nodes)
  }

  // Check if node is selectable
  isNodeSelectable = (node: T): boolean => {
    return this.config.selectableFilter
      ? this.config.selectableFilter(node)
      : true
  }

  // Get processed data với filter và exclude logic
  getProcessedData = (searchTerm: string): Array<T> => {
    let data = this.config.data

    // Apply exclude filter first
    data = this.filterExcludedNodes(data)

    // Apply search filter
    const filterFunc = this.config.filterFunction || this.defaultFilterFunction
    data = filterFunc(data, searchTerm)

    return data
  }
}

// Custom hook sử dụng TreeViewModel
export const useTreeView = <T extends TreeNode>(config: TreeViewConfig<T>) => {
  // State management
  const [state, setState] = useState<TreeViewState>({
    selectedId: config.initialSelectedId || null,
    expandedIds: config.initialExpandedIds || new Set<string>(),
    searchTerm: config.initialSearchTerm || '',
  })

  // Create model instance
  const model = useMemo(() => new TreeViewModel(config), [config])

  // Actions
  const actions = useMemo(
    () => ({
      // Select node với validation
      selectNode: (nodeId: string | null) => {
        setState((prev) => ({ ...prev, selectedId: nodeId }))
      },

      // Toggle expand state
      toggleExpand: (nodeId: string) => {
        setState((prev) => {
          const newExpandedIds = new Set(prev.expandedIds)
          if (newExpandedIds.has(nodeId)) {
            newExpandedIds.delete(nodeId)
          } else {
            newExpandedIds.add(nodeId)
          }
          return { ...prev, expandedIds: newExpandedIds }
        })
      },

      // Update search term
      setSearchTerm: (term: string) => {
        setState((prev) => ({ ...prev, searchTerm: term }))
      },

      // Expand all nodes
      expandAll: () => {
        const getAllNodeIds = (nodes: Array<T>): Array<string> => {
          return nodes.reduce((acc: Array<string>, node) => {
            acc.push(node.id)
            if (node.children) {
              acc.push(...getAllNodeIds(node.children as Array<T>))
            }
            return acc
          }, [])
        }

        const allIds = getAllNodeIds(config.data)
        setState((prev) => ({ ...prev, expandedIds: new Set(allIds) }))
      },

      // Collapse all nodes
      collapseAll: () => {
        setState((prev) => ({ ...prev, expandedIds: new Set() }))
      },

      // Reset to initial state
      reset: () => {
        setState({
          selectedId: config.initialSelectedId || null,
          expandedIds: config.initialExpandedIds || new Set<string>(),
          searchTerm: config.initialSearchTerm || '',
        })
      },
    }),
    [config],
  )

  // Computed values
  const computed = useMemo(
    () => ({
      // Get filtered data
      filteredData: model.getProcessedData(state.searchTerm),

      // Check if node is selected
      isNodeSelected: (nodeId: string) => state.selectedId === nodeId,

      // Check if node is expanded
      isNodeExpanded: (nodeId: string) => state.expandedIds.has(nodeId),

      // Check if node is selectable
      isNodeSelectable: (node: T) => model.isNodeSelectable(node),

      // Get selected node
      selectedNode: (() => {
        if (!state.selectedId) return null

        const findNode = (nodes: Array<T>): T | null => {
          for (const node of nodes) {
            if (node.id === state.selectedId) return node
            if (node.children) {
              const found = findNode(node.children as Array<T>)
              if (found) return found
            }
          }
          return null
        }

        return findNode(config.data)
      })(),
    }),
    [state, model, config.data],
  )

  return {
    state,
    actions,
    computed,
    model,
  }
}
