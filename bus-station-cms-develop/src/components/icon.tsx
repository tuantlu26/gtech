import React from 'react'
import { ReactSVG } from 'react-svg'

interface IconProps {
  name: string
  className?: string
  size?: number
}

// Import tất cả SVG icons từ thư mục public/icons
const iconMap: Record<string, string> = {
  'overview-icon': '/icons/overview-icon.svg',
  'bus-fleet-icon': '/icons/bus-fleet-icon.svg',
  'person-management-icon': '/icons/person-management-icon.svg',
  'area-icon': '/icons/area-icon.svg',
  'device-management-icon': '/icons/device-management-icon.svg',
  'parking-icon': '/icons/parking-icon.svg',
  'reports-icon': '/icons/reports-icon.svg',
  'customer-groups-icon': '/icons/customer-groups-icon.svg',
  'vehicle-icon': '/icons/vehicle-icon.svg',
  'identity-icon': '/icons/identity-icon.svg',
  'devices-icon': '/icons/devices-icon.svg',
  'whitelist-blacklist-icon': '/icons/whitelist-blacklist-icon.svg',
  'security-icon': '/icons/security-icon.svg',
  'monitoring-icon': '/icons/monitoring-icon.svg',
  'face-icon': '/icons/face-icon.svg',
  'license-plate-icon': '/icons/license-plate-icon.svg',
  'employee-icon': '/icons/employee-icon.svg',
  'warning-icon': '/icons/warning-icon.svg',
  'notification-icon': '/icons/notification-icon.svg',
  'camera-icon': '/icons/camera-icon.svg',
  'stop-warning-icon': '/icons/stop-warning-icon.svg',
  'lanes-icon': '/icons/lanes-icon.svg',
  'vehicle-white-black-list-icon': '/icons/vehicle-white-black-list-icon.svg',
}

// Component để hiển thị icon SVG tùy chỉnh với khả năng thay đổi màu sắc
const Icon: React.FC<IconProps> = ({ name, className = '', size = 20 }) => {
  const iconPath = iconMap[name]

  if (!iconPath) {
    console.warn(`Icon "${name}" not found`)
    return (
      <div className={`${className}`} style={{ width: size, height: size }} />
    )
  }

  return (
    <ReactSVG
      src={iconPath}
      className={`inline-block ${className}`}
      beforeInjection={(svg) => {
        // Set size và các thuộc tính cho SVG
        svg.setAttribute('width', size.toString())
        svg.setAttribute('height', size.toString())

        // Đảm bảo SVG có thể thay đổi màu sắc thông qua CSS
        const paths = svg.querySelectorAll('path, g, circle, rect')
        paths.forEach((element) => {
          // Chỉ thay đổi fill nếu không phải transparent hoặc none
          const currentFill = element.getAttribute('fill')
          if (
            currentFill &&
            currentFill !== 'none' &&
            currentFill !== 'transparent'
          ) {
            element.setAttribute('fill', 'currentColor')
          }
        })
      }}
    />
  )
}

export default Icon
