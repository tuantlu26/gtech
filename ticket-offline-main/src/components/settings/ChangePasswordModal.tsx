import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "~/shared/components/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { EyeIcon, UnlockedEyeIcon } from "~/components/icons";
import { useChangeEmployeePassword } from "~/shared/hooks/useChangeEmployeePassword";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PasswordInput = ({
  id,
  label,
  value,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}) => {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="col-span-2 relative">
      <Label htmlFor={id}>
        {label} <span className="text-red-500">*</span>
      </Label>
      <Input
        id={id}
        type={showPassword ? "text" : "password"}
        className="pr-10"
        value={value}
        onChange={onChange}
        disabled={disabled}
      />
      <button
        type="button"
        className="absolute right-3 bottom-1 transform -translate-y-1/2"
        onClick={() => setShowPassword(!showPassword)}
        tabIndex={-1}
      >
        {showPassword ? <UnlockedEyeIcon /> : <EyeIcon />}
      </button>
    </div>
  );
};

const ChangePasswordModal = ({ isOpen, onClose }: ChangePasswordModalProps) => {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const changePassword = useChangeEmployeePassword();

  useEffect(() => {
    if (isOpen) {
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setError("");
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setError("Vui lòng nhập đầy đủ thông tin.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("Mật khẩu mới không khớp.");
      return;
    }
    if (form.newPassword === form.currentPassword) {
      setError("Mật khẩu mới không được trùng với mật khẩu hiện tại.");
      return;
    }
    changePassword.mutate(
      {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: () => {
          setError("Mật khẩu hiện tại chưa chính xác");
        },
      }
    );
  };

  if (!isOpen) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[472px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Đổi mật khẩu</DialogTitle>
          <p className="text-sm text-[#5C5C5C]">
            Tối thiểu 8 ký tự; Chứa các ký tự : Chữ hoa, thường, Số, Ký tự đặc
            biệt.
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-6 mb-6">
            <PasswordInput
              id="currentPassword"
              label="Mật khẩu hiện tại"
              value={form.currentPassword}
              onChange={handleChange}
              disabled={changePassword.isPending}
            />
            <PasswordInput
              id="newPassword"
              label="Mật khẩu mới"
              value={form.newPassword}
              onChange={handleChange}
              disabled={changePassword.isPending}
            />
            <PasswordInput
              id="confirmPassword"
              label="Nhập lại mật khẩu mới"
              value={form.confirmPassword}
              onChange={handleChange}
              disabled={changePassword.isPending}
            />
            {error && (
              <div className="col-span-2 text-red-500 text-sm">{error}</div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="secondary"
              className="bg-[#ECF0FF] rounded-lg h-11 px-8 text-base font-extrabold leading-6 text-[#2D5BFF]"
              onClick={onClose}
              disabled={changePassword.isPending}
            >
              Bỏ qua
            </Button>
            <Button
              type="submit"
              className="bg-[#2D5BFF] h-11 px-8 rounded-lg text-white hover:bg-blue-400 text-base font-extrabold leading-6"
              disabled={changePassword.isPending}
            >
              {changePassword.isPending ? "Đang lưu..." : "Lưu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ChangePasswordModal;
