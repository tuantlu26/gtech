import { cn } from "@/shared/utils/cn";

interface OrderStatusBadgeProps {
  status: string;
}

// const statusMap: Record<string, string> = {
//   pending: "Chờ xử lý",
//   confirmed: "Đã xử lý",
//   cancelled: "Đã hủy",
//   completed: "Đã thanh toán",
//   processing: "Đang xử lý",
//   failed: "Đã huỷ",
//   paid: "Đã thanh toán",
// };

// const bgColorMap: Record<string, string> = {
//   pending: "bg-yellow-500",
//   confirmed: "bg-green-500",
//   cancelled: "bg-red-500",
//   completed: "bg-green-500",
//   processing: "bg-blue-500",
//   failed: "bg-red-500",
//   paid: "bg-green-500",
// };

// const textColorMap: Record<string, string> = {
//   pending: "text-yellow-500",
//   confirmed: "text-green-500",
//   cancelled: "text-red-500",
//   completed: "text-green-500",
//   processing: "text-blue-500",
//   failed: "text-red-500",
//   paid: "text-green-500",
// };
// pending, paid, failed, refunded
const statusConfig = {
  failed: {
    label: "Đã huỷ",
    backgroundColor: "bg-[#FF4545]",
    textColor: "text-[#FF4545]",
  },
  refunded: {
    label: "Đã hoàn trả",
    backgroundColor: "bg-[#5C5C5C]",
    textColor: "text-[#5C5C5C]",
  },
  paid: {
    label: "Đã thanh toán",
    backgroundColor: "bg-[#2D5BFF]",
    textColor: "text-[#2D5BFF]",
  },
  pending: {
    label: "Chờ xử lý",
    backgroundColor: "bg-[#FF7F37]",
    textColor: "text-[#FF7F37]",
  },
  cancelled: {
    label: "Đã huỷ",
    backgroundColor: "bg-[#FF4545]",
    textColor: "text-[#FF4545]",
  },
} as const;

export const OrderStatusBadge = ({ status }: OrderStatusBadgeProps) => {
  const key = status.toLowerCase();
  const bgColor =
    key in statusConfig
      ? statusConfig[key as keyof typeof statusConfig].backgroundColor
      : "bg-gray-500";
  const textColor =
    key in statusConfig
      ? statusConfig[key as keyof typeof statusConfig].textColor
      : "text-gray-500";

  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-2 h-2 rounded-full", bgColor)} />
      <span className={cn(textColor)}>
        {key in statusConfig
          ? statusConfig[key as keyof typeof statusConfig].label
          : status}
      </span>
    </div>
  );
};
