import supabase from '../lib/config/supabaseClient';
import { authApi } from "./auth.api"

export interface Transaction {
    id: string;
    type: 'income' | 'expense';
    amount: number;
    categoryId: string;
    date: string; // ISO String
    note?: string;
    description?: string; // Only for expenses
}

export const transactionsApi = {
    async getTransactions(): Promise<Transaction[]> {
        const user = await authApi.getCurrentUser();

        let query = supabase
            .from('transaction')
            .select('*');

        if (user) {
            query = query.eq('user_id', user.id);
        }

        const { data, error } = await query.order('date', { ascending: false });

        if (error) throw error;

        return (data || []).map(item => ({
            id: item.id,
            type: item.type,
            amount: item.amount,
            categoryId: item.category_id,
            date: item.date,
            note: item.note,
            description: item.description
        }));
    },

    async addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
        const { data: { user } } = await supabase.auth.getUser();

        const { data, error } = await supabase
            .from('transaction')
            .insert([{
                type: transaction.type,
                amount: transaction.amount,
                category_id: transaction.categoryId,
                date: transaction.date,
                note: transaction.note,
                description: transaction.description,
                user_id: user?.id
            }])
            .select()
            .single();

        if (error) throw error;

        return {
            id: data.id,
            type: data.type,
            amount: data.amount,
            categoryId: data.category_id,
            date: data.date,
            note: data.note,
            description: data.description
        };
    },

    async deleteTransaction(id: string): Promise<void> {
        console.log("deleting transaction")
        const { error } = await supabase
            .from('transaction')
            .delete()
            .eq('id', id);

        if (error) throw error;
    },

    async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction> {
        const { data, error } = await supabase
            .from('transaction')
            .update({
                type: updates.type,
                amount: updates.amount,
                category_id: updates.categoryId,
                date: updates.date,
                note: updates.note,
                description: updates.description
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return {
            id: data.id,
            type: data.type,
            amount: data.amount,
            categoryId: data.category_id,
            date: data.date,
            note: data.note,
            description: data.description
        };
    }
};
