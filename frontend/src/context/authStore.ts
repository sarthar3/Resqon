import { create } from 'zustand';
import { User, AuthState, UserRole, LoginRequest, RegisterRequest } from '@/types/auth';
import { authService } from '@/services/apiClient';
import { initWebSocket, disconnectWebSocket } from '@/services/websocket';

export const useAuthStore = create<AuthState & {
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  checkAuth: () => Promise<void>;
}>((set) => {
  // Check for stored token and initialize
  const token = localStorage.getItem('auth_token');
  const user = localStorage.getItem('auth_user');

  return {
    user: user ? JSON.parse(user) : null,
    token: token || null,
    isAuthenticated: !!token,
    isLoading: false,
    error: null,

    login: async (credentials: LoginRequest) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.login(credentials) as any;
        const { token, user } = response;
        localStorage.setItem('auth_token', token);
        localStorage.setItem('auth_user', JSON.stringify(user));
        set({ user, token, isAuthenticated: true });
      } catch (err: any) {
        console.error('Login failed:', err.response?.data || err.message);
        set({ error: err.response?.data?.detail || 'Login failed. Please try again.' });
      } finally {
        set({ isLoading: false });
      }
    },

    register: async (data: RegisterRequest) => {
      set({ isLoading: true, error: null });
      try {
        const response = await authService.register(data) as any;
        const { token, user } = response;
        // Auto-login after registration
        localStorage.setItem('auth_token', token);
        localStorage.setItem('auth_user', JSON.stringify(user));
        set({ user, token, isAuthenticated: true });
      } catch (err: any) {
        console.error('Registration failed:', err.response?.data || err.message);
        set({ error: err.response?.data?.detail || 'Registration failed. Please try again.' });
      } finally {
        set({ isLoading: false });
      }
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        await authService.logout();
        disconnectWebSocket();
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      } catch (error) {
        // Still clear local state even if logout fails
        disconnectWebSocket();
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },

    setUser: (user: User | null) => {
      if (user) {
        localStorage.setItem('auth_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('auth_user');
      }
      set({ user });
    },

    setToken: (token: string | null) => {
      if (token) {
        localStorage.setItem('auth_token', token);
        initWebSocket(token);
      } else {
        localStorage.removeItem('auth_token');
        disconnectWebSocket();
      }
      set({ token, isAuthenticated: !!token });
    },

    checkAuth: async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        set({ isAuthenticated: false, user: null });
        return;
      }

      try {
        const user = await authService.getCurrentUser();
        set({ user, isAuthenticated: true, token });
        initWebSocket(token);
      } catch (error) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        set({ isAuthenticated: false, user: null, token: null });
      }
    },
  };
});

// Helper to check if user has a specific role
export const useIsRole = (role: UserRole): boolean => {
  const user = useAuthStore((state) => state.user);
  return user?.role === role;
};

// Helper to check if user is authenticated
export const useIsAuthenticated = (): boolean => {
  return useAuthStore((state) => state.isAuthenticated);
};
