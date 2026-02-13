"use client";

import { useState, useEffect } from "react";
import { getTransactionStats, DailyStats } from "@/lib/api";
import { GlassCard } from "./GlassCard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Loader2, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export const FinancialChart = () => {
    const [data, setData] = useState<DailyStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const fetchStats = async () => {
            try {
                const response = await getTransactionStats();
                setData(response.stats);
            } catch (error) {
                console.error("Failed to fetch transaction stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
        
        // Refresh every minute
        const interval = setInterval(fetchStats, 60000);
        return () => clearInterval(interval);
    }, []);

    if (!mounted) return null;

    if (loading) {
        return (
            <GlassCard className="h-full min-h-[400px] flex items-center justify-center bg-zinc-900 border-zinc-800">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </GlassCard>
        );
    }

    const hasData = data.some(d => d.income > 0 || d.expense > 0);

    if (!hasData) {
        return (
            <GlassCard className="h-full min-h-[400px] flex flex-col items-center justify-center bg-zinc-900 border-zinc-800 text-zinc-500">
                <TrendingUp className="w-12 h-12 mb-4 opacity-50" />
                <p>No financial activity in the last 7 days</p>
            </GlassCard>
        );
    }

    // Custom Tooltip
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-zinc-900 border border-zinc-700 p-3 rounded-md shadow-xl text-sm">
                    <p className="text-zinc-300 font-medium mb-1">{label}</p>
                    <div className="space-y-1">
                        <p className="text-emerald-400">
                            Income: {formatCurrency(payload[0].value)}
                        </p>
                        <p className="text-rose-400">
                            Expense: {formatCurrency(payload[1].value)}
                        </p>
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <GlassCard className="h-full min-h-[400px] p-6 bg-zinc-900 border-zinc-800">
            <div className="mb-6 flex items-center justify-between border-b border-zinc-800 pb-4">
                <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-500" />
                        Financial Overview
                    </h2>
                    <p className="text-zinc-400 text-sm">Last 7 days performance</p>
                </div>
            </div>

            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <XAxis 
                            dataKey="date" 
                            stroke="#52525b" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false}
                            tickFormatter={(value) => {
                                const date = new Date(value);
                                return `${date.getDate()}/${date.getMonth() + 1}`;
                            }}
                        />
                        <YAxis 
                            stroke="#52525b" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false}
                            tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        <Bar 
                            name="Income"
                            dataKey="income" 
                            fill="#10b981" 
                            radius={[4, 4, 0, 0]} 
                            barSize={30}
                        />
                        <Bar 
                            name="Expenses"
                            dataKey="expense" 
                            fill="#f43f5e" 
                            radius={[4, 4, 0, 0]} 
                            barSize={30}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </GlassCard>
    );
};
