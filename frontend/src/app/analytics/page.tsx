"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { getTransactionStats, DailyStats } from "@/lib/api";
import { Sidebar } from "@/components/Sidebar";
import { BottomNav } from "@/components/BottomNav";
import { FinancialChart } from "@/components/FinancialChart";
import { ArrowDownLeft, ArrowUpRight, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function Analytics() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();
    const [stats, setStats] = useState<DailyStats[]>([]);
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalExpense, setTotalExpense] = useState(0);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/");
        }

        const fetchStats = async () => {
            try {
                const response = await getTransactionStats();
                setStats(response.stats);
                
                // Calculate totals
                const income = response.stats.reduce((acc, curr) => acc + curr.income, 0);
                const expense = response.stats.reduce((acc, curr) => acc + curr.expense, 0);
                setTotalIncome(income);
                setTotalExpense(expense);
            } catch (error) {
                console.error("Failed to fetch analytics", error);
            }
        };

        fetchStats();
    }, [isAuthenticated, router]);

    if (!isAuthenticated || !user) return null;

    return (
        <div className="min-h-screen bg-zinc-950 pb-24 lg:pb-0">
            <Sidebar />

            <main className="lg:pl-72 min-h-screen transition-all duration-300">
                <div className="p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8">
                    
                    {/* Header */}
                    <header className="mb-8">
                        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                            <TrendingUp className="w-6 h-6 text-blue-500" />
                            Financial Analytics
                        </h1>
                        <p className="text-zinc-400 text-sm mt-1">Detailed breakdown of your financial activity</p>
                    </header>

                    {/* Summary Cards */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-emerald-500/10 rounded-full text-emerald-500">
                                    <ArrowDownLeft className="w-5 h-5" />
                                </div>
                                <span className="text-zinc-400 text-sm font-medium">Total Income (7 Days)</span>
                            </div>
                            <p className="text-3xl font-bold text-white">{formatCurrency(totalIncome)}</p>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-rose-500/10 rounded-full text-rose-500">
                                    <ArrowUpRight className="w-5 h-5" />
                                </div>
                                <span className="text-zinc-400 text-sm font-medium">Total Expenses (7 Days)</span>
                            </div>
                            <p className="text-3xl font-bold text-white">{formatCurrency(totalExpense)}</p>
                        </div>
                    </div>

                    {/* Main Chart */}
                    <div className="h-[500px]">
                        <FinancialChart />
                    </div>

                </div>
            </main>

            <BottomNav />
        </div>
    );
}
