"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Boxes,
  CreditCard,
  FileText,
  History,
  Package,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard, PageHeader, StatCard } from "@/components/ui/page";
import { formatClockIST, formatDate, formatINR, formatTimeIST } from "@/lib/utils";
import { useHasMounted } from "@/lib/hooks";
import { BrandWordmark } from "@/components/brand/BrandWordmark";
import { useAppStore } from "@/store/useAppStore";

function useIstClock() {
  const mounted = useHasMounted();
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!mounted || !now) {
    return { time: "--:--:--", date: "—" };
  }
  return formatClockIST(now);
}

export default function HomePage() {
  const { time, date } = useIstClock();
  const credits = useAppStore((s) => s.credits);
  const customers = useAppStore((s) => s.customers);
  const inventory = useAppStore((s) => s.inventory);
  const activities = useAppStore((s) => s.activities);

  const stats = useMemo(() => {
    const pendingCredits = credits.filter((c) => c.status !== "Settled").length;
    const outstandingDebits = customers
      .filter((c) => c.balance < 0)
      .reduce((sum, c) => sum + Math.abs(c.balance), 0);
    const lowStock = inventory.filter((i) => i.status !== "In Stock").length;
    return {
      pendingCredits,
      outstandingDebits,
      lowStock,
      totalCustomers: customers.length,
    };
  }, [credits, customers, inventory]);

  const actions = [
    { href: "/accounts", label: "View Accounts", icon: Users },
    { href: "/credit", label: "Manage Credit", icon: CreditCard },
    { href: "/inventory", label: "Manage Inventory", icon: Package },
    { href: "/transactions", label: "Transaction History", icon: History },
    { href: "/reports", label: "Reports & Summary", icon: FileText },
    { href: "/transactions", label: "Create Invoice", icon: Boxes },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span>Welcome to</span>
            <BrandWordmark size="md" />
          </span>
        }
        subtitle="Customer accounts, inventory, and financial overview"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              className="fx-clock bg-fx-secondary text-fx-text"
              suppressHydrationWarning
            >
              {time} IST
            </Badge>
            <Badge variant="muted" suppressHydrationWarning>
              {date}
            </Badge>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pending Credits"
          value={stats.pendingCredits}
          hint="Open credit lines"
        />
        <StatCard
          label="Outstanding Debits"
          value={formatINR(stats.outstandingDebits)}
          hint="Customer overpayments / we owe"
        />
        <StatCard
          label="Low-Stock Items"
          value={stats.lowStock}
          hint="Needs replenishment"
        />
        <StatCard
          label="Total Customers"
          value={stats.totalCustomers}
          hint="Active accounts"
        />
      </div>

      <GlassCard title="Quick Actions">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map(({ href, label, icon: Icon }) => (
            <Button key={label} variant="secondary" asChild className="justify-start">
              <Link href={href}>
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            </Button>
          ))}
        </div>
      </GlassCard>

      <GlassCard title="Recent Activity">
        <div className="divide-y divide-fx-border">
          {activities.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div>
                <div className="text-[13px] font-bold text-fx-text">{a.text}</div>
                <div className="mt-0.5 text-[12px] text-fx-muted">
                  {formatDate(a.time)} · {formatTimeIST(a.time)}
                </div>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href={a.href}>Open</Link>
              </Button>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
