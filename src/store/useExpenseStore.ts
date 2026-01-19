import { create } from 'zustand';
import { transactionsApi } from '../api/transactions.api';
import type { Transaction } from '../api/transactions.api';
import { categoriesApi } from '../api/categories.api';
import type { Category } from '../api/categories.api';

interface ExpenseState {
    transactions: Transaction[];
    categories: Category[];
    isLoading: boolean;
    error: string | null;

    // Actions
    getCategories: () => Promise<void>;
    getTransactions: () => Promise<void>;
    addTransaction: (data: Omit<Transaction, 'id'>) => Promise<void>;
    updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
    deleteTransaction: (id: string) => Promise<void>;
    addCategory: (data: Omit<Category, 'id'>) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;

    // Computed (Getters) - implemented as functions to call on filtered data
    getStats: (transactions?: Transaction[]) => { income: number; expense: number; balance: number };
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
    transactions: [],
    categories: [],
    isLoading: false,
    error: null,
    getCategories: async () => {
        set({ isLoading: true });
        try {
            const categories = await categoriesApi.getCategories();
            set({ categories, isLoading: false });
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
        }
    },
    getTransactions: async () => {
        set({ isLoading: true });
        try {
            const transactions = await transactionsApi.getTransactions();
            set({ transactions, isLoading: false });
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
        }
    },

    addTransaction: async (data) => {
        // Optimistic update could be done here, but sticking to simple async for now
        await transactionsApi.addTransaction(data);
        const transactions = await transactionsApi.getTransactions();
        set({ transactions });
    },

    updateTransaction: async (id, updates) => {
        await transactionsApi.updateTransaction(id, updates);
        const transactions = await transactionsApi.getTransactions();
        set({ transactions });
    },

    deleteTransaction: async (id) => {
        await transactionsApi.deleteTransaction(id);
        // Refresh to stay in sync
        const transactions = await transactionsApi.getTransactions();
        set({ transactions });
    },

    addCategory: async (data) => {
        const newCategory = await categoriesApi.addCategory(data);
        set((state) => ({ categories: [...state.categories, newCategory] }));
    },

    deleteCategory: async (id) => {
        await categoriesApi.deleteCategory(id);
        set((state) => ({
            categories: state.categories.filter(c => c.id !== id)
        }));
    },

    getStats: (transactions = get().transactions) => {
        return transactions.reduce(
            (acc, curr) => {
                if (curr.type === 'income') {
                    acc.income += curr.amount;
                    acc.balance += curr.amount;
                } else {
                    acc.expense += curr.amount;
                    acc.balance -= curr.amount;
                }
                return acc;
            },
            { income: 0, expense: 0, balance: 0 }
        );
    }
}));
