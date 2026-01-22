import supabase from '../lib/config/supabaseClient';

export interface User {
    id: string;
    name: string;
    email: string;
    avatar_url?: string;
}

export const authApi = {
    async signup(user: Omit<User, 'id'> & { password: string }): Promise<User> {
        const { data, error } = await supabase.auth.signUp({
            email: user.email,
            password: user.password || '',
            options: {
                data: {
                    full_name: user.name,
                }
            }
        });

        if (error) throw error;
        if (!data.user) throw new Error('Signup failed');

        return {
            id: data.user.id,
            name: data.user.user_metadata.full_name || data.user.user_metadata.name || 'User',
            email: data.user.email!,
            avatar_url: data.user.user_metadata.avatar_url || data.user.user_metadata.picture,
        };
    },

    async login(email: string, password: string): Promise<User> {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;
        if (!data.user) throw new Error('Login failed');

        return {
            id: data.user.id,
            name: data.user.user_metadata.full_name || data.user.user_metadata.name || 'User',
            email: data.user.email!,
            avatar_url: data.user.user_metadata.avatar_url || data.user.user_metadata.picture,
        };
    },

    async logout(): Promise<void> {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    },
    async loginWithGoogle(): Promise<Error | null> {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/dashboard`,
                queryParams: {
                    access_type: 'offline',
                    prompt: 'select_account',
                },
            },
        })

        if (error) {
            console.error('Error logging in with Google:', error.message);
            return error;
        }
        return null;
    },
    async getCurrentUser(): Promise<User | null> {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) return null;

        return {
            id: user.id,
            name: user.user_metadata.full_name || user.user_metadata.name || user.email?.split('@')[0] || 'User',
            email: user.email!,
            avatar_url: user.user_metadata.avatar_url || user.user_metadata.picture,
        };
    },
    async checkIfSessionIsActive(): Promise<boolean> {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error || !session) return false;
        return true;
    }

};
