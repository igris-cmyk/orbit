import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
    className
}: EmptyStateProps) {
    return (
        <div className={cn(
            "flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02]",
            className
        )}>
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6 text-text-muted" />
            </div>
            <h3 className="text-sm font-semibold text-text-primary mb-1">{title}</h3>
            <p className="text-xs text-text-muted max-w-[250px] leading-relaxed mb-4">
                {description}
            </p>
            {actionLabel && onAction && (
                <button
                    onClick={onAction}
                    className="text-xs font-medium text-primary-light hover:text-primary transition-colors"
                >
                    {actionLabel} &rarr;
                </button>
            )}
        </div>
    );
}
