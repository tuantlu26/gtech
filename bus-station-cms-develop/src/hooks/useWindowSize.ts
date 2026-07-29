import { useEffect, useState } from 'react'

interface WindowSize {
  width: number
  height: number
}

export function useWindowSize(): WindowSize {
  const [windowSize, setWindowSize] = useState<WindowSize>({
    width: window.innerWidth,
    height: window.innerHeight,
  })

  useEffect(() => {
    // Hàm xử lý resize với debounce để tối ưu performance
    let timeoutId: number

    const handleResize = () => {
      clearTimeout(timeoutId)
      timeoutId = window.setTimeout(() => {
        setWindowSize({
          width: window.innerWidth,
          height: window.innerHeight,
        })
      }, 100) // Debounce 100ms
    }

    // Lắng nghe sự kiện resize
    window.addEventListener('resize', handleResize)

    // Cleanup khi component unmount
    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(timeoutId)
    }
  }, [])

  return windowSize
}
