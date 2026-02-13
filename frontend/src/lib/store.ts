import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
    user: {
        name: string;
        balance: number;
    } | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (name: string, balance: number, token: string) => void;
    logout: () => void;
    updateBalance: (newBalance: number) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            login: (name, balance, token) =>
                set({
                    user: { name, balance },
                    token,
                    isAuthenticated: true,
                }),
            logout: () => set({ user: null, token: null, isAuthenticated: false }),
            updateBalance: (newBalance) =>
                set((state) => ({
                    user: state.user ? { ...state.user, balance: newBalance } : null,
                })),
        }),
        {
            name: "auth-storage",
        }
    )
);
