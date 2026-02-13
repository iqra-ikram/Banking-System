"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { getCards, issueCard, Card } from "@/lib/api";
import { Sidebar } from "@/components/Sidebar";
import { BottomNav } from "@/components/BottomNav";
import { VirtualCard } from "@/components/VirtualCard";
import { Plus, CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { GlassCard } from "@/components/GlassCard";

export default function Wallet() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();
    const [cards, setCards] = useState<Card[]>([]);
    const [loading, setLoading] = useState(true);
    const [issuing, setIssuing] = useState(false);

    const fetchCards = async () => {
        try {
            const response = await getCards();
            setCards(response.cards);
        } catch (error) {
            console.error("Failed to fetch cards", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isAuthenticated) {
            router.push("/");
        }
        fetchCards();
    }, [isAuthenticated, router]);

    const handleIssueCard = async () => {
        if (cards.length >= 3) {
            toast.error("You can only have up to 3 virtual cards.");
            return;
        }
        
        setIssuing(true);
        try {
            await issueCard();
            toast.success("New virtual card issued successfully!");
            fetchCards();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Failed to issue card");
        } finally {
            setIssuing(false);
        }
    };

    if (!isAuthenticated || !user) return null;

    return (
        <div className="min-h-screen bg-zinc-950 pb-24 lg:pb-0">
            <Sidebar />

            <main className="lg:pl-72 min-h-screen transition-all duration-300">
                <div className="p-6 lg:p-10 max-w-[1600px] mx-auto space-y-8">
                    
                    {/* Header */}
                    <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                                <CreditCard className="w-6 h-6 text-blue-500" />
                                My Wallet
                            </h1>
                            <p className="text-zinc-400 text-sm mt-1">Manage your virtual payment cards</p>
                        </div>

                        <Button 
                            onClick={handleIssueCard} 
                            disabled={issuing || cards.length >= 3}
                            className="bg-blue-600 hover:bg-blue-500 text-white"
                        >
                            {issuing ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Plus className="w-4 h-4 mr-2" />
                            )}
                            Issue New Card
                        </Button>
                    </header>

                    {/* Cards Grid */}
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                        </div>
                    ) : cards.length === 0 ? (
                        <GlassCard className="flex flex-col items-center justify-center h-64 bg-zinc-900 border-zinc-800 text-zinc-500">
                            <CreditCard className="w-12 h-12 mb-4 opacity-50" />
                            <p className="mb-4">No cards issued yet</p>
                            <Button variant="outline" onClick={handleIssueCard} className="bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700">
                                Create your first card
                            </Button>
                        </GlassCard>
                    ) : (
                        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
                            {cards.map((card) => (
                                <div key={card.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <VirtualCard card={card} onUpdate={fetchCards} />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Limits Info */}
                    <div className="mt-12 p-6 bg-zinc-900/50 border border-zinc-800 rounded-lg">
                        <h3 className="text-lg font-bold text-white mb-4">Card Usage Limits</h3>
                        <div className="grid md:grid-cols-3 gap-6">
                            <div className="p-4 bg-zinc-900 rounded-md border border-zinc-800/50">
                                <p className="text-sm text-zinc-400 mb-1">Daily Spending Limit</p>
                                <p className="text-xl font-mono text-white">$5,000.00</p>
                            </div>
                            <div className="p-4 bg-zinc-900 rounded-md border border-zinc-800/50">
                                <p className="text-sm text-zinc-400 mb-1">Online Transactions</p>
                                <p className="text-xl font-mono text-emerald-500">Enabled</p>
                            </div>
                            <div className="p-4 bg-zinc-900 rounded-md border border-zinc-800/50">
                                <p className="text-sm text-zinc-400 mb-1">Active Cards</p>
                                <p className="text-xl font-mono text-blue-500">{cards.length} / 3</p>
                            </div>
                        </div>
                    </div>

                </div>
            </main>

            <BottomNav />
        </div>
    );
}
