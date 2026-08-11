"use client";

import { Menu, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandWordmark } from "@/components/brand/BrandWordmark";
import { useAppStore } from "@/store/useAppStore";

export function TopBar() {
  const theme = useAppStore((s) => s.theme);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const softRefresh = useAppStore((s) => s.softRefresh);

  return (
    <header className="fixed left-0 right-0 top-0 z-40 flex h-[60px] items-center gap-3 border-b border-fx-border bg-fx-surface/95 px-6 backdrop-blur-md">
      <button
        type="button"
        aria-label="Toggle sidebar"
        onClick={toggleSidebar}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-fx-text hover:bg-fx-secondary cursor-pointer"
      >
        <Menu className="h-5 w-5" />
      </button>

      <BrandWordmark size="md" />

      <div className="flex-1" />

      <Button variant="secondary" onClick={softRefresh} className="gap-2">
        <RefreshCw className="h-3.5 w-3.5" />
        Refresh
      </Button>

      <Button variant="ghost" onClick={toggleTheme} className="min-w-[110px]">
        {theme === "dark" ? "☀ Light" : "🌙 Dark"}
      </Button>
    </header>
  );
}
