import supabase from '../lib/config/supabaseClient';

export interface User {
    id: string;
    name: string;
    email: string;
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

        const userData: User = {
            id: data.user.id,
            name: data.user.user_metadata.full_name,
            email: data.user.email!,
        };

        sessionStorage.setItem('current_user', JSON.stringify(userData));
        return userData;
    },

    async login(email: string, password: string): Promise<User> {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;
        if (!data.user) throw new Error('Login failed');

        const userData: User = {
            id: data.user.id,
            name: data.user.user_metadata.full_name,
            email: data.user.email!,
        };

        sessionStorage.setItem('current_user', JSON.stringify(userData));
        return userData;
    },

    async logout(): Promise<void> {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        await supabase.auth.signOut()
        sessionStorage.removeItem('current_user');
    },

    async getCurrentUser(): Promise<User | null> {
        const cachedUser = sessionStorage.getItem('current_user');
        if (cachedUser) {
            return JSON.parse(cachedUser);
        }

        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) return null;

        const userData: User = {
            id: user.id,
            name: user.user_metadata.full_name,
            email: user.email!,
        };

        sessionStorage.setItem('current_user', JSON.stringify(userData));
        return userData;
    },
    async checkIfSessionIsActive(): Promise<boolean> {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) return false;
        return true;
    }

};
