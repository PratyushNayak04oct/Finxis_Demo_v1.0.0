"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { EmptyState, GlassCard, PageHeader } from "@/components/ui/page";
import { formatDate, formatINR, todayLocalISO } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
export default function AccountsPage() {
    const customers = useAppStore((s) => s.customers);
    const addCustomer = useAppStore((s) => s.addCustomer);
    const updateCustomer = useAppStore((s) => s.updateCustomer);
    const toast = useAppStore((s) => s.toast);
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q)
            return customers;
        return customers.filter((c) => [c.name, c.phone, c.email, c.address].join(" ").toLowerCase().includes(q));
    }, [customers, search]);
    function openAdd() {
        setEditId(null);
        setName("");
        setPhone("");
        setEmail("");
        setAddress("");
        setOpen(true);
    }
    function openEdit(id) {
        const c = customers.find((x) => x.id === id);
        if (!c)
            return;
        setEditId(id);
        setName(c.name);
        setPhone(c.phone);
        setEmail(c.email);
        setAddress(c.address);
        setOpen(true);
    }
    function save() {
        if (!name.trim()) {
            toast("Enter customer name");
            return;
        }
        if (editId) {
            updateCustomer(editId, { name, phone, email, address });
        }
        else {
            addCustomer({
                name,
                phone,
                email,
                address,
                since: todayLocalISO(),
                balance: 0,
            });
        }
        setOpen(false);
    }
    return (<div className="space-y-6">
      <PageHeader title="Accounts" subtitle="Customer ledger and contact profiles" actions={<>
            <Badge variant="muted">{filtered.length} customers</Badge>
            <Button onClick={openAdd}>Add Customer</Button>
          </>}/>

      <div className="max-w-md">
        <Input placeholder="Search customers…" value={search} onChange={(e) => setSearch(e.target.value)}/>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="fx-table-wrap">
          {filtered.length === 0 ? (<EmptyState message="No customers found."/>) : (<table className="fx-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Customer Since</th>
                  <th>Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (<tr key={c.id}>
                    <td className="font-bold">{c.name}</td>
                    <td>
                      <div>{c.phone}</div>
                      <div className="text-[12px] text-fx-muted">{c.email}</div>
                    </td>
                    <td>{formatDate(c.since)}</td>
                    <td>
                      <Badge variant={c.balance >= 0 ? "recv" : "pay"}>
                        {formatINR(c.balance)}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(c.id)}>
                          Edit
                        </Button>
                        <Button variant="secondary" size="sm" asChild>
                          <Link href={`/accounts/${c.id}`}>Open</Link>
                        </Button>
                      </div>
                    </td>
                  </tr>))}
              </tbody>
            </table>)}
        </div>
      </GlassCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Customer" : "Add Customer"}</DialogTitle>
            <DialogDescription>Customer profile for the demo ledger</DialogDescription>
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
            <div>
              <Label>Address</Label>
              <Textarea value={address} onChange={(e) => setAddress(e.target.value)}/>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>);
}
