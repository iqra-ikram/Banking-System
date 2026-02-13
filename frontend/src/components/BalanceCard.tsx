import { TrendingUp, Wallet, ArrowUpRight } from "lucide-react";
import { GlassCard } from "./GlassCard";
import { formatCurrency } from "@/lib/utils";

interface BalanceCardProps {
    balance: number;
}

export const BalanceCard = ({ balance }: BalanceCardProps) => {
    return (
        <GlassCard className="relative overflow-hidden p-8 border-zinc-800 bg-zinc-900 text-white shadow-none">
            {/* No Gradients - Solid Background */}

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-md bg-zinc-800 border border-zinc-700">
                            <Wallet className="w-5 h-5 text-blue-500" />
                        </div>
                        <p className="text-lg text-zinc-300 font-medium">Total Balance</p>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-xs font-medium text-zinc-300">
                        USD Account
                    </div>
                </div>

                <h1 className="text-5xl md:text-6xl font-bold text-white tracking-tight mb-6">
                    {formatCurrency(balance)}
                </h1>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-md border border-emerald-500/20">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-sm font-medium">+2.5% growth</span>
                    </div>
                    <div className="h-8 w-px bg-zinc-800" />
                    <div className="flex flex-col">
                        <span className="text-xs text-zinc-500">Available for transfer</span>
                        <span className="text-sm font-medium text-white">{formatCurrency(balance)}</span>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
};
