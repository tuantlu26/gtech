import React from "react";
import { cn } from "~/lib/utils";

export const DotIcon = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="6"
      height="6"
      viewBox="0 0 6 6"
      fill="currentColor"
    >
      <circle cx="3" cy="3" r="3" fill="currentColor" />
    </svg>
  );
};

interface StatusBadgeProps {
  /** Text hiển thị trong badge */
  text: string;
  /** Màu sắc cho text và dot (ví dụ: #10B672, blue-500, red-600) */
  color?: string;
  /** Kích thước dot (mặc định: size-1.5) */
  dotSize?: string;
  /** Class CSS tùy chỉnh */
  className?: string;
}

/**
 * Component StatusBadge - Hiển thị trạng thái với dot indicator
 *
 * @example
 * // Sử dụng cơ bản với màu mặc định
 * <StatusBadge text="Kết nối" />
 *
 * @example
 * // Tùy chỉnh màu sắc
 * <StatusBadge text="Online" color="#10B672" />
 * <StatusBadge text="Offline" color="text-gray-500" dotColor="bg-gray-500" />
 * <StatusBadge text="Warning" color="text-yellow-600" dotColor="bg-yellow-600" />
 *
 * @example
 * // Sử dụng với hex color
 * <StatusBadge text="Custom" color="#FF6B35" />
 */
const StatusBadge: React.FC<StatusBadgeProps> = ({
  text,
  color = "#10B672",
  className,
}) => {
  // Xử lý màu sắc - hỗ trợ cả hex và Tailwind classes
  const isHexColor = color.startsWith("#");
  const textColor = isHexColor ? `text-[${color}]` : color;

  return (
    <span
      style={{ color: textColor }}
      className={cn(
        "text-sm flex items-center gap-1 px-2 py-0.5",
        textColor,
        className
      )}
    >
      <DotIcon />
      {text}
    </span>
  );
};

export default StatusBadge;
