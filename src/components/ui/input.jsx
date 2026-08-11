import * as React from "react";
import { cn } from "@/lib/utils";
export const Input = React.forwardRef(({ className, type, ...props }, ref) => (<input type={type} className={cn("fx-input", className)} ref={ref} {...props}/>));
Input.displayName = "Input";
