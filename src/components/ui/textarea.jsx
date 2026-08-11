import * as React from "react";
import { cn } from "@/lib/utils";
export const Textarea = React.forwardRef(({ className, ...props }, ref) => (<textarea className={cn("fx-textarea", className)} ref={ref} {...props}/>));
Textarea.displayName = "Textarea";
