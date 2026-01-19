import supabase from '../lib/config/supabaseClient';
import { authApi } from './auth.api';

export interface Category {
    id: string;
    name: string;
    type: 'income' | 'expense';
    isDefault?: boolean;
}

export const categoriesApi = {
    async getCategories(): Promise<Category[]> {
        const user = await authApi.getCurrentUser();
        let query = supabase
            .from('categories')
            .select('*');


        if (user) {
            query = query.or(`user_id.eq.${user.id},is_default.eq.true`);
        }

        const { data, error } = await query.order('name', { ascending: true });
        if (error) throw error;

        return (data || []).map(item => ({
            id: item.id,
            name: item.name,
            type: item.type,
            isDefault: item.is_default
        }));
    },

    async addCategory(category: Omit<Category, 'id'>): Promise<Category> {
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
            .from('categories')
            .insert([{
                name: category.name,
                type: category.type,
                is_default: false,
                user_id: user?.id
            }])
            .select()
            .single();

        if (error) throw error;

        return {
            id: data.id,
            name: data.name,
            type: data.type,
            isDefault: data.is_default
        };
    },

    async deleteCategory(id: string): Promise<void> {
        console.log("Edeleteing categories")
        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('id', id)
            .eq('is_default', false); // Prevent deleting defaults

        if (error) throw error;
    }
};
