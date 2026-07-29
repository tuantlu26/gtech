import * as React from 'react';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from '@tanstack/react-form';
import axiosInstance from '../api/axiosInstance';
import { createFileRoute } from '@tanstack/react-router';
import { authActions } from '~/store/auth.store';
import { ROUTES } from '~/constants/routes';

// Logic: Nếu đã có token thì redirect luôn
export default function LoginPage() {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = React.useState('');
  const login = authActions.login;

  // Sử dụng tanstack/react-form để quản lý form login
  const form = useForm({
    defaultValues: { email: '', password: '' },
    onSubmit: async ({ value }) => {
      try {
        setErrorMessage('');
        const res = await axiosInstance.post('/api/v1/auth/admin/login', {
          email: value.email,
          password: value.password,
        });

        if (res.data?.access_token) {
          login(res.data.access_token);
          navigate({ to: ROUTES.USER_MANAGEMENT } as never);
        } else {
          setErrorMessage(res.data?.message || 'Đăng nhập thất bại');
        }
      } catch (err: unknown) {
        let msg = 'Đăng nhập thất bại';
        if (typeof err === 'object' && err !== null && 'response' in err) {
          const e = err as { response?: { data?: { message?: string } } };
          const serverMsg = e.response?.data?.message || msg;
          // Chuyển đổi thông báo tiếng Anh thành tiếng Việt
          msg = serverMsg === 'Invalid credentials' ? 'Đăng nhập thất bại' : serverMsg;
        }
        setErrorMessage(msg);
      }
    },
  });

  // Logic chính: Form login dùng tanstack/react-form, binding input qua form.Field, gọi API thật, lưu token, redirect nếu đã đăng nhập
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-50">
      <Card className="p-8 w-full max-w-md space-y-6">
        <h1 className="text-2xl font-bold text-center">Đăng nhập</h1>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <form.Field
            name="email"
            validators={{
              onChange: ({ value }) => {
                if (!value) return 'Email là bắt buộc';
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                  return 'Email chưa đúng định dạng';
                }
              },
            }}
          >
            {(field) => (
              <div>
                <Label htmlFor={field.name}>Email</Label>
                <Input
                  id={field.name}
                  type="email"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Nhập email"
                  required
                />
                {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                  <div className="text-red-500 text-sm">{field.state.meta.errors.join(', ')}</div>
                )}
              </div>
            )}
          </form.Field>
          <form.Field name="password">
            {(field) => (
              <div>
                <Label htmlFor={field.name}>Mật khẩu</Label>
                <Input
                  id={field.name}
                  type="password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  required
                />
                {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                  <div className="text-red-500 text-sm">{field.state.meta.errors.join(', ')}</div>
                )}
              </div>
            )}
          </form.Field>
          {errorMessage && <div className="text-red-500 text-sm">{errorMessage}</div>}
          <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting]}>
            {([canSubmit, isSubmitting]) => (
              <Button type="submit" className="w-full" disabled={!canSubmit || isSubmitting}>
                {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </Button>
            )}
          </form.Subscribe>
        </form>
      </Card>
    </div>
  );
}

export const Route = createFileRoute(ROUTES.LOGIN)({
  component: LoginPage,
});
