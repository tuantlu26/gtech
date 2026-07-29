import React from "react";
import { DownIcon, UpIcon } from "../icons";

interface QuantityInputProps {
  value: number;
  setValue: (v: number) => void;
  disabled?: boolean;
}

const QuantityInput: React.FC<QuantityInputProps> = ({
  value,
  setValue,
  disabled,
}) => {
  return (
    <div className="flex justify-between items-center gap-2 mt-1">
      <p className="text-[#5C5C5C] text-sm font-normal">Số vé</p>
      <div className="flex items-center gap-2">
        {/* Nút '-' */}
        <button
          disabled={disabled || value <= 1}
          onClick={() => setValue(Math.max(1, value - 1))}
          className={`w-8 h-8 rounded-lg border text-xl flex items-center justify-center transition-colors
            ${
              value <= 1 || disabled
                ? "bg-[#EFEFEF] text-[#BDBDBD] border-[#EFEFEF]"
                : "bg-[#2D5BFF] text-white border-[#2D5BFF] hover:brightness-110"
            }
          `}
        >
          <DownIcon />
        </button>
        {/* Số lượng - có thể nhập tay */}
        <input
          type="text"
          value={value}
          onChange={(e) => {
            const newValue = parseInt(e.target.value);
            // Giới hạn giá trị từ 1 đến 10
            const clampedValue = Math.max(1, Math.min(10, newValue)) || 0;
            setValue(clampedValue);
          }}
          onBlur={(e) => {
            // Đảm bảo giá trị hợp lệ khi blur
            const newValue = parseInt(e.target.value) || 1;
            const clampedValue = Math.max(1, Math.min(10, newValue));
            setValue(clampedValue);
          }}
          min="1"
          max="10"
          className="w-12 h-8 text-center rounded-lg bg-[#F8F8F8] text-[#5C5C5C] font-normal text-sm border-none focus:outline-none focus:ring-2 focus:ring-[#2D5BFF] focus:ring-opacity-50"
        />
        {/* Nút '+' */}
        <button
          disabled={disabled || value >= 10}
          onClick={() => setValue(Math.min(10, value + 1))}
          className={`w-8 h-8 rounded-lg border text-xl flex items-center justify-center transition-colors
            ${
              value >= 10 || disabled
                ? "bg-[#EFEFEF] text-[#BDBDBD] border-[#EFEFEF]"
                : "bg-[#2D5BFF] text-white border-[#2D5BFF] hover:brightness-110"
            }
          `}
        >
          <UpIcon />
        </button>
      </div>
    </div>
  );
};

export default QuantityInput;
