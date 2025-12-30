export interface Category {
    id: string;
    name: string;
    type: 'income' | 'expense';
    isDefault?: boolean;
}

const CATEGORIES_KEY = 'vibed_categories';

const DEFAULT_CATEGORIES: Category[] = [
    { id: '1', name: 'Salary', type: 'income', isDefault: true },
    { id: '2', name: 'Freelance', type: 'income', isDefault: true },
    { id: '3', name: 'Food', type: 'expense', isDefault: true },
    { id: '4', name: 'Transport', type: 'expense', isDefault: true },
    { id: '5', name: 'Utilities', type: 'expense', isDefault: true },
    { id: '6', name: 'Entertainment', type: 'expense', isDefault: true },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const categoriesApi = {
    async getCategories(): Promise<Category[]> {
        await delay(300);
        const stored = localStorage.getItem(CATEGORIES_KEY);
        if (!stored) {
            localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
            return DEFAULT_CATEGORIES;
        }
        return JSON.parse(stored);
    },

    async addCategory(category: Omit<Category, 'id'>): Promise<Category> {
        await delay(300);
        const categories = await this.getCategories();
        const newCategory = { ...category, id: crypto.randomUUID(), isDefault: false };
        categories.push(newCategory);
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
        return newCategory;
    },

    async deleteCategory(id: string): Promise<void> {
        await delay(300);
        const categories = await this.getCategories();
        const filtered = categories.filter(c => c.id !== id || c.isDefault); // Prevent deleting defaults
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(filtered));
    }
};
