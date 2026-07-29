import { Store } from '@tanstack/store';
import { useStore } from '@tanstack/react-store';

// Định nghĩa state cho auth
interface AuthState {
  isAuthenticated: boolean;
}

// Helper function để safely check localStorage
const hasValidToken = (): boolean => {
  if (typeof window === 'undefined') return false;
  const token = localStorage.getItem('access_token');
  return !!token;
};

// Store cho domain auth, chỉ lưu trạng thái đăng nhập
const authStore = new Store<AuthState>({
  isAuthenticated: hasValidToken(),
});

// Action: login
function login(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('access_token', token);
    authStore.setState((prev: AuthState) => ({ ...prev, isAuthenticated: true }));
  }
}

// Action: logout
function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token');
    authStore.setState((prev: AuthState) => ({ ...prev, isAuthenticated: false }));
  }
}

// Action: check and sync auth state with localStorage
function syncAuthState() {
  const isValidToken = hasValidToken();
  authStore.setState((prev: AuthState) => ({ ...prev, isAuthenticated: isValidToken }));
}

// Custom hook: chỉ export selector và action cần thiết
export function useAuthSelector<T>(selector: (state: AuthState) => T): T {
  return useStore(authStore, selector);
}

export const authActions = {
  login,
  logout,
  syncAuthState,
};

// Comment: Store này chỉ export selector và action cần thiết, không lộ logic nội bộ, không mutate trực tiếp state ngoài action.
// Thêm helper để handle SSR và sync state với localStorage
