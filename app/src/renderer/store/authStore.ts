import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isOnboarded: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, username: string) => Promise<void>;
  logout: () => void;
  markOnboarded: () => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isOnboarded: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        // TODO: Implement actual API call
        setTimeout(() => {
          set({
            user: {
              id: 'user-123',
              email: email,
              username: email.split('@')[0]
            },
            token: 'dummy-token',
            isLoading: false
          });
        }, 1000);
      },

      register: async (email: string, password: string, username: string) => {
        set({ isLoading: true });
        // TODO: Implement actual API call
        setTimeout(() => {
          set({
            user: {
              id: 'user-123',
              email: email,
              username: username
            },
            token: 'dummy-token',
            isLoading: false
          });
        }, 1000);
      },

      logout: () => {
        set({ user: null, token: null, isOnboarded: false });
      },

      markOnboarded: () => {
        set({ isOnboarded: true });
      },

      setUser: (user: User | null) => {
        set({ user });
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isOnboarded: state.isOnboarded
      })
    }
  )
);
