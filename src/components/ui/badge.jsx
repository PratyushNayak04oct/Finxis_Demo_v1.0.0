import * as React from "react";
import { cn } from "@/lib/utils";
export function Badge({ className, variant = "default", ...props }) {
    const styles = {
        default: "bg-primary-100 text-primary-700 dark:bg-[#3d220c] dark:text-primary-300",
        success: "bg-[#d8f8e7] text-success-600 dark:bg-[#0f2e1c] dark:text-[#3ddc84]",
        warning: "bg-[#fff4d6] text-warning-600 dark:bg-[#3d2a0c] dark:text-[#fbbf24]",
        error: "bg-[#fee2e2] text-error-600 dark:bg-[#3d1212] dark:text-[#f87171]",
        recv: "fx-chip-recv",
        pay: "fx-chip-pay",
        muted: "bg-fx-secondary text-fx-muted",
    };
    return (<span className={cn("fx-chip", styles[variant], className)} {...props}/>);
}
