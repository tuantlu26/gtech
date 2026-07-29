import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Checkbox } from "../components/ui/checkbox";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { useSignin } from "../shared/hooks/useAuth";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, UnlockedEyeIcon } from "~/components/icons";
import { Controller } from "react-hook-form";

// Định nghĩa schema validate với zod
const loginSchema = z.object({
  email: z
    .string()
    .transform((val) => val.trim())
    .pipe(z.string().email({ message: "Email không hợp lệ" })),
  password: z.string().min(8, { message: "Mật khẩu phải từ 8 ký tự" }),
  remember: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// Layout chính màn đăng nhập sử dụng shardcn/ui + react-hook-form + zod
const LoginLayout = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const signin = useSignin();

  const savedEmail = localStorage.getItem("saved_email") ?? "";
  const savedPassword = localStorage.getItem("saved_password") ?? "";

  // Sử dụng react-hook-form với zod để quản lý form và validate
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    control,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: savedEmail,
      password: savedPassword,
      remember: !!(savedEmail && savedPassword),
    },
  });

  // Xử lý submit form
  const onSubmit = async (data: LoginFormValues) => {
    signin.mutate(
      { email: data.email, password: data.password },
      {
        onSuccess: () => {
          if (data.remember) {
            localStorage.setItem("saved_email", data.email);
            localStorage.setItem("saved_password", data.password);
          } else {
            localStorage.removeItem("saved_email");
            localStorage.removeItem("saved_password");
          }
          navigate({ to: "/tickets" });
        },
        onError: () => {
          // Hiển thị lỗi đăng nhập bằng react-hook-form
          setError("root", { message: "Sai tài khoản hoặc mật khẩu" });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8] flex flex-col">
      {/* Khối đăng nhập */}
      <main className="flex-1 flex items-center justify-center">
        <Card className="rounded-2xl shadow-lg p-10 w-full max-w-md flex flex-col gap-6">
          <h2 className="text-2xl font-extrabold text-center text-[#181818] mb-2">
            Đăng nhập
          </h2>
          <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>
              <Label
                htmlFor="email"
                className="mb-1 block text-sm font-medium text-[#181818]"
              >
                Email
              </Label>
              <Input
                id="email"
                type="text"
                placeholder="Nhập email"
                autoComplete="username"
                {...register("email")}
                aria-invalid={!!errors.email}
                onChange={() => setError("email", { message: "" })}
              />
              {errors.email && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.email.message}
                </div>
              )}
            </div>
            <div>
              <Label
                htmlFor="password"
                className="mb-1 block text-sm font-medium text-[#181818]"
              >
                Mật khẩu
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Nhập mật khẩu"
                  autoComplete="current-password"
                  className="pr-10"
                  {...register("password")}
                  aria-invalid={!!errors.password}
                />
                <span
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeIcon /> : <UnlockedEyeIcon />}
                </span>
              </div>
              {errors.password && (
                <div className="text-red-500 text-xs mt-1">
                  {errors.password.message}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <Controller
                  name="remember"
                  control={control}
                  render={({ field }) => (
                    <Checkbox
                      id="remember"
                      checked={!!field.value}
                      onCheckedChange={(val) => field.onChange(!!val)}
                    />
                  )}
                />
                <Label
                  htmlFor="remember"
                  className="text-sm text-[#181818] font-normal cursor-pointer"
                >
                  Lưu tài khoản
                </Label>
              </div>
            </div>
            {/* Hiển thị lỗi chung nếu có */}
            {errors.root && (
              <div className="text-red-500 text-sm text-center mt-2">
                {errors.root.message}
              </div>
            )}
            <Button
              className="w-full bg-[#2D5BFF] text-white font-extrabold text-lg rounded-lg py-3 mt-6 hover:bg-blue-700 transition"
              type="submit"
              disabled={isSubmitting || signin.isPending}
            >
              Đăng nhập
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
};

export const Route = createFileRoute("/")({
  component: LoginLayout,
});

export default LoginLayout;
