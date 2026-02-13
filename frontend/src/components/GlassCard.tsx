import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassCardProps {
    children: ReactNode;
    className?: string;
    hoverEffect?: boolean;
    variant?: "default" | "dark";
}

export const GlassCard = ({
    children,
    className,
    hoverEffect = true,
    variant = "default"
}: GlassCardProps) => {
    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-lg transition-all duration-200",
                // Solid Matte Styles (No Blur)
                "bg-zinc-900 border border-zinc-800 shadow-none",
                // Hover Effects (Subtle Border Change)
                hoverEffect && "hover:border-zinc-700 group",
                className
            )}
        >
            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
};
