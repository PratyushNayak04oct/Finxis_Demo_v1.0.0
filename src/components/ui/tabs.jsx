"use client";
import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";
export const Tabs = TabsPrimitive.Root;
export function TabsList({ className, ...props }) {
    return (<TabsPrimitive.List className={cn("inline-flex h-10 items-center gap-1 rounded-[10px] bg-fx-secondary p-1", className)} {...props}/>);
}
export function TabsTrigger({ className, ...props }) {
    return (<TabsPrimitive.Trigger className={cn("inline-flex items-center justify-center rounded-md px-3 py-1.5 text-[13px] font-bold text-fx-muted transition data-[state=active]:bg-primary-500 data-[state=active]:text-white", className)} {...props}/>);
}
export function TabsContent({ className, ...props }) {
    return <TabsPrimitive.Content className={cn("mt-4 outline-none", className)} {...props}/>;
}
