import { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { getUsers, transferMoney, User } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { GlassCard } from "./GlassCard";
import { toast } from "sonner";
import { Loader2, Send, ShieldCheck, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export const TransferForm = () => {
    const { user, updateBalance } = useAuthStore();
    const [users, setUsers] = useState<User[]>([]);
    const [recipient, setRecipient] = useState("");
    const [amount, setAmount] = useState("");
    const [loading, setLoading] = useState(false);
    const [pin, setPin] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const data = await getUsers();
                setUsers(data.users.filter((u) => u.name !== user?.name));
            } catch (error) {
                console.error("Failed to fetch users", error);
            }
        };
        fetchUsers();
    }, [user?.name]);

    const handleTransfer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        if (!recipient || !amount || !pin) {
            toast.error("Please fill in all fields");
            return;
        }

        const transferAmount = parseFloat(amount);
        if (isNaN(transferAmount) || transferAmount <= 0) {
            toast.error("Please enter a valid amount");
            return;
        }

        if (transferAmount > user.balance) {
            toast.error("Insufficient funds");
            return;
        }

        setLoading(true);
        try {
            const response = await transferMoney(user.name, pin, recipient, transferAmount);

            updateBalance(response.sender_new_balance);
            toast.success(`Successfully sent ${formatCurrency(transferAmount)} to ${recipient}`);
            setAmount("");
            setRecipient("");
            setPin("");
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Transfer failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <GlassCard className="h-full p-8 bg-zinc-900 border-zinc-800">
            <div className="mb-8 flex items-start justify-between border-b border-zinc-800 pb-6">
                <div>
                    <h2 className="text-xl font-bold text-white mb-1">Quick Transfer</h2>
                    <p className="text-zinc-400 text-sm">Send funds securely to other accounts.</p>
                </div>
                <div className="p-2 rounded-full bg-blue-500/10 text-blue-500">
                    <Send className="w-5 h-5" />
                </div>
            </div>

            <form onSubmit={handleTransfer} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label className="text-zinc-300 font-medium">Recipient</Label>
                        <Select value={recipient} onValueChange={setRecipient}>
                            <SelectTrigger className="h-12 bg-zinc-950 border-zinc-800 focus:ring-blue-600 text-white">
                                <SelectValue placeholder="Select beneficiary" />
                            </SelectTrigger>
                            <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                                {users.map((u) => (
                                    <SelectItem key={u.name} value={u.name} className="focus:bg-zinc-800 text-zinc-300">
                                        {u.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-zinc-300 font-medium">Amount</Label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-medium">$</span>
                            <Input
                                type="number"
                                placeholder="0.00"
                                className="pl-8 h-12 text-lg bg-zinc-950 border-zinc-800 focus:border-blue-600 text-white placeholder:text-zinc-600"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 flex gap-3 items-start">
                    <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <div className="space-y-2 w-full">
                        <Label className="text-zinc-300 font-medium">Security Verification</Label>
                        <div className="relative">
                            <Input
                                type="password"
                                placeholder="Enter 4-digit PIN"
                                value={pin}
                                onChange={(e) => setPin(e.target.value)}
                                maxLength={4}
                                className="h-10 tracking-widest bg-zinc-900 border-zinc-800 focus:border-blue-600 text-white placeholder:text-zinc-600"
                            />
                            <ShieldCheck className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        </div>
                    </div>
                </div>

                <Button
                    type="submit"
                    variant="default"
                    size="lg"
                    className="w-full mt-2 bg-blue-600 hover:bg-blue-500 text-white shadow-none"
                    disabled={loading}
                >
                    {loading ? (
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                        <Send className="mr-2 h-5 w-5" />
                    )}
                    Confirm Transfer
                </Button>
            </form>
        </GlassCard>
    );
};
