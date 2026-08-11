"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { PageEnter } from "./PageEnter";
import { Sidebar } from "./Sidebar";
import { SplashScreen } from "./SplashScreen";
import { TopBar } from "./TopBar";
import { Toaster } from "@/components/ui/toaster";
import { FinxisAssistant } from "@/components/assistant/FinxisAssistant";
import { cn } from "@/lib/utils";

export function AppShell({ children }) {
  const sidebarOpen = useAppStore((s) => s.sidebarOpen);
  const setTheme = useAppStore((s) => s.setTheme);

  useEffect(() => {
    const saved = localStorage.getItem("finxis-theme");
    const theme = saved === "light" || saved === "dark" ? saved : "dark";
    setTheme(theme);
  }, [setTheme]);

  return (
    <div className="fx-shell-bg relative min-h-screen text-fx-text" suppressHydrationWarning>
      <SplashScreen />
      <TopBar />
      <Sidebar />
      <main
        className={cn(
          "relative z-10 min-h-screen pt-[60px] transition-[padding] duration-250",
          sidebarOpen ? "pl-[224px]" : "pl-0"
        )}
      >
        <PageEnter>{children}</PageEnter>
      </main>
      <Toaster />
      <FinxisAssistant />
    </div>
  );
}
