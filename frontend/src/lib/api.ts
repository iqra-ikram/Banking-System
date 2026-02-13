import axios from "axios";
import { useAuthStore } from "./store";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Add request interceptor to include token
api.interceptors.request.use((config) => {
    const state = useAuthStore.getState();
    if (state.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
    }
    return config;
});

export interface AuthResponse {
    name: string;
    bank_balance: number;
    message: string;
    access_token: string;
    token_type: string;
}

export interface TransferResponse {
    message: string;
    sender_name: string;
    sender_new_balance: number;
    recipient_name: string;
    recipient_new_balance: number;
    amount_transferred: number;
}

export interface User {
    name: string;
    balance: number;
}

export interface Transaction {
    id: string;
    type: "incoming" | "outgoing";
    amount: number;
    other_party: string;
    timestamp: string;
}

export interface TransactionHistoryResponse {
    transactions: Transaction[];
}

export interface DailyStats {
    date: string;
    income: number;
    expense: number;
}

export interface TransactionStatsResponse {
    stats: DailyStats[];
}

export interface Card {
    id: number;
    card_number: string;
    card_holder: string;
    expiry_date: string;
    cvv: string;
    card_type: string;
    is_frozen: boolean;
}

export interface CardListResponse {
    cards: Card[];
}

export const authenticateUser = async (name: string, pin_number: string) => {
    const response = await api.post<AuthResponse>("/authenticate", {
        name,
        pin_number,
    });
    return response.data;
};

export const registerUser = async (name: string, pin_number: string, initial_deposit: number = 0) => {
    const response = await api.post<AuthResponse>("/register", {
        name,
        pin_number,
        initial_deposit,
    });
    return response.data;
};

export const getMe = async () => {
    const response = await api.get<AuthResponse>("/me");
    return response.data;
};

export const transferMoney = async (
    sender_name: string,
    sender_pin: string,
    recipient_name: string,
    amount: number
) => {
    const response = await api.post<TransferResponse>("/bank-transfer", {
        sender_name,
        sender_pin,
        recipient_name,
        amount,
    });
    return response.data;
};

export const getUsers = async () => {
    const response = await api.get<{ users: User[] }>("/users");
    return response.data;
};

export const getTransactions = async (username: string) => {
    const response = await api.get<TransactionHistoryResponse>(`/transactions/${username}`);
    return response.data;
};

export const getTransactionStats = async () => {
    const response = await api.get<TransactionStatsResponse>("/transactions/stats");
    return response.data;
};

export const getCards = async () => {
    const response = await api.get<CardListResponse>("/cards");
    return response.data;
};

export const issueCard = async () => {
    const response = await api.post<Card>("/cards");
    return response.data;
};

export const toggleFreezeCard = async (cardId: number) => {
    const response = await api.post<Card>(`/cards/${cardId}/freeze`);
    return response.data;
};
