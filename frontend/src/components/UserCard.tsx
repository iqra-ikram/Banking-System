import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GlassCard } from "./GlassCard";
import { formatCurrency } from "@/lib/utils";

interface UserCardProps {
    name: string;
    balance: number;
    delay?: number;
}

export const UserCard = ({ name, balance, delay = 0 }: UserCardProps) => {
    return (
        <div
            className="animate-float"
            style={{ animationDelay: `${delay}s` }}
        >
            <GlassCard className="flex items-center gap-4 min-w-[240px] bg-white/5 backdrop-blur-xl border-white/10">
                <Avatar className="h-12 w-12 border-2 border-white/10">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`} />
                    <AvatarFallback>{name[0]}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="text-sm text-white/60 font-medium">{name}</p>
                    <p className="text-xl font-bold text-white">{formatCurrency(balance)}</p>
                </div>
            </GlassCard>
        </div>
    );
};
