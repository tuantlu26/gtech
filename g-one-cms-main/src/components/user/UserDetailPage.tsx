import { useParams, useNavigate } from '@tanstack/react-router';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { ArrowLeft, User, Mail, Phone, Calendar, Shield } from 'lucide-react';
import { useUser } from '../../hooks/useUser';
import { User as UserType } from '~/types/user';
import { useUsers } from '~/hooks/useUsers';
import { useToast } from '~/components/ui/use-toast';

export function UserDetailPage() {
  const { userId } = useParams({ from: '/user-management/$userId' });
  const navigate = useNavigate();
  const { toast } = useToast();
  const { deactivateUser, isDeactivatingUser, activateUser, isActivatingUser } = useUsers();

  // Sử dụng hook để lấy chi tiết user
  const { userData, isLoadingUser, error } = useUser(Number(userId));

  // Loading state
  if (isLoadingUser) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div>Đang tải thông tin người dùng...</div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !userData) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Không tìm thấy người dùng</h2>
            <p className="text-gray-600 mb-4">Người dùng không tồn tại hoặc đã bị xóa.</p>
            <Button onClick={() => navigate({ to: '/user-management' } as never)}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Quay lại danh sách
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const user = userData as UserType;

  // Handler khoá/mở khoá user
  const handleToggleActive = async () => {
    try {
      if (user.is_active) {
        await deactivateUser(user.id);
        toast({ title: 'Đã khoá người dùng', variant: 'default' });
      } else {
        await activateUser(user.id);
        toast({ title: 'Đã mở khoá người dùng', variant: 'default' });
      }
    } catch (err) {
      toast({
        title: user.is_active ? 'Khoá người dùng thất bại' : 'Mở khoá người dùng thất bại',
        description: 'Vui lòng thử lại sau',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header với nút quay lại */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate({ to: '/user-management' } as never)}
            className="cursor-pointer"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Quay lại
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Chi tiết người dùng</h1>
          </div>
        </div>
      </div>

      {/* Thông tin cơ bản */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="mr-2 h-5 w-5" />
              Thông tin cơ bản
            </div>

            {/* Nút Khoá/Mở khoá user */}
            <div className="flex gap-2 text-white">
              <Button
                variant={user.is_active ? 'destructive' : 'default'}
                onClick={handleToggleActive}
                disabled={isDeactivatingUser || isActivatingUser}
                className="cursor-pointer"
              >
                {user.is_active
                  ? isDeactivatingUser
                    ? 'Đang khoá...'
                    : 'Khoá'
                  : isActivatingUser
                    ? 'Đang mở khoá...'
                    : 'Mở khoá'}
              </Button>
            </div>
          </CardTitle>
          <CardDescription>Thông tin cá nhân của người dùng</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* ID */}
            <div className="flex items-center space-x-4">
              <label className="font-medium text-gray-700">ID:</label>
              <span className="text-gray-900">{user.id}</span>
            </div>

            {/* Họ tên */}
            <div className="flex items-center space-x-4">
              <label className="font-medium text-gray-700">Họ tên:</label>
              <span className="text-gray-900">{user.full_name || '--'}</span>
            </div>

            {/* Email */}
            <div className="flex items-center space-x-4">
              <Mail className="h-4 w-4 text-gray-500" />
              <label className="font-medium text-gray-700">Email:</label>
              <span className="text-gray-900">{user.email || '--'}</span>
            </div>

            {/* Số điện thoại */}
            <div className="flex items-center space-x-4">
              <Phone className="h-4 w-4 text-gray-500" />
              <label className="font-medium text-gray-700">Số điện thoại:</label>
              <span className="text-gray-900">{user.phone_number || '--'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trạng thái tài khoản */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="mr-2 h-5 w-5" />
            Trạng thái tài khoản
          </CardTitle>
          <CardDescription>Thông tin về trạng thái và xác thực của tài khoản</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Trạng thái hoạt động */}
            <div className="flex items-center space-x-4">
              <label className="font-medium text-gray-700">Trạng thái:</label>
              <div className="flex items-center gap-2">
                <div
                  className={`size-1.5 rounded-full ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`}
                ></div>
                <span className={user.is_active ? 'text-green-500' : 'text-red-500'}>
                  {user.is_active ? 'Đang hoạt động' : 'Đã khóa'}
                </span>
              </div>
            </div>

            {/* Xác thực số điện thoại */}
            <div className="flex items-center space-x-4">
              <label className="font-medium text-gray-700">Xác thực SĐT:</label>
              <div className="flex items-center gap-2">
                <div
                  className={`size-1.5 rounded-full ${user.is_phone_verified ? 'bg-green-500' : 'bg-red-500'}`}
                ></div>
                <span className={user.is_phone_verified ? 'text-green-500' : 'text-red-500'}>
                  {user.is_phone_verified ? 'Đã xác thực' : 'Chưa xác thực'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Thông tin thời gian */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2 h-5 w-5" />
            Thông tin thời gian
          </CardTitle>
          <CardDescription>Thời gian tạo và cập nhật tài khoản</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Ngày tạo */}
            <div className="flex items-center space-x-4">
              <label className="font-medium text-gray-700">Ngày tạo:</label>
              <span className="text-gray-900">
                {new Date(user.created_at).toLocaleString('vi-VN')}
              </span>
            </div>

            {/* Cập nhật lần cuối */}
            <div className="flex items-center space-x-4">
              <label className="font-medium text-gray-700">Cập nhật cuối:</label>
              <span className="text-gray-900">
                {new Date(user.updated_at).toLocaleString('vi-VN')}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
