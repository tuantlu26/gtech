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
import { useState, useEffect } from "react";
import { useUpdateEmployeeProfile } from "~/shared/hooks/useEmployeeProfile";
import { useForm } from "react-hook-form";

interface EditUserInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  userInfo: {
    displayName: string;
    username: string;
    phone: string;
    email: string;
  };
}

const phoneRegexVN = /^(0[3|5|7|8|9])+([0-9]{8})$/;

const EditUserInfoModal = ({
  isOpen,
  onClose,
  userInfo,
}: EditUserInfoModalProps) => {
  const updateProfile = useUpdateEmployeeProfile();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      displayName: "",
      phone: "",
      email: "",
    },
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      reset({
        displayName: userInfo.displayName || "",
        phone: userInfo.phone || "",
        email: userInfo.email || "",
      });
      setError("");
    }
  }, [isOpen, userInfo, reset]);

  const onSubmit = async (data: any) => {
    setError("");
    updateProfile.mutate(
      {
        fullName: data.displayName,
        phoneNumber: data.phone,
        email: data.email,
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (err: any) => {
          setError("Cập nhật không thành công");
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
          <DialogTitle className="text-lg font-bold">
            Sửa thông tin của {userInfo.username}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="p-6 grid grid-cols-2 gap-6">
            <div className="col-span-1">
              <Label htmlFor="displayName">
                Tên hiển thị <span className="text-red-500">*</span>
              </Label>
              <Input
                id="displayName"
                {...register("displayName", {
                  required: "Tên hiển thị không được để trống",
                })}
                disabled={updateProfile.isPending}
              />
              {errors.displayName && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.displayName.message as string}
                </div>
              )}
            </div>
            <div className="col-span-1">
              <Label htmlFor="phone">
                Điện thoại <span className="text-red-500">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                {...register("phone", {
                  required: "Số điện thoại không được để trống",
                  pattern: {
                    value: phoneRegexVN,
                    message:
                      "Số điện thoại bao gồm 10 ký tự số bắt đầu là số 0 ",
                  },
                })}
                disabled={updateProfile.isPending}
              />
              {errors.phone && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.phone.message as string}
                </div>
              )}
            </div>
            <div className="col-span-2">
              <Label htmlFor="email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                {...register("email", {
                  required: "Email không được để trống",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Email không hợp lệ",
                  },
                  onChange: (e) => {
                    setValue("email", e.target.value.trim());
                  },
                })}
                disabled={updateProfile.isPending}
              />
              {errors.email && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.email.message as string}
                </div>
              )}
            </div>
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
              disabled={updateProfile.isPending}
            >
              Bỏ qua
            </Button>
            <Button
              type="submit"
              className="bg-[#2D5BFF] h-11 px-8 rounded-lg text-white hover:bg-blue-400 text-base font-extrabold leading-6"
              disabled={updateProfile.isPending}
            >
              {updateProfile.isPending ? "Đang lưu..." : "Lưu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditUserInfoModal;
