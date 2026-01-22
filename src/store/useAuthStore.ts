import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import type { User } from '../api/auth.api';
import supabase from '../lib/config/supabaseClient';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isInitialized: boolean;
    error: string | null;

    initialize: () => () => void;
    signup: (data: Omit<User, 'id'> & { password: string }) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    isInitialized: false,
    error: null,

    initialize: () => {
        // Initial session check
        authApi.getCurrentUser().then(user => {
            set({
                user,
                isAuthenticated: !!user,
                isInitialized: true
            });
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth event:', event);
            if (session?.user) {
                const user: User = {
                    id: session.user.id,
                    name: session.user.user_metadata.full_name || session.user.user_metadata.name || session.user.email?.split('@')[0] || 'User',
                    email: session.user.email!,
                    avatar_url: session.user.user_metadata.avatar_url || session.user.user_metadata.picture,
                };
                set({ user, isAuthenticated: true, isInitialized: true });
            } else {
                set({ user: null, isAuthenticated: false, isInitialized: true });
            }
        });

        return () => subscription.unsubscribe();
    },

    signup: async (data) => {
        set({ isLoading: true, error: null });
        try {
            await authApi.signup(data);
            // State will be updated by onAuthStateChange
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
            throw err;
        }
    },

    login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
            await authApi.login(email, password);
            // State will be updated by onAuthStateChange
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
            throw err;
        }
    },

    loginWithGoogle: async () => {
        set({ isLoading: true, error: null });
        try {
            const error = await authApi.loginWithGoogle();
            if (error) throw error;
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
            throw err;
        }
    },

    logout: async () => {
        set({ isLoading: true });
        try {
            await authApi.logout();
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            set({ user: null, isAuthenticated: false, isLoading: false });
        }
    },
}));
