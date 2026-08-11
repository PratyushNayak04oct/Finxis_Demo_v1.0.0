"use client";
import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
export function Checkbox({ className, ...props }) {
    return (<CheckboxPrimitive.Root className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border border-fx-input-border bg-fx-input data-[state=checked]:border-primary-500 data-[state=checked]:bg-primary-500", className)} {...props}>
      <CheckboxPrimitive.Indicator>
        <Check className="h-3 w-3 text-white"/>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>);
}
