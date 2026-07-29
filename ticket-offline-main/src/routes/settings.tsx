import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "~/components/ui/button";
import { ClockIcon, KeyboardIcon } from "~/components/icons";
import EditUserInfoModal from "~/components/settings/EditUserInfoModal";
import { useState } from "react";
import { useLogout } from "~/shared/hooks/useAuth";
import ChangePasswordModal from "~/components/settings/ChangePasswordModal";
import { useEmployee } from "~/shared/hooks/useEmployee";
import { useMyLoginHistory } from "~/shared/hooks/useMyLoginHistory";
import { formatFullDate } from "~/lib/utils";

const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value: string | undefined;
}) => (
  <div className="flex-1">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="font-semibold text-gray-800">{value}</p>
  </div>
);

const formatRole = (role: string) => {
  switch (role) {
    case "admin":
      return "Quản trị viên";
    case "manager":
      return "Quản lý";
    case "operator":
      return "Nhân viên vận hành";
    case "retailer":
      return "Nhân viên bán vé";
  }
};

const SettingsPage = () => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
    useState(false);
  const navigate = useNavigate();
  const logoutMutation = useLogout();

  // Lấy user_id từ localStorage
  const userId = localStorage.getItem("user_id") || "";
  const { data, isLoading, isError, error } = useEmployee(userId);

  // Mapping data sang accountInfo cho UI cũ
  const accountInfo = data
    ? {
        displayName: data.fullName || "Chưa có",
        username: data.email || "Chưa có",
        role: data.role || "Chưa có",
        phone: data.phoneNumber || "Chưa có",
        email: data.email || "Chưa có",
      }
    : {
        displayName: "Chưa có",
        username: "Chưa có",
        role: "Chưa có",
        phone: "Chưa có",
        email: "Chưa có",
      };

  const {
    data: loginHistoryData,
    isLoading: isLoadingHistory,
    isError: isErrorHistory,
  } = useMyLoginHistory();

  if (isLoading) {
    return (
      <div className="p-8 text-center">Đang tải thông tin tài khoản...</div>
    );
  }
  if (isError) {
    return (
      <div className="p-8 text-center text-red-500">
        Lỗi khi tải thông tin tài khoản: {error?.message}
      </div>
    );
  }

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate({ to: "/" });
      },
    });
  };

  return (
    <div className="p-8 bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900">
          Thiết lập tài khoản
        </h1>
      </div>

      <div className="space-y-6">
        {/* Account Information */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="font-bold text-lg text-gray-800">
              Thông tin tài khoản
            </h2>
            <Button
              variant="secondary"
              className="px-8 py-3 bg-[#ECF0FF] h-11 rounded-lg text-base font-extrabold leading-6 text-[#2D5BFF]"
              onClick={() => setIsEditModalOpen(true)}
            >
              Chỉnh sửa
            </Button>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <InfoRow label="Tên hiển thị" value={accountInfo.displayName} />
            <InfoRow label="Tên đăng nhập" value={accountInfo.username} />
            <InfoRow
              label="Vai trò"
              value={formatRole(accountInfo.role || "Chưa có")}
            />
            <InfoRow label="Điện thoại" value={accountInfo.phone} />
            <InfoRow label="Email" value={accountInfo.email} />
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-4 border-b">
            <h2 className="font-bold text-lg text-gray-800">
              Đăng nhập và bảo mật
            </h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <KeyboardIcon className="w-6 h-6" />
                <div>
                  <p className="font-semibold">Mật khẩu</p>
                  <p className="text-sm text-gray-500">
                    Sử dụng mật khẩu mạnh và thay đổi định kỳ 6 tháng/lần
                  </p>
                </div>
              </div>
              <Button
                variant="secondary"
                className="px-8 h-11 py-3 bg-[#ECF0FF] rounded-lg text-base font-extrabold leading-6 text-[#2D5BFF]"
                onClick={() => setIsChangePasswordModalOpen(true)}
              >
                Đổi mật khẩu
              </Button>
            </div>
            <div className="border-t pt-4">
              <div className="flex items-center gap-3 mb-4">
                <ClockIcon className="w-6 h-6" />
                <p className="font-semibold">Lịch sử đăng nhập</p>
              </div>
              <div className="space-y-3 pl-9">
                {isLoadingHistory ? (
                  <div>Đang tải lịch sử đăng nhập...</div>
                ) : isErrorHistory ? (
                  <div className="text-red-500 text-sm">
                    Có lỗi xảy ra vui lòng tải lại trang để xem lịch sử đăng
                    nhập
                  </div>
                ) : loginHistoryData && loginHistoryData.length > 0 ? (
                  loginHistoryData.slice(0, 10).map((item, index) => (
                    <div key={index} className="flex items-center text-sm">
                      <span className="text-gray-600">{item.browser}</span>
                      <span className="text-gray-400 mx-2">•</span>
                      <span className="text-gray-600">
                        {formatFullDate(item.loginTime)}
                      </span>
                      <span className="text-gray-400 mx-2">•</span>
                      <span className="text-gray-600">
                        {item.operatingSystem}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-gray-500 text-sm">
                    Không có lịch sử đăng nhập
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            variant="secondary"
            className="px-8 py-3 bg-[#FF7F37] h-11 rounded-lg text-base font-extrabold leading-6 text-white"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
          >
            Đăng xuất
          </Button>
        </div>
      </div>
      <EditUserInfoModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        userInfo={accountInfo}
      />
      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
    </div>
  );
};

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});
