import React, { useState } from "react";
import { Button } from "@/shared/components/button";
import { PasswordInput } from "@/shared/components";
import { cn } from "@/lib/utils";

interface PasswordSetupProps {
  onPasswordSet?: (password: string) => void;
  onBack?: () => void;
  className?: string;
  isLoading?: boolean;
}

export const PasswordSetup: React.FC<PasswordSetupProps> = ({
  onPasswordSet,
  onBack: _onBack,
  className,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validatePassword = (password: string) => {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push("ít nhất 8 ký tự");
    }
    if (!/[A-Z]/.test(password)) {
      errors.push("chữ hoa");
    }
    if (!/[a-z]/.test(password)) {
      errors.push("chữ thường");
    }
    if (!/[0-9]/.test(password)) {
      errors.push("số");
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push("ký tự đặc biệt");
    }

    return errors;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.password) {
      newErrors.password = "Mật khẩu là bắt buộc";
    } else {
      const passwordErrors = validatePassword(formData.password);
      if (passwordErrors.length > 0) {
        newErrors.password = `Mật khẩu thiếu: ${passwordErrors.join(", ")}`;
      }
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng nhập lại mật khẩu";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    onPasswordSet?.(formData.password);
  };

  return (
    <div className={cn("w-full max-w-md mx-auto", className)}>
      <div className="space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h2 className="text-[32px] font-extrabold text-[#181818] leading-tight">
            Tạo mật khẩu mới
          </h2>
          <p className="text-[18px] text-[#5C5C5C] leading-relaxed">
            Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường, số và
            ký tự đặc biệt.
          </p>
        </div>

        {/* Form */}
        <div className="space-y-4">
          {/* Password Field */}
          <PasswordInput
            name="password"
            placeholder="Mật khẩu"
            value={formData.password}
            onChange={(e) => handleInputChange("password", e.target.value)}
            error={errors.password}
          />

          {/* Confirm Password Field */}
          <PasswordInput
            name="confirmPassword"
            placeholder="Nhập lại mật khẩu"
            value={formData.confirmPassword}
            onChange={(e) =>
              handleInputChange("confirmPassword", e.target.value)
            }
            error={errors.confirmPassword}
          />

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full bg-[#2D5BFF] hover:bg-[#2D5BFF]/90 text-white py-6 rounded-lg font-extrabold text-[18px] tracking-wide"
          >
            {isLoading ? "Đang xử lý..." : "Hoàn tất"}
          </Button>
        </div>
      </div>
    </div>
  );
};
