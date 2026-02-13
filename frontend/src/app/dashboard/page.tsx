"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { Sidebar } from "@/components/Sidebar";
import { BottomNav } from "@/components/BottomNav";
import { BalanceCard } from "@/components/BalanceCard";
import { TransferForm } from "@/components/TransferForm";
import { RecentActivity } from "@/components/RecentActivity";
import { Bell, Search, ChevronDown } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { getMe } from "@/lib/api";

export default function Dashboard() {
    const router = useRouter();
    const { user, isAuthenticated, updateBalance } = useAuthStore();

    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/");
        }
    }, [isAuthenticated, router]);

    // Poll for balance updates
    useEffect(() => {
        if (!isAuthenticated) return;

        const fetchBalance = async () => {
            try {
                const userData = await getMe();
                updateBalance(userData.bank_balance);
            } catch (error) {
                console.error("Failed to update balance", error);
            }
        };

        // Initial fetch
        fetchBalance();

        // Poll every 5 seconds
        const interval = setInterval(fetchBalance, 5000);
        return () => clearInterval(interval);
    }, [isAuthenticated, updateBalance]);

    if (!isAuthenticated || !user) return null;

    return (
        <div className="min-h-screen bg-zinc-950 pb-24 lg:pb-0">
            <Sidebar />

            <main className="lg:pl-72 min-h-screen transition-all duration-300">
                <div className="p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8">

                    {/* Header */}
                    <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-zinc-900 p-4 rounded-lg border border-zinc-800">
                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-tight">
                                Overview
                            </h1>
                            <p className="text-zinc-400 text-sm">Welcome back, {user.name}</p>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative hidden md:block group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-blue-500 transition-colors" />
                                <Input
                                    placeholder="Search transactions..."
                                    className="pl-10 w-64 bg-zinc-950 border-zinc-800 focus:border-blue-500 text-white rounded-md transition-colors placeholder:text-zinc-600"
                                />
                            </div>

                            <button className="p-2.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors relative">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-zinc-900" />
                            </button>

                            <div className="flex items-center gap-3 pl-4 border-l border-zinc-800">
                                <div className="text-right hidden md:block">
                                    <p className="text-sm font-medium text-white">{user.name}</p>
                                    <p className="text-xs text-zinc-500">Corporate Account</p>
                                </div>
                                <Avatar className="h-10 w-10 border border-zinc-800 cursor-pointer">
                                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} />
                                    <AvatarFallback className="bg-zinc-800 text-zinc-300">{user.name[0]}</AvatarFallback>
                                </Avatar>
                            </div>
                        </div>
                    </header>

                    {/* Balance Section */}
                    <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <BalanceCard balance={user.balance} />
                    </section>

                    {/* Main Grid */}
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Transfer Section - Takes up 2 columns */}
                        <div className="lg:col-span-2 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                            <TransferForm />
                        </div>

                        {/* Recent Activity - Takes up 1 column */}
                        <div className="lg:col-span-1 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                            <RecentActivity />
                        </div>
                    </div>
                </div>
            </main>

            <BottomNav />
        </div>
    );
}
