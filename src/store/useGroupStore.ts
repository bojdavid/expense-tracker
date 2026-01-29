import { create } from 'zustand';
import { groupsApi } from '../api/groups.api';
import type { Group, GroupTransaction, GroupCategory } from '../api/groups.api';

interface GroupState {
    groups: Group[];
    selectedGroup: Group | null;
    transactions: GroupTransaction[];
    categories: GroupCategory[];
    isLoading: boolean;
    error: string | null;

    fetchGroups: () => Promise<void>;
    createGroup: (name: string, description?: string) => Promise<void>;
    joinGroup: (joinCode: string) => Promise<void>;
    selectGroup: (group: Group | null) => Promise<void>;
    addTransaction: (transaction: Omit<GroupTransaction, 'id' | 'createdBy' | 'groupId'>) => Promise<void>;
    deleteTransaction: (id: string) => Promise<void>;
    updateTransaction: (id: string, updates: Partial<GroupTransaction>) => Promise<void>;
    addCategory: (category: Omit<GroupCategory, 'id' | 'groupId'>) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;
}

export const useGroupStore = create<GroupState>((set, get) => ({
    groups: [],
    selectedGroup: null,
    transactions: [],
    categories: [],
    isLoading: false,
    error: null,

    fetchGroups: async () => {
        set({ isLoading: true, error: null });
        try {
            const groups = await groupsApi.getGroups();
            set({ groups, isLoading: false });
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
        }
    },

    createGroup: async (name, description) => {
        set({ isLoading: true, error: null });
        try {
            const newGroup = await groupsApi.createGroup(name, description);
            set(state => ({ groups: [...state.groups, newGroup], isLoading: false }));
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
            throw err;
        }
    },

    joinGroup: async (joinCode) => {
        set({ isLoading: true, error: null });
        try {
            const group = await groupsApi.joinGroup(joinCode);
            set(state => ({ groups: [...state.groups, group], isLoading: false }));
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
            throw err;
        }
    },

    selectGroup: async (group) => {
        if (!group) {
            set({ selectedGroup: null, transactions: [], categories: [] });
            return;
        }

        set({ selectedGroup: group, isLoading: true });
        try {
            const { transactions, categories } = await groupsApi.getGroupResources(group.id);
            set({ transactions, categories, isLoading: false });
        } catch (err) {
            set({ error: (err as Error).message, isLoading: false });
        }
    },

    addTransaction: async (transaction) => {
        const { selectedGroup } = get();
        if (!selectedGroup) return;

        try {
            const newTransaction = await groupsApi.addTransaction({
                ...transaction,
                groupId: selectedGroup.id
            });
            set(state => ({ transactions: [newTransaction, ...state.transactions] }));
        } catch (err) {
            set({ error: (err as Error).message });
            throw err;
        }
    },

    deleteTransaction: async (id) => {
        try {
            await groupsApi.deleteTransaction(id);
            set(state => ({ transactions: state.transactions.filter(t => t.id !== id) }));
        } catch (err) {
            set({ error: (err as Error).message });
        }
    },

    updateTransaction: async (id, updates) => {
        try {
            const updated = await groupsApi.updateTransaction(id, updates);
            set(state => ({
                transactions: state.transactions.map(t => t.id === id ? updated : t)
            }));
        } catch (err) {
            set({ error: (err as Error).message });
        }
    },

    addCategory: async (category) => {
        const { selectedGroup } = get();
        if (!selectedGroup) return;

        try {
            const newCategory = await groupsApi.addCategory({
                ...category,
                groupId: selectedGroup.id
            });
            set(state => ({ categories: [...state.categories, newCategory] }));
        } catch (err) {
            set({ error: (err as Error).message });
            throw err;
        }
    },

    deleteCategory: async (id) => {
        try {
            await groupsApi.deleteCategory(id);
            set(state => ({ categories: state.categories.filter(c => c.id !== id) }));
        } catch (err) {
            set({ error: (err as Error).message });
        }
    },
}));
