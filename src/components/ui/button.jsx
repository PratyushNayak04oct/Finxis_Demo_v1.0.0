import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
const buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all disabled:pointer-events-none disabled:opacity-50 outline-none cursor-pointer", {
    variants: {
        variant: {
            primary: "fx-btn-primary h-9 px-4",
            secondary: "fx-btn-secondary h-9 px-4",
            ghost: "fx-btn-ghost h-9 px-4",
            danger: "fx-btn-danger h-9 px-4",
            link: "text-primary-500 underline-offset-4 hover:underline h-auto px-0 font-bold text-[13px]",
        },
        size: {
            default: "h-9 px-4",
            sm: "h-8 px-3 text-xs",
            lg: "h-10 px-5",
            icon: "h-9 w-9 p-0",
        },
    },
    defaultVariants: {
        variant: "primary",
        size: "default",
    },
});
export const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (<Comp className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props}/>);
});
Button.displayName = "Button";
