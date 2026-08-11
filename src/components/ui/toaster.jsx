"use client";
import { useAppStore } from "@/store/useAppStore";
export function Toaster() {
    const toasts = useAppStore((s) => s.toasts);
    return (<div className="pointer-events-none fixed bottom-6 right-6 z-[80] flex flex-col gap-2">
      {toasts.map((t) => (<div key={t.id} className="pointer-events-auto min-w-[220px] rounded-[10px] fx-surface border-primary-500/25 px-4 py-3 text-[13px] font-bold text-fx-text">
          {t.message}
        </div>))}
    </div>);
}
