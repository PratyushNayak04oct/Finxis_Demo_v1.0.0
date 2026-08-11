"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Boxes, Building2, ChartBar, CreditCard, Home, Receipt, ShoppingCart, Users, } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
const NAV = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/transactions", label: "Transactions", icon: Receipt },
    { href: "/accounts", label: "Accounts", icon: Users },
    { href: "/credit", label: "Credit", icon: CreditCard },
    { href: "/inventory", label: "Inventory", icon: Boxes },
    { href: "/purchase-info", label: "Purchase Info", icon: ShoppingCart },
    { href: "/reports", label: "Reports", icon: ChartBar },
    { href: "/alerts", label: "Alerts", icon: Bell },
    { href: "/company", label: "Company", icon: Building2 },
];
export function Sidebar() {
    const pathname = usePathname();
    const open = useAppStore((s) => s.sidebarOpen);
    return (<aside className={cn("fixed left-0 top-[60px] z-30 h-[calc(100vh-60px)] w-[224px] border-r border-fx-border bg-fx-surface/97 backdrop-blur-md transition-transform duration-250 ease-out", open ? "translate-x-0" : "-translate-x-full")}>
      <div className="px-4 py-4">
        <div className="mb-3 px-2 text-[11px] font-bold tracking-[1.2px] text-fx-muted">
          MENU
        </div>
        <nav className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href ||
                (href !== "/home" && pathname.startsWith(href));
            return (<Link key={href} href={href} className={cn("flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13px] font-bold text-fx-text transition hover:bg-white/5", active && "fx-nav-active hover:bg-transparent")}>
                <Icon className="h-4 w-4 shrink-0"/>
                {label}
              </Link>);
        })}
        </nav>
        <div className="mt-6 rounded-[10px] border border-fx-border bg-fx-secondary/50 px-3 py-3 text-[11px] text-fx-muted">
          Signed in as <span className="font-bold text-fx-text">Admin</span>
          <div className="mt-1">Test Data Only you can make changes to the data and add data.For full version contact us.</div>
        </div>
      </div>
    </aside>);
}
