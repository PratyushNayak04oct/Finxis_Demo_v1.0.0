"use client";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, GlassCard, PageHeader } from "@/components/ui/page";
import { formatDate, formatINR, todayLocalISO } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
const PAYMENT_METHODS = [
    "PhonePe",
    "Account Transfer",
    "Card Swipe",
    "Bajaj Finance",
    "Cash",
    "Cheque",
];
export default function CreditPage() {
    const credits = useAppStore((s) => s.credits);
    const customers = useAppStore((s) => s.customers);
    const addCredit = useAppStore((s) => s.addCredit);
    const deleteCredit = useAppStore((s) => s.deleteCredit);
    const payCredit = useAppStore((s) => s.payCredit);
    const toast = useAppStore((s) => s.toast);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");
    const [sort, setSort] = useState("due-asc");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [applied, setApplied] = useState({ from: "", to: "", status: "All", search: "" });
    const [addOpen, setAddOpen] = useState(false);
    const [payOpen, setPayOpen] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
    const [amount, setAmount] = useState(0);
    const [description, setDescription] = useState("");
    const [issued, setIssued] = useState("");
    const [due, setDue] = useState("");
    const [payAmount, setPayAmount] = useState(0);
    const [payMethod, setPayMethod] = useState("Cash");
    const filtered = useMemo(() => {
        let list = [...credits];
        const q = applied.search.trim().toLowerCase();
        if (q) {
            list = list.filter((c) => [c.customerName, c.description, c.status].join(" ").toLowerCase().includes(q));
        }
        if (applied.status !== "All") {
            list = list.filter((c) => c.status === applied.status);
        }
        if (applied.from)
            list = list.filter((c) => c.issued >= applied.from);
        if (applied.to)
            list = list.filter((c) => c.issued <= applied.to);
        list.sort((a, b) => {
            if (sort === "amount-desc")
                return b.remaining - a.remaining;
            if (sort === "due-desc")
                return b.due.localeCompare(a.due);
            return a.due.localeCompare(b.due);
        });
        return list;
    }, [credits, applied, sort]);
    function saveCredit() {
        const cust = customers.find((c) => c.id === customerId);
        if (!cust || amount <= 0) {
            toast("Select customer and amount");
            return;
        }
        const issuedOn = issued || todayLocalISO();
        addCredit({
            customerId,
            customerName: cust.name,
            amount,
            remaining: amount,
            description: description || "New credit",
            issued: issuedOn,
            due: due || issuedOn,
            status: "Pending",
        });
        setAddOpen(false);
    }
    return (<div className="space-y-6">
      <PageHeader title="Credit" subtitle="Open credit lines and settlements" actions={<Button onClick={() => {
            setIssued(todayLocalISO());
            setDue("");
            setAmount(0);
            setDescription("");
            setAddOpen(true);
        }}>Add New Credit</Button>}/>

      <GlassCard>
        <div className="grid gap-3 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Label>Search</Label>
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Customer / description"/>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Partial">Partial</SelectItem>
                <SelectItem value="Settled">Settled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Sort</Label>
            <Select value={sort} onValueChange={(v) => setSort(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="due-asc">Due date ↑</SelectItem>
                <SelectItem value="due-desc">Due date ↓</SelectItem>
                <SelectItem value="amount-desc">Amount ↓</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>From</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)}/>
          </div>
          <div>
            <Label>To</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)}/>
          </div>
        </div>
        <div className="mt-3">
          <Button variant="secondary" onClick={() => setApplied({ from, to, status, search })}>
            Apply
          </Button>
        </div>
      </GlassCard>

      <GlassCard className="p-0 overflow-hidden">
        <div className="fx-table-wrap">
          {filtered.length === 0 ? (<EmptyState message="No credits match the current filters."/>) : (<table className="fx-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Issued</th>
                  <th>Due</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (<tr key={c.id}>
                    <td className="font-bold">{c.customerName}</td>
                    <td>
                      {formatINR(c.remaining)}
                      <div className="text-[11px] text-fx-muted">of {formatINR(c.amount)}</div>
                    </td>
                    <td>{c.description}</td>
                    <td>{formatDate(c.issued)}</td>
                    <td>{formatDate(c.due)}</td>
                    <td>
                      <Badge variant={c.status === "Settled"
                    ? "success"
                    : c.status === "Partial"
                        ? "warning"
                        : "pay"}>
                        {c.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" disabled={c.status === "Settled"} onClick={() => {
                    setPayOpen(c);
                    setPayAmount(c.remaining);
                    setPayMethod("Cash");
                }}>
                          Edit
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteId(c.id)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>))}
              </tbody>
            </table>)}
        </div>
      </GlassCard>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Credit</DialogTitle>
            <DialogDescription>Issue a credit line to a customer</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (<SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Amount</Label>
              <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))}/>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)}/>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Issued</Label>
                <Input type="date" value={issued} onChange={(e) => setIssued(e.target.value)}/>
              </div>
              <div>
                <Label>Due</Label>
                <Input type="date" value={due} onChange={(e) => setDue(e.target.value)}/>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveCredit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!payOpen} onOpenChange={(o) => !o && setPayOpen(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Pay Remaining Credit</DialogTitle>
            <DialogDescription>
              {payOpen?.customerName} · remaining {payOpen ? formatINR(payOpen.remaining) : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Amount</Label>
              <Input type="number" value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))}/>
            </div>
            <div>
              <Label>Payment method</Label>
              <Select value={payMethod} onValueChange={(v) => setPayMethod(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (<SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setPayOpen(null)}>
              Cancel
            </Button>
            <Button onClick={() => {
            if (!payOpen)
                return;
            payCredit(payOpen.id, payAmount, payMethod);
            setPayOpen(null);
        }}>
              Apply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)} title="Delete credit?" description="Remove this credit line from the demo store." onConfirm={() => deleteId && deleteCredit(deleteId)}/>
    </div>);
}
