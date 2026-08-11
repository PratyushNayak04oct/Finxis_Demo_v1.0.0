"use client";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, GlassCard, PageHeader } from "@/components/ui/page";
import { formatDate, formatINR, todayLocalISO, uid } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
const PAYMENT_METHODS = [
    "PhonePe",
    "Account Transfer",
    "Card Swipe",
    "Bajaj Finance",
    "Cash",
    "Cheque",
];
export default function TransactionsPage() {
    const transactions = useAppStore((s) => s.transactions);
    const customers = useAppStore((s) => s.customers);
    const currentBillNumber = useAppStore((s) => s.currentBillNumber);
    const setBillNumber = useAppStore((s) => s.setBillNumber);
    const addTransaction = useAppStore((s) => s.addTransaction);
    const deleteTransaction = useAppStore((s) => s.deleteTransaction);
    const addCustomer = useAppStore((s) => s.addCustomer);
    const toast = useAppStore((s) => s.toast);
    const [search, setSearch] = useState("");
    const [billDraft, setBillDraft] = useState(currentBillNumber);
    const [chooserOpen, setChooserOpen] = useState(false);
    const [recvOpen, setRecvOpen] = useState(false);
    const [payOpen, setPayOpen] = useState(false);
    const [viewTx, setViewTx] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    // Receivable form — empty on SSR to avoid hydration mismatch
    const [recvDate, setRecvDate] = useState("");
    const [recvInvoice, setRecvInvoice] = useState(currentBillNumber);
    const [lines, setLines] = useState([
        { id: "li_seed_1", description: "", brand: "", qty: 1, price: 0 },
    ]);
    const [discount, setDiscount] = useState(0);
    const [paid, setPaid] = useState(0);
    const [payment, setPayment] = useState("Cash");
    const [useExisting, setUseExisting] = useState(true);
    const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
    const [newName, setNewName] = useState("");
    const [newPhone, setNewPhone] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [newAddress, setNewAddress] = useState("");
    // Payable form
    const [payDate, setPayDate] = useState("");
    const [paidTo, setPaidTo] = useState("");
    const [payAmount, setPayAmount] = useState(0);
    const [payNotes, setPayNotes] = useState("");
    const [payMethod, setPayMethod] = useState("Account Transfer");
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q)
            return transactions;
        return transactions.filter((t) => [t.type, t.number, t.party, t.details, t.brand, t.payment]
            .join(" ")
            .toLowerCase()
            .includes(q));
    }, [transactions, search]);
    const taxable = lines.reduce((s, l) => s + l.qty * l.price, 0);
    const cgst = taxable * 0.09;
    const sgst = taxable * 0.09;
    const grand = Math.max(0, taxable + cgst + sgst - discount);
    const remaining = Math.max(0, grand - paid);
    function openReceivable() {
        setChooserOpen(false);
        setRecvInvoice(currentBillNumber);
        setRecvDate(todayLocalISO());
        setLines([{ id: uid("li"), description: "", brand: "", qty: 1, price: 0 }]);
        setDiscount(0);
        setPaid(0);
        setPayment("Cash");
        setUseExisting(true);
        setCustomerId(customers[0]?.id ?? "");
        setRecvOpen(true);
    }
    function openPayable() {
        setChooserOpen(false);
        setPayDate(todayLocalISO());
        setPaidTo("");
        setPayAmount(0);
        setPayNotes("");
        setPayMethod("Account Transfer");
        setPayOpen(true);
    }
    function saveReceivable() {
        let party = "";
        let cid = customerId;
        if (useExisting) {
            const c = customers.find((x) => x.id === customerId);
            if (!c) {
                toast("Select a customer");
                return;
            }
            party = c.name;
        }
        else {
            if (!newName.trim()) {
                toast("Enter customer name");
                return;
            }
            cid = addCustomer({
                name: newName.trim(),
                phone: newPhone,
                email: newEmail,
                address: newAddress,
                since: todayLocalISO(),
                balance: remaining,
            });
            party = newName.trim();
        }
        const details = lines
            .filter((l) => l.description)
            .map((l) => `${l.description} × ${l.qty}`)
            .join(", ");
        addTransaction({
            type: "Receivable",
            date: recvDate || todayLocalISO(),
            number: recvInvoice,
            party,
            customerId: cid,
            details: details || "Receivable invoice",
            brand: lines[0]?.brand || "—",
            qty: lines.reduce((s, l) => s + l.qty, 0),
            payment,
            amount: grand,
            netProfit: Math.round(grand * 0.14),
            paid,
            remaining,
            taxable,
            cgst,
            sgst,
            discount,
            lineItems: lines.map((l) => ({
                id: l.id,
                description: l.description,
                brand: l.brand,
                qty: l.qty,
                price: l.price,
            })),
        });
        setRecvOpen(false);
    }
    function savePayable() {
        if (!paidTo.trim() || payAmount <= 0) {
            toast("Enter payee and amount");
            return;
        }
        const num = `PAY-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
        addTransaction({
            type: "Payable",
            date: payDate || todayLocalISO(),
            number: num,
            party: paidTo.trim(),
            details: payNotes || "Payable",
            brand: "—",
            qty: 1,
            payment: payMethod,
            amount: payAmount,
            netProfit: 0,
            paid: payAmount,
            remaining: 0,
            notes: payNotes,
        });
        setPayOpen(false);
    }
    return (<div className="space-y-6">
      <PageHeader title="Transactions" subtitle="Receivables, payables, and invoice history" actions={<>
            <Button variant="secondary" onClick={() => toast("Add New Tax — demo only")}>
              Add New Tax
            </Button>
            <Button variant="secondary" onClick={() => toast("Profit / Loss Report generated (demo)")}>
              Profit / Loss Report
            </Button>
            <Button variant="ghost" onClick={() => toast("Report generated (demo)")}>
              Generate Report
            </Button>
            <Button onClick={() => setChooserOpen(true)}>New Transaction</Button>
          </>}/>

      <GlassCard>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <Label>Current bill number</Label>
            <Input value={billDraft} onChange={(e) => setBillDraft(e.target.value)}/>
          </div>
          <Button variant="secondary" onClick={() => {
            setBillNumber(billDraft);
        }}>
            Update
          </Button>
          <Badge variant="recv">Receivable</Badge>
          <Badge variant="pay">Payable</Badge>
        </div>
      </GlassCard>

      <div className="max-w-md">
        <Input placeholder="Search transactions…" value={search} onChange={(e) => setSearch(e.target.value)}/>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="fx-table-wrap">
          {filtered.length === 0 ? (<EmptyState message="No transactions yet. Click 'New Transaction' to add one."/>) : (<table className="fx-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Number</th>
                  <th>Party</th>
                  <th>Details</th>
                  <th>Brand</th>
                  <th>Qty</th>
                  <th>Payment</th>
                  <th>Amount</th>
                  <th>Net Profit</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (<tr key={t.id}>
                    <td>
                      <Badge variant={t.type === "Receivable" ? "recv" : "pay"}>
                        {t.type}
                      </Badge>
                    </td>
                    <td>{formatDate(t.date)}</td>
                    <td className="font-bold">{t.number}</td>
                    <td>{t.party}</td>
                    <td className="max-w-[220px] truncate">{t.details}</td>
                    <td>{t.brand}</td>
                    <td>{t.qty}</td>
                    <td>{t.payment}</td>
                    <td>{formatINR(t.amount)}</td>
                    <td>{formatINR(t.netProfit)}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setViewTx(t)}>
                          View
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => toast("Edit opened (demo — use View for details)")}>
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => toast(`Invoice ${t.number} ready (demo)`)}>
                          Invoice
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteId(t.id)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>))}
              </tbody>
            </table>)}
        </div>
      </GlassCard>

      {/* Chooser */}
      <Dialog open={chooserOpen} onOpenChange={setChooserOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>New Transaction</DialogTitle>
            <DialogDescription>Choose receivable or payable</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={openReceivable} className="fx-glass fx-card cursor-pointer rounded-[14px] p-5 text-left hover:border-primary-500">
              <Badge variant="recv">Receivable</Badge>
              <div className="mt-3 font-bold">Customer invoice</div>
              <div className="mt-1 text-[12px] text-fx-muted">
                Line items, GST, payments
              </div>
            </button>
            <button type="button" onClick={openPayable} className="fx-glass fx-card cursor-pointer rounded-[14px] p-5 text-left hover:border-primary-500">
              <Badge variant="pay">Payable</Badge>
              <div className="mt-3 font-bold">Vendor payment</div>
              <div className="mt-1 text-[12px] text-fx-muted">
                Paid to, amount, notes
              </div>
            </button>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setChooserOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receivable */}
      <Dialog open={recvOpen} onOpenChange={setRecvOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>New Receivable</DialogTitle>
            <DialogDescription>Create a customer invoice with GST summary</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Date</Label>
              <Input type="date" value={recvDate} onChange={(e) => setRecvDate(e.target.value)}/>
            </div>
            <div>
              <Label>Invoice No</Label>
              <Input value={recvInvoice} onChange={(e) => setRecvInvoice(e.target.value)}/>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="fx-section-title text-[14px]">Line items</div>
            {lines.map((line, idx) => (<div key={line.id} className="grid gap-2 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <Input placeholder="Product / service" value={line.description} onChange={(e) => setLines((prev) => prev.map((l, i) => i === idx ? { ...l, description: e.target.value } : l))}/>
                </div>
                <div className="sm:col-span-2">
                  <Input placeholder="Brand" value={line.brand} onChange={(e) => setLines((prev) => prev.map((l, i) => i === idx ? { ...l, brand: e.target.value } : l))}/>
                </div>
                <div className="sm:col-span-2">
                  <Input type="number" placeholder="Qty" value={line.qty} onChange={(e) => setLines((prev) => prev.map((l, i) => i === idx ? { ...l, qty: Number(e.target.value) } : l))}/>
                </div>
                <div className="sm:col-span-2">
                  <Input type="number" placeholder="Price" value={line.price} onChange={(e) => setLines((prev) => prev.map((l, i) => i === idx ? { ...l, price: Number(e.target.value) } : l))}/>
                </div>
                <div className="sm:col-span-2 flex items-center gap-2">
                  <span className="text-[12px] text-fx-muted">
                    {formatINR(line.qty * line.price)}
                  </span>
                  {lines.length > 1 ? (<Button variant="ghost" size="sm" onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}>
                      ✕
                    </Button>) : null}
                </div>
              </div>))}
            <Button variant="secondary" size="sm" onClick={() => setLines((prev) => [
            ...prev,
            { id: uid("li"), description: "", brand: "", qty: 1, price: 0 },
        ])}>
              Add line
            </Button>
          </div>

          <div className="mt-4 grid gap-3 rounded-[12px] border border-fx-border bg-fx-secondary/40 p-4 sm:grid-cols-3">
            <div>
              <div className="text-[11px] font-bold uppercase text-fx-muted">Taxable</div>
              <div className="font-bold">{formatINR(taxable)}</div>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase text-fx-muted">CGST 9%</div>
              <div className="font-bold">{formatINR(cgst)}</div>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase text-fx-muted">SGST 9%</div>
              <div className="font-bold">{formatINR(sgst)}</div>
            </div>
            <div>
              <Label>Discount</Label>
              <Input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))}/>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase text-fx-muted">Grand Total</div>
              <div className="text-[18px] font-black text-primary-500">{formatINR(grand)}</div>
            </div>
            <div>
              <Label>Paid</Label>
              <Input type="number" value={paid} onChange={(e) => setPaid(Number(e.target.value))}/>
              <div className="mt-1 text-[12px] text-fx-muted">
                Remaining: {formatINR(remaining)}
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Payment method</Label>
              <Select value={payment} onValueChange={(v) => setPayment(v)}>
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
            <div className="flex items-end gap-3 pb-1">
              <label className="flex items-center gap-2 text-[13px]">
                <Checkbox checked={useExisting} onCheckedChange={(v) => setUseExisting(Boolean(v))}/>
                Existing customer
              </label>
            </div>
          </div>

          {useExisting ? (<div className="mt-3">
              <Label>Customer</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer"/>
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (<SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>))}
                </SelectContent>
              </Select>
            </div>) : (<div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <Label>Name</Label>
                <Input value={newName} onChange={(e) => setNewName(e.target.value)}/>
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)}/>
              </div>
              <div>
                <Label>Email</Label>
                <Input value={newEmail} onChange={(e) => setNewEmail(e.target.value)}/>
              </div>
              <div>
                <Label>Address</Label>
                <Input value={newAddress} onChange={(e) => setNewAddress(e.target.value)}/>
              </div>
            </div>)}

          <DialogFooter>
            <Button variant="secondary" onClick={() => setRecvOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveReceivable}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payable */}
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>New Payable</DialogTitle>
            <DialogDescription>Record a vendor payment</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Date</Label>
              <Input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)}/>
            </div>
            <div>
              <Label>Number (auto)</Label>
              <Input disabled value="Auto-generated on save"/>
            </div>
            <div>
              <Label>Paid to</Label>
              <Input value={paidTo} onChange={(e) => setPaidTo(e.target.value)}/>
            </div>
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
            <div>
              <Label>Notes</Label>
              <Textarea value={payNotes} onChange={(e) => setPayNotes(e.target.value)}/>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setPayOpen(false)}>
              Cancel
            </Button>
            <Button onClick={savePayable}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View */}
      <Dialog open={!!viewTx} onOpenChange={(o) => !o && setViewTx(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewTx?.number}</DialogTitle>
            <DialogDescription>
              {viewTx?.type} · {viewTx ? formatDate(viewTx.date) : ""}
            </DialogDescription>
          </DialogHeader>
          {viewTx ? (<div className="space-y-2 text-[13px]">
              <div>
                <span className="text-fx-muted">Party: </span>
                {viewTx.party}
              </div>
              <div>
                <span className="text-fx-muted">Details: </span>
                {viewTx.details}
              </div>
              <div>
                <span className="text-fx-muted">Amount: </span>
                {formatINR(viewTx.amount)}
              </div>
              <div>
                <span className="text-fx-muted">Paid / Remaining: </span>
                {formatINR(viewTx.paid)} / {formatINR(viewTx.remaining)}
              </div>
              <div>
                <span className="text-fx-muted">Payment: </span>
                {viewTx.payment}
              </div>
            </div>) : null}
          <DialogFooter>
            <Button variant="secondary" onClick={() => setViewTx(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)} title="Delete transaction?" description="This removes the transaction from the demo store. This cannot be undone until Refresh/reset." onConfirm={() => deleteId && deleteTransaction(deleteId)}/>
    </div>);
}
