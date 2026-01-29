import { authApi } from './auth.api';

export interface Group {
    id: string;
    name: string;
    description?: string;
    joinCode: string;
    createdBy: string;
    members: GroupMember[];
}

export interface GroupMember {
    userId: string;
    userName: string;
    role: 'admin' | 'member';
}

export interface GroupTransaction {
    id: string;
    groupId: string;
    type: 'income' | 'expense';
    amount: number;
    categoryId: string;
    date: string;
    note?: string;
    description?: string;
    createdBy: string;
}

export interface GroupCategory {
    id: string;
    groupId: string;
    name: string;
    type: 'income' | 'expense';
    isDefault?: boolean;
}

const STORAGE_KEYS = {
    GROUPS: 'vibed_groups',
    TRANSACTIONS: 'vibed_group_transactions',
    CATEGORIES: 'vibed_group_categories',
};

// Helper for initial default categories
const DEFAULT_CATEGORIES = [
    { name: 'Rent', type: 'expense' },
    { name: 'Groceries', type: 'expense' },
    { name: 'Utilities', type: 'expense' },
    { name: 'Salary', type: 'income' },
];

export const groupsApi = {
    async getGroups(): Promise<Group[]> {
        const user = await authApi.getCurrentUser();
        if (!user) return [];

        const groups = JSON.parse(localStorage.getItem(STORAGE_KEYS.GROUPS) || '[]');
        return groups.filter((g: Group) => g.members.some(m => m.userId === user.id));
    },

    async createGroup(name: string, description?: string): Promise<Group> {
        const user = await authApi.getCurrentUser();
        if (!user) throw new Error('Not authenticated');

        const groups = JSON.parse(localStorage.getItem(STORAGE_KEYS.GROUPS) || '[]');
        const newGroup: Group = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            description,
            joinCode: Math.random().toString(36).substr(2, 6).toUpperCase(),
            createdBy: user.id,
            members: [{ userId: user.id, userName: user.name, role: 'admin' }],
        };

        localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify([...groups, newGroup]));

        // Add default categories for the new group
        const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        const groupCategories = DEFAULT_CATEGORIES.map(cat => ({
            ...cat,
            id: Math.random().toString(36).substr(2, 9),
            groupId: newGroup.id,
            isDefault: true,
        }));
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify([...categories, ...groupCategories]));

        return newGroup;
    },

    async joinGroup(joinCode: string): Promise<Group> {
        const user = await authApi.getCurrentUser();
        if (!user) throw new Error('Not authenticated');

        const groups = JSON.parse(localStorage.getItem(STORAGE_KEYS.GROUPS) || '[]');
        const groupIndex = groups.findIndex((g: Group) => g.joinCode === joinCode);

        if (groupIndex === -1) throw new Error('Invalid join code');
        if (groups[groupIndex].members.some((m: GroupMember) => m.userId === user.id)) {
            throw new Error('Already a member of this group');
        }

        groups[groupIndex].members.push({
            userId: user.id,
            userName: user.name,
            role: 'member',
        });

        localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
        return groups[groupIndex];
    },

    async getGroupResources(groupId: string) {
        const transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '[]');
        const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');

        return {
            transactions: transactions.filter((t: GroupTransaction) => t.groupId === groupId),
            categories: categories.filter((c: GroupCategory) => c.groupId === groupId),
        };
    },

    async addTransaction(transaction: Omit<GroupTransaction, 'id' | 'createdBy'>): Promise<GroupTransaction> {
        const user = await authApi.getCurrentUser();
        if (!user) throw new Error('Not authenticated');

        const transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '[]');
        const newTransaction: GroupTransaction = {
            ...transaction,
            id: Math.random().toString(36).substr(2, 9),
            createdBy: user.id,
        };

        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([...transactions, newTransaction]));
        return newTransaction;
    },

    async deleteTransaction(id: string): Promise<void> {
        const transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '[]');
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions.filter((t: any) => t.id !== id)));
    },

    async updateTransaction(id: string, updates: Partial<GroupTransaction>): Promise<GroupTransaction> {
        const transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '[]');
        const index = transactions.findIndex((t: any) => t.id === id);
        if (index === -1) throw new Error('Transaction not found');

        const updatedTransaction = { ...transactions[index], ...updates };
        transactions[index] = updatedTransaction;
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
        return updatedTransaction;
    },

    async addCategory(category: Omit<GroupCategory, 'id'>): Promise<GroupCategory> {
        const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        const newCategory: GroupCategory = {
            ...category,
            id: Math.random().toString(36).substr(2, 9),
        };

        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify([...categories, newCategory]));
        return newCategory;
    },

    async deleteCategory(id: string): Promise<void> {
        const categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories.filter((c: any) => c.id !== id)));
    }
};
