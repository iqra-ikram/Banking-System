"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { authenticateUser, registerUser, getUsers, User } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlassCard } from "@/components/GlassCard";
import { UserCard } from "@/components/UserCard";
import { toast } from "sonner";
import { Loader2, ArrowRight, UserPlus, ShieldCheck, Building2 } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuthStore();
  const [isLogin, setIsLogin] = useState(true);

  // Form States
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [initialDeposit, setInitialDeposit] = useState("");

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard");
    }

    // Fetch users for the landing page display
    const fetchUsers = async () => {
      try {
        const data = await getUsers();
        setUsers(data.users);
      } catch (error) {
        console.error("Failed to fetch users", error);
      }
    };
    fetchUsers();
  }, [isAuthenticated, router]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !pin) {
      toast.error("Please enter both name and PIN");
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        // Login Logic
        const response = await authenticateUser(name.trim(), pin.trim());
        login(response.name, response.bank_balance, response.access_token);
        toast.success(response.message);
        router.push("/dashboard");
      } else {
        // Register Logic
        const deposit = initialDeposit ? parseFloat(initialDeposit) : 0;
        const response = await registerUser(name.trim(), pin.trim(), deposit);
        login(response.name, response.bank_balance, response.access_token);
        toast.success(response.message);
        router.push("/dashboard");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setName("");
    setPin("");
    setInitialDeposit("");
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-zinc-950">
      {/* No Gradients - Solid Background */}

      <div className="z-10 w-full max-w-7xl grid lg:grid-cols-2 gap-16 items-center px-4 lg:px-8">
        {/* Left Column: Marketing */}
        <div className="space-y-10 text-center lg:text-left">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 w-fit mx-auto lg:mx-0">
              <Building2 className="w-4 h-4 text-blue-500" />
              <span className="text-xs font-medium text-zinc-300">Enterprise Banking Solutions</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-[1.1]">
              Banking built on <br />
              <span className="text-blue-500">trust & precision.</span>
            </h1>
            <p className="text-xl text-zinc-400 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Secure, reliable, and designed for the modern professional. Experience financial clarity with NeoBank.
            </p>
          </div>

          <div className="flex flex-col gap-6 items-center lg:items-start">
            <div className="flex -space-x-4">
              {users.slice(0, 3).map((u, i) => (
                <UserCard key={u.name} name={u.name} balance={u.balance} delay={i * 0.2} />
              ))}
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Bank-grade security protocols</span>
            </div>
          </div>
        </div>

        {/* Right Column: Auth Form */}
        <div className="w-full max-w-md mx-auto lg:ml-auto">
          <GlassCard className="p-8 border-zinc-800 bg-zinc-900">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">
                {isLogin ? "Client Access" : "Open Account"}
              </h2>
              <p className="text-zinc-400">
                {isLogin ? "Securely log in to your dashboard" : "Join over 10,000 professionals today"}
              </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-zinc-300 font-medium">Username</Label>
                <Input
                  placeholder="e.g. Alice"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 text-lg bg-zinc-950 border-zinc-800 focus:border-blue-600 text-white placeholder:text-zinc-600"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300 font-medium">Security PIN</Label>
                <Input
                  type="password"
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  maxLength={4}
                  className="h-12 text-lg tracking-[0.5em] font-mono bg-zinc-950 border-zinc-800 focus:border-blue-600 text-white placeholder:text-zinc-600"
                />
              </div>

              {!isLogin && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-4 duration-300">
                  <Label className="text-zinc-300 font-medium">Initial Deposit ($)</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={initialDeposit}
                    onChange={(e) => setInitialDeposit(e.target.value)}
                    className="h-12 text-lg bg-zinc-950 border-zinc-800 focus:border-blue-600 text-white placeholder:text-zinc-600"
                  />
                </div>
              )}

              <Button
                type="submit"
                variant="default"
                size="xl"
                className="w-full font-semibold tracking-wide bg-blue-600 hover:bg-blue-500 text-white"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : isLogin ? (
                  <>
                    Secure Login <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                ) : (
                  <>
                    Create Account <UserPlus className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-zinc-800 text-center">
              <p className="text-sm text-zinc-500">
                {isLogin ? "New client? " : "Existing client? "}
                <button
                  onClick={toggleMode}
                  className="text-blue-500 hover:text-blue-400 font-medium transition-colors ml-1 underline underline-offset-2"
                >
                  {isLogin ? "Register now" : "Log in"}
                </button>
              </p>
            </div>
          </GlassCard>
        </div>
      </div>
    </main>
  );
}
