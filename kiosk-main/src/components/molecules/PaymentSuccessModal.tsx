import React from "react";
import { Check } from "lucide-react";

interface PaymentSuccessModalProps {
  isOpen: boolean;
  onRedirect?: () => void;
  title?: string;
  subtitle?: string;
}

export const PaymentSuccessModal: React.FC<PaymentSuccessModalProps> = ({
  isOpen,
  onRedirect,
  title = "Thanh toán thành công",
  subtitle = "Đang chuyển hướng đến trang vé của bạn",
}) => {
  // Auto redirect after 5 seconds
  React.useEffect(() => {
    if (isOpen && onRedirect) {
      const timer = setTimeout(() => {
        onRedirect();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isOpen, onRedirect]);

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
          {/* Success Icon */}
          <div
            className="flex items-center justify-center rounded-full"
            style={{
              width: "100px",
              height: "100px",
              backgroundColor: "#3AC922",
            }}
          >
            <Check size={50} color="white" strokeWidth={3} />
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
      </div>
    </div>
  );
};
