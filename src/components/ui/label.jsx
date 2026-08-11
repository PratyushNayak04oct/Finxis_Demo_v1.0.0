import * as React from "react";
import { cn } from "@/lib/utils";
export function Label({ className, ...props }) {
    return (<label className={cn("mb-1.5 block text-[12px] font-bold text-fx-muted", className)} {...props}/>);
}
