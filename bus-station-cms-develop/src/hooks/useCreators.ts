import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { CreatorOption } from '@/types/creators.types'
import { creatorsService } from '@/lib/creators-service'

// Hook để lấy danh sách users
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => creatorsService.getUsers({ paging: false, filter: null }),
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

// Hook để lấy danh sách clients
export const useClients = () => {
  return useQuery({
    queryKey: ['clients'],
    queryFn: () => creatorsService.getClients(),
    staleTime: 5 * 60 * 1000, // 5 phút
    gcTime: 10 * 60 * 1000, // 10 phút
  })
}

// Hook chính để lấy danh sách người tạo đã mapping
export const useCreators = () => {
  const { data: users, isLoading: isLoadingUsers } = useUsers()
  const { data: clients, isLoading: isLoadingClients } = useClients()

  // Mapping dữ liệu để sử dụng trong component
  const creators = useMemo<Array<CreatorOption>>(() => {
    const result: Array<CreatorOption> = []

    // Mapping users
    if (users?.data) {
      users.data.forEach((user) => {
        result.push({
          value: user.upn,
          label: user.upn,
          type: 'user',
        })
      })
    }

    // Mapping clients
    if (clients) {
      clients.forEach((client) => {
        result.push({
          value: client,
          label: client,
          type: 'client',
        })
      })
    }

    return result
  }, [users, clients])

  return {
    creators,
    isLoading: isLoadingUsers || isLoadingClients,
    users,
    clients,
  }
}

// Hook để lấy dữ liệu dạng select options cho MultiSelect component
export const useCreatorsForSelect = () => {
  const { creators, isLoading } = useCreators()

  // Mapping dữ liệu để sử dụng trong MultiSelect component
  const options = useMemo(() => {
    return creators.map((creator) => ({
      id: creator.value, // Giữ nguyên ID để gửi lên API
      name: creator.label, // Sử dụng label (có thể là display name)
    }))
  }, [creators])

  return {
    data: options,
    isLoading,
  }
}

// Hook để lấy dữ liệu dạng select options với display name cho MultiSelect component
export const useCreatorsForSelectWithDisplayName = () => {
  const { data: usersResponse, isLoading } = useUsers()

  // Mapping dữ liệu để sử dụng trong MultiSelect component với display name
  const options = useMemo(() => {
    const userOptions = usersResponse?.data
      ? usersResponse.data.map((user: any) => {
          // Tạo display name từ firstName và lastName
          return {
            id: user.upn, // Sử dụng upn làm ID để gửi lên API
            name: user.upn, // Sử dụng display name thay vì user.upn
          }
        })
      : []

    // Thêm 2 option tĩnh cho Mobile Application và Windows Application
    const staticOptions = [
      {
        id: 'Mobile Application',
        name: 'Mobile Application',
      },
      {
        id: 'Windows Application',
        name: 'Windows Application',
      },
    ]

    // Kết hợp static options và user options
    return [...staticOptions, ...userOptions]
  }, [usersResponse])

  return {
    data: options,
    isLoading,
  }
}
