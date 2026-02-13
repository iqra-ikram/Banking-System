import { useAuthStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { LayoutDashboard, LogOut, PieChart, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
    { icon: LayoutDashboard, label: "Home", href: "/dashboard" },
    { icon: Wallet, label: "Wallet", href: "/wallet" },
    { icon: PieChart, label: "Stats", href: "/analytics" },
];

export const BottomNav = () => {
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useAuthStore();

    const handleLogout = () => {
        logout();
        router.push("/");
    };

    return (
        <div className="lg:hidden fixed bottom-0 left-0 w-full h-20 bg-black/80 backdrop-blur-xl border-t border-white/10 flex items-center justify-around px-6 z-50 pb-2">
            {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href;
                return (
                    <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1">
                        <div
                            className={cn(
                                "p-2 rounded-xl transition-all duration-300",
                                isActive
                                    ? "bg-white/10 text-white shadow-lg shadow-purple-500/20"
                                    : "text-white/40"
                            )}
                        >
                            <item.icon className="w-6 h-6" />
                        </div>
                        <span className={cn("text-xs font-medium", isActive ? "text-white" : "text-white/40")}>
                            {item.label}
                        </span>
                    </Link>
                );
            })}

            <button onClick={handleLogout} className="flex flex-col items-center gap-1">
                <div className="p-2 rounded-xl text-white/40 hover:text-red-400 transition-colors">
                    <LogOut className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-white/40">Logout</span>
            </button>
        </div>
    );
};
