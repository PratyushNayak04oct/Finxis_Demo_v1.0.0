"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, GlassCard, PageHeader } from "@/components/ui/page";
import { formatDate, formatINR, todayLocalISO } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
export default function CustomerDetailPage() {
    const params = useParams();
    const router = useRouter();
    const customers = useAppStore((s) => s.customers);
    const transactions = useAppStore((s) => s.transactions);
    const updateCustomer = useAppStore((s) => s.updateCustomer);
    const deleteCustomer = useAppStore((s) => s.deleteCustomer);
    const addTransaction = useAppStore((s) => s.addTransaction);
    const toast = useAppStore((s) => s.toast);
    const customer = customers.find((c) => c.id === params.id);
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [editOpen, setEditOpen] = useState(false);
    const [debitOpen, setDebitOpen] = useState(false);
    const [payOpen, setPayOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [amount, setAmount] = useState(0);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const history = useMemo(() => {
        if (!customer)
            return [];
        return transactions
            .filter((t) => t.customerId === customer.id || t.party === customer.name)
            .filter((t) => {
            if (from && t.date < from)
                return false;
            if (to && t.date > to)
                return false;
            return true;
        });
    }, [transactions, customer, from, to]);
    if (!customer) {
        return (<div className="space-y-4">
        <PageHeader title="Customer not found"/>
        <Button variant="secondary" asChild>
          <Link href="/accounts">Back to Accounts</Link>
        </Button>
      </div>);
    }
    function openEdit() {
        setName(customer.name);
        setPhone(customer.phone);
        setEmail(customer.email);
        setEditOpen(true);
    }
    return (<div className="space-y-6">
      <Button variant="ghost" asChild>
        <Link href="/accounts">← Back to Accounts</Link>
      </Button>

      <GlassCard hover={false}>
        <div className="flex flex-wrap items-start gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#FF8C2A] to-[#E65C00] text-[22px] font-black text-white">
            {customer.name.slice(0, 1)}
          </div>
          <div className="flex-1">
            <h1 className="fx-page-title">{customer.name}</h1>
            <div className="mt-1 text-[13px] text-fx-muted">
              {customer.phone} · {customer.email}
            </div>
            <div className="mt-1 text-[12px] text-fx-muted">{customer.address}</div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="muted">Since {formatDate(customer.since)}</Badge>
              <Badge variant={customer.balance >= 0 ? "recv" : "pay"}>
                CURRENT BALANCE {formatINR(customer.balance)}
              </Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={openEdit}>
              Edit Account
            </Button>
            <Button variant="ghost" onClick={() => {
            setAmount(0);
            setDebitOpen(true);
        }}>
              Add Debit
            </Button>
            <Button onClick={() => {
            setAmount(0);
            setPayOpen(true);
        }}>
              Record Payment
            </Button>
            <Button variant="danger" onClick={() => setDeleteOpen(true)}>
              Delete Customer
            </Button>
          </div>
        </div>
      </GlassCard>

      <GlassCard title="Transaction History">
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <div>
            <Label>From</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)}/>
          </div>
          <div>
            <Label>To</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)}/>
          </div>
          <Button variant="secondary" onClick={() => {
            setFrom("");
            setTo("");
            toast("Filters cleared");
        }}>
            Clear
          </Button>
        </div>
        <div className="fx-table-wrap rounded-[12px] border border-fx-border">
          {history.length === 0 ? (<EmptyState message="No transactions in this range."/>) : (<table className="fx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Number</th>
                  <th>Type</th>
                  <th>Details</th>
                  <th>Amount</th>
                  <th>Remaining</th>
                </tr>
              </thead>
              <tbody>
                {history.map((t) => (<tr key={t.id}>
                    <td>{formatDate(t.date)}</td>
                    <td className="font-bold">{t.number}</td>
                    <td>
                      <Badge variant={t.type === "Receivable" ? "recv" : "pay"}>{t.type}</Badge>
                    </td>
                    <td>{t.details}</td>
                    <td>{formatINR(t.amount)}</td>
                    <td>{formatINR(t.remaining)}</td>
                  </tr>))}
              </tbody>
            </table>)}
        </div>
      </GlassCard>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Account</DialogTitle>
            <DialogDescription>Update contact details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)}/>
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)}/>
            </div>
            <div>
              <Label>Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)}/>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
            updateCustomer(customer.id, { name, phone, email });
            setEditOpen(false);
        }}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={debitOpen} onOpenChange={setDebitOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Debit</DialogTitle>
            <DialogDescription>Increase customer balance (they owe more)</DialogDescription>
          </DialogHeader>
          <div>
            <Label>Amount</Label>
            <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))}/>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDebitOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
            updateCustomer(customer.id, { balance: customer.balance + amount });
            addTransaction({
                type: "Receivable",
                date: todayLocalISO(),
                number: `DR-${Date.now().toString().slice(-6)}`,
                party: customer.name,
                customerId: customer.id,
                details: "Manual debit",
                brand: "—",
                qty: 1,
                payment: "Cash",
                amount,
                netProfit: 0,
                paid: 0,
                remaining: amount,
            });
            setDebitOpen(false);
        }}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>Reduce outstanding balance</DialogDescription>
          </DialogHeader>
          <div>
            <Label>Amount</Label>
            <Input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))}/>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setPayOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
            updateCustomer(customer.id, {
                balance: Math.max(0, customer.balance - amount),
            });
            toast("Payment recorded");
            setPayOpen(false);
        }}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Delete customer?" description={`Remove ${customer.name} from the demo store?`} onConfirm={() => {
            deleteCustomer(customer.id);
            router.push("/accounts");
        }}/>
    </div>);
}
