"use client";
import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogPortal = DialogPrimitive.Portal;
export function DialogOverlay({ className, ...props }) {
    return (<DialogPrimitive.Overlay className={cn("fixed inset-0 z-50 bg-fx-overlay backdrop-blur-[3px]", className)} {...props}/>);
}
export function DialogContent({ className, children, ...props }) {
    return (<DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content className={cn("fixed left-1/2 top-1/2 z-50 w-[min(920px,calc(100vw-32px))] max-h-[min(90vh,880px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-[14px] fx-surface p-6 outline-none", className)} {...props}>
        {children}
        <DialogPrimitive.Close className="absolute right-4 top-4 rounded-md p-1 text-fx-muted transition-colors hover:bg-fx-secondary hover:text-fx-text cursor-pointer">
          <X className="h-4 w-4"/>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>);
}
export function DialogHeader({ className, ...props }) {
    return <div className={cn("mb-4 pr-8", className)} {...props}/>;
}
export function DialogTitle({ className, ...props }) {
    return (<DialogPrimitive.Title className={cn("fx-section-title", className)} {...props}/>);
}
export function DialogDescription({ className, ...props }) {
    return (<DialogPrimitive.Description className={cn("mt-1 text-[13px] text-fx-muted", className)} {...props}/>);
}
export function DialogFooter({ className, ...props }) {
    return (<div className={cn("mt-5 flex flex-wrap justify-end gap-2", className)} {...props}/>);
}
