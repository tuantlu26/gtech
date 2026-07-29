import React from "react";
import { FailedIcon } from "../icons";

interface PaymentFailedModalProps {
  isOpen: boolean;
  onGoHome?: () => void;
  onGoBack?: () => void;
  title?: string;
  subtitle?: string;
}

export const PaymentFailedModal: React.FC<PaymentFailedModalProps> = ({
  isOpen,
  onGoHome,
  onGoBack,
  title = "Thanh toán không thành công",
  subtitle = "Mã QR thanh toán đã hết hạn. Vui lòng thao tác lại",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      {/* Modal Container */}
      <div
        className="bg-white rounded-xl p-10 flex flex-col items-center gap-6 shadow-lg"
        style={{
          width: "500px",
          boxShadow: "0px 0px 20px 0px rgba(132, 132, 132, 0.2)",
        }}
      >
        {/* Content Frame */}
        <div className="flex flex-col items-center gap-3 w-full">
          {/* Warning Icon */}
          <div
            className="flex items-center mb-2 justify-center p-2 rounded-full"
            style={{
              width: "100px",
              height: "100px",
              backgroundColor: "#FFBB33",
            }}
          >
            <FailedIcon />
          </div>

          {/* Title */}
          <h2
            className="text-center font-extrabold text-[#181818]"
            style={{
              fontFamily: "Mulish, sans-serif",
              fontSize: "24px",
              lineHeight: "1.25em",
              fontWeight: 800,
            }}
          >
            {title}
          </h2>

          {/* Subtitle */}
          <p
            className="text-center text-[#5C5C5C]"
            style={{
              fontFamily: "Mulish, sans-serif",
              fontSize: "16px",
              lineHeight: "1.25em",
              fontWeight: 400,
            }}
          >
            {subtitle}
          </p>
        </div>

        {/* Buttons Frame */}
        <div className="flex flex-row justify-stretch items-stretch w-full gap-4">
          {/* Secondary Button - Go Home */}
          <button
            onClick={onGoHome}
            className="flex-1 flex justify-center cursor-pointer items-center py-3 px-8 rounded-lg font-extrabold text-[18px] transition-colors"
            style={{
              backgroundColor: "#ECF0FF",
              color: "#2D5BFF",
              fontFamily: "Mulish, sans-serif",
              lineHeight: "1.3333333333333333em",
              letterSpacing: "2%",
            }}
          >
            Về trang chủ
          </button>

          {/* Primary Button - Go Back */}
          <button
            onClick={onGoBack}
            className="flex-1 flex justify-center cursor-pointer items-center py-3 px-8 rounded-lg font-extrabold text-[18px] transition-colors"
            style={{
              backgroundColor: "#2D5BFF",
              color: "#FFFFFF",
              fontFamily: "Mulish, sans-serif",
              lineHeight: "1.3333333333333333em",
              letterSpacing: "2%",
            }}
          >
            Quay lại
          </button>
        </div>
      </div>
    </div>
  );
};
