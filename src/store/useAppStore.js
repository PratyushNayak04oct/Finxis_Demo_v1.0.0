"use client";
import { create } from "zustand";
import { createSeedData } from "@/lib/seed";
import { uid } from "@/lib/utils";
function deriveStockStatus(qty, threshold) {
    if (qty <= 0)
        return "Out of Stock";
    if (qty <= threshold)
        return "Low Stock";
    return "In Stock";
}
function fillTemplate(template, r) {
    return template
        .replaceAll("{name}", r.name)
        .replaceAll("{phone}", r.phone)
        .replaceAll("{email}", r.email);
}
export const useAppStore = create((set, get) => {
    const seed = createSeedData();
    return {
        ...seed,
        splashDone: false,
        sidebarOpen: true,
        theme: "dark",
        toasts: [],
        setSplashDone: (v) => set({ splashDone: v }),
        setSidebarOpen: (v) => set({ sidebarOpen: v }),
        toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
        setTheme: (t) => {
            set({ theme: t });
            if (typeof window !== "undefined") {
                localStorage.setItem("finxis-theme", t);
                document.documentElement.classList.toggle("dark", t === "dark");
                document.documentElement.classList.toggle("light", t === "light");
            }
        },
        toggleTheme: () => {
            const next = get().theme === "dark" ? "light" : "dark";
            get().setTheme(next);
            get().toast(next === "dark" ? "Dark mode on" : "Light mode on");
        },
        toast: (message) => {
            const id = uid("toast");
            set({ toasts: [...get().toasts, { id, message }] });
            setTimeout(() => get().dismissToast(id), 2000);
        },
        dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
        softRefresh: () => {
            get().toast("Refreshed");
        },
        resetFromSeed: () => {
            const fresh = createSeedData();
            set({ ...fresh });
            get().toast("Demo data reset");
        },
        setBillNumber: (n) => {
            set({ currentBillNumber: n });
            get().toast("Bill number updated");
        },
        addCustomer: (c) => {
            const id = uid("c");
            set({ customers: [{ ...c, id }, ...get().customers] });
            get().toast("Customer saved");
            return id;
        },
        updateCustomer: (id, patch) => {
            set({
                customers: get().customers.map((c) => c.id === id ? { ...c, ...patch } : c),
            });
            get().toast("Customer updated");
        },
        deleteCustomer: (id) => {
            set({ customers: get().customers.filter((c) => c.id !== id) });
            get().toast("Customer deleted");
        },
        addTransaction: (t) => {
            set({ transactions: [{ ...t, id: uid("t") }, ...get().transactions] });
            get().toast("Transaction saved");
            if (t.type === "Receivable") {
                const num = get().currentBillNumber;
                const match = num.match(/(\d+)$/);
                if (match) {
                    const next = String(Number(match[1]) + 1).padStart(match[1].length, "0");
                    set({ currentBillNumber: num.replace(/\d+$/, next) });
                }
            }
        },
        updateTransaction: (id, patch) => {
            set({
                transactions: get().transactions.map((t) => t.id === id ? { ...t, ...patch } : t),
            });
            get().toast("Transaction updated");
        },
        deleteTransaction: (id) => {
            set({ transactions: get().transactions.filter((t) => t.id !== id) });
            get().toast("Transaction deleted");
        },
        addCredit: (c) => {
            set({ credits: [{ ...c, id: uid("cr") }, ...get().credits] });
            get().toast("Credit added");
        },
        updateCredit: (id, patch) => {
            set({
                credits: get().credits.map((c) => (c.id === id ? { ...c, ...patch } : c)),
            });
            get().toast("Credit updated");
        },
        deleteCredit: (id) => {
            set({ credits: get().credits.filter((c) => c.id !== id) });
            get().toast("Credit deleted");
        },
        payCredit: (id, amount, method) => {
            const credit = get().credits.find((c) => c.id === id);
            if (!credit)
                return;
            const remaining = Math.max(0, credit.remaining - amount);
            const status = remaining === 0 ? "Settled" : remaining < credit.amount ? "Partial" : "Pending";
            set({
                credits: get().credits.map((c) => c.id === id ? { ...c, remaining, status } : c),
                customers: get().customers.map((cust) => cust.id === credit.customerId
                    ? { ...cust, balance: Math.max(0, cust.balance - amount) }
                    : cust),
            });
            get().toast(`Payment of ₹${amount.toLocaleString("en-IN")} via ${method} applied`);
        },
        addInventoryItem: (item) => {
            const status = deriveStockStatus(item.qty, item.lowStockThreshold);
            set({
                inventory: [{ ...item, id: uid("i"), status }, ...get().inventory],
            });
            get().toast("Item added");
        },
        updateInventoryItem: (id, patch) => {
            set({
                inventory: get().inventory.map((item) => {
                    if (item.id !== id)
                        return item;
                    const next = { ...item, ...patch };
                    next.status = deriveStockStatus(next.qty, next.lowStockThreshold);
                    return next;
                }),
            });
            get().toast("Item updated");
        },
        deleteInventoryItem: (id) => {
            set({ inventory: get().inventory.filter((i) => i.id !== id) });
            get().toast("Item deleted");
        },
        stockAdjust: (id, delta) => {
            set({
                inventory: get().inventory.map((item) => {
                    if (item.id !== id)
                        return item;
                    const qty = Math.max(0, item.qty + delta);
                    return {
                        ...item,
                        qty,
                        status: deriveStockStatus(qty, item.lowStockThreshold),
                    };
                }),
            });
            get().toast(delta >= 0 ? "Stock in recorded" : "Stock out recorded");
        },
        addPurchase: (p) => {
            set({ purchases: [{ ...p, id: uid("p") }, ...get().purchases] });
            get().toast("Purchase info saved");
        },
        updatePurchase: (id, patch) => {
            set({
                purchases: get().purchases.map((p) => p.id === id ? { ...p, ...patch } : p),
            });
            get().toast("Purchase info updated");
        },
        deletePurchase: (id) => {
            set({ purchases: get().purchases.filter((p) => p.id !== id) });
            get().toast("Purchase info deleted");
        },
        addCampaign: (c) => {
            set({ campaigns: [{ ...c, id: uid("a") }, ...get().campaigns] });
            get().toast("Alert campaign created");
        },
        updateCampaign: (id, patch) => {
            set({
                campaigns: get().campaigns.map((c) => c.id === id ? { ...c, ...patch } : c),
            });
            get().toast("Campaign updated");
        },
        deleteCampaign: (id) => {
            set({ campaigns: get().campaigns.filter((c) => c.id !== id) });
            get().toast("Campaign deleted");
        },
        sendCampaignNow: (id) => {
            const campaign = get().campaigns.find((c) => c.id === id);
            if (!campaign)
                return;
            const pending = get().credits.filter((c) => c.status !== "Settled");
            const logs = pending.slice(0, 3).map((c) => {
                const cust = get().customers.find((x) => x.id === c.customerId);
                return {
                    id: uid("sl"),
                    sentAt: new Date().toISOString(),
                    customer: c.customerName,
                    channel: campaign.channel,
                    status: "SENT",
                    message: fillTemplate(campaign.message, {
                        name: c.customerName,
                        phone: cust?.phone ?? "",
                        email: cust?.email ?? "",
                    }),
                };
            });
            set({
                sendLogs: [...logs, ...get().sendLogs],
                campaigns: get().campaigns.map((c) => c.id === id ? { ...c, lastRun: new Date().toISOString() } : c),
            });
            get().toast(`Campaign sent to ${logs.length} recipients`);
        },
        addSendLog: (log) => {
            set({ sendLogs: [{ ...log, id: uid("sl") }, ...get().sendLogs] });
        },
        sendInstantEmail: ({ subject, message, recipients }) => {
            const logs = recipients.map((r) => ({
                id: uid("sl"),
                sentAt: new Date().toISOString(),
                customer: r.name,
                channel: "Email",
                status: "SENT",
                message: `${subject}: ${fillTemplate(message, r)}`,
            }));
            set({ sendLogs: [...logs, ...get().sendLogs] });
            get().toast(`Instant email sent to ${recipients.length} recipient(s)`);
        },
        updateCompany: (patch) => {
            set({ company: { ...get().company, ...patch } });
            get().toast("Company saved");
        },
        addMember: (m) => {
            set({
                company: {
                    ...get().company,
                    members: [{ ...m, id: uid("m") }, ...get().company.members],
                },
            });
            get().toast("Member added");
        },
        updateMember: (id, patch) => {
            set({
                company: {
                    ...get().company,
                    members: get().company.members.map((m) => m.id === id ? { ...m, ...patch } : m),
                },
            });
            get().toast("Member updated");
        },
        deleteMember: (id) => {
            set({
                company: {
                    ...get().company,
                    members: get().company.members.filter((m) => m.id !== id),
                },
            });
            get().toast("Member deleted");
        },
    };
});
