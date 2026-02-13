import { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { getTransactions, Transaction } from "@/lib/api";
import { ArrowDownLeft, ArrowUpRight, Clock, Activity, FileText } from "lucide-react";
import { GlassCard } from "./GlassCard";
import { formatCurrency } from "@/lib/utils";

export const RecentActivity = () => {
    const { user } = useAuthStore();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            if (!user?.name) return;
            try {
                const data = await getTransactions(user.name);
                setTransactions(data.transactions);
            } catch (error) {
                console.error("Failed to fetch transactions", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();

        // Poll for updates every 5 seconds to keep history fresh
        const interval = setInterval(fetchTransactions, 5000);
        return () => clearInterval(interval);
    }, [user?.name]);

    return (
        <GlassCard className="h-full min-h-[400px] p-6 bg-zinc-900 border-zinc-800">
            <div className="mb-6 flex items-center justify-between border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-zinc-800 text-zinc-400">
                        <FileText className="w-5 h-5" />
                    </div>
                    <h2 className="text-lg font-bold text-white">Recent Transactions</h2>
                </div>
                <div className="text-xs text-zinc-500 flex items-center gap-1 bg-zinc-950 px-2 py-1 rounded-md border border-zinc-800">
                    <Clock className="w-3 h-3" /> Real-time
                </div>
            </div>

            <div className="space-y-0 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {loading ? (
                    <div className="text-center py-10 text-zinc-500">Loading history...</div>
                ) : transactions.length === 0 ? (
                    <div className="text-center py-10 text-zinc-500">No transactions found</div>
                ) : (
                    transactions.map((transaction, index) => (
                        <div
                            key={transaction.id}
                            className="flex items-center justify-between p-4 border-b border-zinc-800 last:border-0 hover:bg-zinc-800/50 transition-colors group animate-in fade-in slide-in-from-bottom-2"
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <div className="flex items-center gap-4">
                                <div
                                    className={`p-2.5 rounded-full ${transaction.type === 'incoming'
                                        ? 'bg-emerald-500/10 text-emerald-500'
                                        : 'bg-zinc-800 text-zinc-400'
                                        }`}
                                >
                                    {transaction.type === 'incoming' ? (
                                        <ArrowDownLeft className="w-4 h-4" />
                                    ) : (
                                        <ArrowUpRight className="w-4 h-4" />
                                    )}
                                </div>
                                <div>
                                    <p className="text-white font-medium text-sm">
                                        {transaction.type === 'incoming' ? 'Payment from' : 'Transfer to'} <span className="text-zinc-300 font-semibold">{transaction.other_party}</span>
                                    </p>
                                    <p className="text-zinc-500 text-xs mt-0.5">{transaction.timestamp}</p>
                                </div>
                            </div>
                            <p className={`font-bold text-sm ${transaction.type === 'incoming' ? "text-emerald-500" : "text-white"}`}>
                                {transaction.type === 'incoming' ? "+" : "-"}
                                {formatCurrency(transaction.amount)}
                            </p>
                        </div>
                    ))
                )}
            </div>
        </GlassCard>
    );
};
