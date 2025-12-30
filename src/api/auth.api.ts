export interface User {
    id: string;
    name: string;
    email: string;
    password?: string;
}

const USERS_KEY = 'vibed_users';
const SESSION_KEY = 'vibed_session';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authApi = {
    async signup(user: Omit<User, 'id'>): Promise<User> {
        await delay(500);
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');

        if (users.find((u: User) => u.email === user.email)) {
            throw new Error('User already exists');
        }

        const newUser = { ...user, id: crypto.randomUUID() };
        users.push(newUser);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));

        // Auto login
        localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
        return newUser;
    },

    async login(email: string, password: string): Promise<User> {
        await delay(500);
        const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
        const user = users.find((u: User) => u.email === email && u.password === password);

        if (!user) {
            throw new Error('Invalid email or password');
        }

        const { password: _, ...userWithoutPassword } = user;
        localStorage.setItem(SESSION_KEY, JSON.stringify(userWithoutPassword));
        return userWithoutPassword;
    },

    async logout(): Promise<void> {
        await delay(200);
        localStorage.removeItem(SESSION_KEY);
    },

    getCurrentUser(): User | null {
        const session = localStorage.getItem(SESSION_KEY);
        return session ? JSON.parse(session) : null;
    }
};
