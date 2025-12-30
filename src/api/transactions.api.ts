export interface Transaction {
    id: string;
    type: 'income' | 'expense';
    amount: number;
    categoryId: string;
    date: string; // ISO String
    note?: string;
    description?: string; // Only for expenses
}

const TRANSACTIONS_KEY = 'vibed_transactions';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const transactionsApi = {
    async getTransactions(): Promise<Transaction[]> {
        await delay(400);
        return JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || '[]');
    },

    async addTransaction(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
        await delay(300);
        const transactions = await this.getTransactions();
        const newTransaction = { ...transaction, id: crypto.randomUUID() };
        transactions.push(newTransaction);
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
        return newTransaction;
    },

    async deleteTransaction(id: string): Promise<void> {
        await delay(300);
        const transactions = await this.getTransactions();
        const filtered = transactions.filter(t => t.id !== id);
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(filtered));
    },

    async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction> {
        await delay(300);
        const transactions = await this.getTransactions();
        const index = transactions.findIndex(t => t.id === id);

        if (index === -1) throw new Error('Transaction not found');

        const updated = { ...transactions[index], ...updates };
        transactions[index] = updated;
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
        return updated;
    }
};
