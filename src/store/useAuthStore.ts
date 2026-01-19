import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import type { User } from '../api/auth.api';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    signup: (data: Omit<User, 'id'> & { password: string }) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    checkSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    signup: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const user = await authApi.signup(data);
            set({ user, isAuthenticated: true, isLoading: false });
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
            throw err;
        }
    },

    login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
            const user = await authApi.login(email, password);
            set({ user, isAuthenticated: true, isLoading: false });
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
            throw err;
        }
    },

    logout: async () => {
        set({ isLoading: true });
        await authApi.logout();
        set({ user: null, isAuthenticated: false, isLoading: false });
    },

    checkSession: async () => {
        set({ isLoading: true });
        try {
            const isActive = await authApi.checkIfSessionIsActive()
            console.log("Checing if this function works !!!!!", isActive)
            if (isActive) {
                set({ isAuthenticated: true, isLoading: false });
            } else {
                set({ isAuthenticated: false, isLoading: false });
            }
        } catch {
            set({ isLoading: false });
        }
    }
}));
