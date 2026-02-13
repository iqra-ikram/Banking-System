import { useAuthStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Home, LayoutDashboard, LogOut, PieChart, Settings, Wallet, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "./ui/button";

const NAV_ITEMS = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Wallet, label: "My Wallet", href: "/wallet" },
    { icon: PieChart, label: "Analytics", href: "/analytics" },
    { icon: Settings, label: "Settings", href: "/settings" },
];

export const Sidebar = () => {
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    return (
        <div className="hidden lg:flex flex-col w-72 h-screen fixed left-0 top-0 bg-zinc-950 border-r border-zinc-800 text-white p-6 z-50">
            <div className="flex items-center gap-3 mb-12 px-2">
                <div className="w-10 h-10 rounded-md bg-blue-600 flex items-center justify-center">
                    <Home className="text-white w-6 h-6" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white">NeoBank</span>
            </div>

            <nav className="flex-1 space-y-1">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href}>
                            <Button
                                variant="ghost"
                                className={cn(
                                    "w-full justify-start gap-3 text-base h-12 rounded-md transition-colors duration-200",
                                    isActive
                                        ? "bg-zinc-900 text-white font-medium border-l-2 border-blue-600"
                                        : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                                )}
                            >
                                <item.icon className={cn("w-5 h-5", isActive ? "text-blue-500" : "text-zinc-500")} />
                                {item.label}
                            </Button>
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto">
                <div className="p-5 rounded-lg bg-zinc-900 border border-zinc-800 mb-6">
                    <div className="flex items-center gap-2 mb-2">
                        <ShieldCheck className="w-5 h-5 text-blue-500" />
                        <p className="text-sm text-white font-medium">Secure Banking</p>
                    </div>
                    <p className="text-xs text-zinc-400 mb-4">Your data is protected by industry-standard encryption.</p>
                    <Button size="sm" className="w-full bg-zinc-800 text-white hover:bg-zinc-700 font-medium border border-zinc-700">
                        View Security
                    </Button>
                </div>

                <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 text-zinc-400 hover:text-white hover:bg-zinc-900"
                    onClick={handleLogout}
                >
                    <LogOut className="w-5 h-5" />
                    Logout
                </Button>
            </div>
        </div>
    );
};
