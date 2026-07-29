import { memo } from "react";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

const BreadcrumbSection = memo(() => {
  return (
    <div className="bg-booking-background py-3">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base text-booking-muted">Trang chủ</span>
        <ArrowRightIcon className="w-4 h-4 text-gray-400" />
        <span className="text-base text-booking-muted">Tìm chuyến</span>
        <ArrowRightIcon className="w-4 h-4 text-gray-400" />
        <span className="text-base font-bold text-booking-text">
          Hoàn tất vé
        </span>
      </div>
      <h1 className="text-[32px] font-bold text-booking-text leading-10">
        Hoàn tất đặt vé
      </h1>
    </div>
  );
});

BreadcrumbSection.displayName = "BreadcrumbSection";

export default BreadcrumbSection;
