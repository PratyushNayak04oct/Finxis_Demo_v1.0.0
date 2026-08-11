"use client";
import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
export const Select = SelectPrimitive.Root;
export const SelectValue = SelectPrimitive.Value;
export function SelectTrigger({ className, children, ...props }) {
    return (<SelectPrimitive.Trigger className={cn("fx-input inline-flex items-center justify-between gap-2 text-left", className)} {...props}>
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown className="h-4 w-4 opacity-70"/>
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>);
}
export function SelectContent({ className, children, ...props }) {
    return (<SelectPrimitive.Portal>
      <SelectPrimitive.Content className={cn("z-50 overflow-hidden rounded-[10px] fx-surface p-1", className)} position="popper" sideOffset={6} {...props}>
        <SelectPrimitive.Viewport className="min-w-[var(--radix-select-trigger-width)] p-1">
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>);
}
export function SelectItem({ className, children, ...props }) {
    return (<SelectPrimitive.Item className={cn("relative flex cursor-pointer select-none items-center rounded-md py-2 pl-8 pr-3 text-[13px] outline-none transition-colors data-[highlighted]:bg-primary-500/12 data-[highlighted]:text-fx-text", className)} {...props}>
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="h-3.5 w-3.5 text-primary-500"/>
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>);
}
