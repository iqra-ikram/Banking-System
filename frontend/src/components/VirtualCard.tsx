"use client";

import { Card as CardType, toggleFreezeCard } from "@/lib/api";
import { GlassCard } from "./GlassCard";
import { CreditCard, Snowflake, Wifi } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface VirtualCardProps {
    card: CardType;
    onUpdate: () => void;
}

export const VirtualCard = ({ card, onUpdate }: VirtualCardProps) => {
    const [loading, setLoading] = useState(false);

    const handleFreeze = async () => {
        setLoading(true);
        try {
            await toggleFreezeCard(card.id);
            toast.success(card.is_frozen ? "Card unfrozen" : "Card frozen");
            onUpdate();
        } catch (error) {
            toast.error("Failed to update card status");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative group perspective-1000">
            <GlassCard
                className={cn(
                    "w-full h-56 rounded-xl p-6 relative overflow-hidden transition-all duration-300",
                    card.is_frozen ? "grayscale opacity-80" : "",
                    card.card_type === "Visa" 
                        ? "bg-gradient-to-br from-blue-600/40 to-purple-600/40" 
                        : "bg-gradient-to-br from-orange-500/40 to-red-600/40"
                )}
                hoverEffect={false}
            >
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                
                {/* Content */}
                <div className="relative z-10 flex flex-col justify-between h-full text-white">
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                            <CreditCard className="w-6 h-6" />
                            <span className="font-bold tracking-wider">{card.card_type}</span>
                        </div>
                        <Wifi className="w-6 h-6 rotate-90 opacity-70" />
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            {/* Chip */}
                            <div className="w-10 h-8 bg-yellow-400/80 rounded-md border border-yellow-300/50 flex items-center justify-center">
                                <div className="w-full h-[1px] bg-yellow-600/50"></div>
                            </div>
                            {card.is_frozen && (
                                <div className="flex items-center gap-1 text-xs font-bold text-blue-200 bg-blue-500/30 px-2 py-1 rounded-full">
                                    <Snowflake className="w-3 h-3" /> FROZEN
                                </div>
                            )}
                        </div>

                        <p className="font-mono text-xl tracking-widest drop-shadow-md">
                            {card.card_number.match(/.{1,4}/g)?.join(" ")}
                        </p>

                        <div className="flex justify-between items-end">
                            <div>
                                <p className="text-xs text-zinc-300 uppercase tracking-wider mb-1">Card Holder</p>
                                <p className="font-medium tracking-wide uppercase">{card.card_holder}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-zinc-300 uppercase tracking-wider mb-1">Expires</p>
                                <p className="font-medium tracking-wide">{card.expiry_date}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </GlassCard>

            {/* Actions (visible on hover or always for mobile) */}
            <div className="mt-4 flex justify-center">
                <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleFreeze}
                    disabled={loading}
                    className="bg-zinc-900 border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800"
                >
                    {card.is_frozen ? (
                        <>Unfreeze Card</>
                    ) : (
                        <>
                            <Snowflake className="w-4 h-4 mr-2" />
                            Freeze Card
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
};
