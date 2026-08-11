"use client";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard, PageHeader, StatCard } from "@/components/ui/page";
import { formatClockIST, formatINR } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
export default function ReportsPage() {
    const credits = useAppStore((s) => s.credits);
    const toast = useAppStore((s) => s.toast);
    const [template, setTemplate] = useState("Built-in Default");
    const [files, setFiles] = useState([
        {
            id: "f1",
            name: "Credit_Summary_Aug2026.pdf",
            generatedAt: "2026-08-08 11:20 IST",
        },
        {
            id: "f2",
            name: "Inventory_LowStock.pdf",
            generatedAt: "2026-08-07 18:05 IST",
        },
    ]);
    const stats = useMemo(() => {
        const totalCredits = credits.reduce((s, c) => s + c.amount, 0);
        const totalPayments = credits.reduce((s, c) => s + (c.amount - c.remaining), 0);
        const netOutstanding = credits.reduce((s, c) => s + c.remaining, 0);
        return { totalCredits, totalPayments, netOutstanding };
    }, [credits]);
    return (<div className="space-y-6">
      <PageHeader title="Reports" subtitle="Invoice templates, summaries, and generated files"/>

      <GlassCard title="Invoice Template">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="muted">Active: {template}</Badge>
          <Button variant="secondary" onClick={() => toast("Default template downloaded (demo)")}>
            Download Default
          </Button>
          <Button variant="ghost" onClick={() => {
            setTemplate("Uploaded Custom");
            toast("Template upload simulated");
        }}>
            Upload
          </Button>
          <Button onClick={() => {
            setTemplate("Built-in Default");
            toast("Using built-in default template");
        }}>
            Use Built-in Default
          </Button>
        </div>
      </GlassCard>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Credits" value={formatINR(stats.totalCredits)}/>
        <StatCard label="Total Payments" value={formatINR(stats.totalPayments)}/>
        <StatCard label="Net Outstanding" value={formatINR(stats.netOutstanding)}/>
      </div>

      <GlassCard title="Generated Files">
        <div className="mb-3">
          <Button variant="secondary" onClick={() => {
            const name = `FINXIS_Report_${Date.now().toString().slice(-5)}.pdf`;
            setFiles((prev) => [
                {
                    id: `f_${Date.now()}`,
                    name,
                    generatedAt: (() => {
                        const c = formatClockIST(new Date());
                        return `${c.date} ${c.time} IST`;
                    })(),
                },
                ...prev,
            ]);
            toast("Report generated (demo file list only)");
        }}>
            Generate Summary Report
          </Button>
        </div>
        <div className="divide-y divide-fx-border">
          {files.map((f) => (<div key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div>
                <div className="font-bold">{f.name}</div>
                <div className="text-[12px] text-fx-muted">{f.generatedAt}</div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => toast(`Opened ${f.name} (demo)`)}>
                  Open
                </Button>
                <Button variant="secondary" size="sm" onClick={() => toast(`Downloaded ${f.name} (demo)`)}>
                  Download
                </Button>
              </div>
            </div>))}
        </div>
      </GlassCard>
    </div>);
}
