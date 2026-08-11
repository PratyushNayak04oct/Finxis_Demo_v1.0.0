"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, GlassCard, PageHeader } from "@/components/ui/page";
import { formatDate, formatINR, todayLocalISO } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
export default function PurchaseInfoPage() {
    const purchases = useAppStore((s) => s.purchases);
    const addPurchase = useAppStore((s) => s.addPurchase);
    const updatePurchase = useAppStore((s) => s.updatePurchase);
    const deletePurchase = useAppStore((s) => s.deletePurchase);
    const toast = useAppStore((s) => s.toast);
    const [open, setOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [itemName, setItemName] = useState("");
    const [brand, setBrand] = useState("");
    const [supplier, setSupplier] = useState("");
    const [buyingPrice, setBuyingPrice] = useState(0);
    const [date, setDate] = useState("");
    const [notes, setNotes] = useState("");
    function openAdd() {
        setEditId(null);
        setItemName("");
        setBrand("");
        setSupplier("");
        setBuyingPrice(0);
        setDate(todayLocalISO());
        setNotes("");
        setOpen(true);
    }
    function openEdit(id) {
        const p = purchases.find((x) => x.id === id);
        if (!p)
            return;
        setEditId(id);
        setItemName(p.itemName);
        setBrand(p.brand);
        setSupplier(p.supplier);
        setBuyingPrice(p.buyingPrice);
        setDate(p.date);
        setNotes(p.notes);
        setOpen(true);
    }
    function save() {
        if (!itemName.trim()) {
            toast("Enter item name");
            return;
        }
        const payload = { itemName, brand, supplier, buyingPrice, date, notes };
        if (editId)
            updatePurchase(editId, payload);
        else
            addPurchase(payload);
        setOpen(false);
    }
    return (<div className="space-y-6">
      <PageHeader title="Purchase Info" subtitle="Buying prices and supplier reference" actions={<>
            <Button variant="secondary" onClick={() => toast("CSV template downloaded (demo — no file written)")}>
              CSV Template
            </Button>
            <Button variant="ghost" onClick={() => toast("CSV import simulated — no file system access")}>
              Import CSV
            </Button>
            <Button onClick={openAdd}>Add Purchase Info</Button>
          </>}/>

      <GlassCard className="p-0 overflow-hidden">
        <div className="fx-table-wrap">
          {purchases.length === 0 ? (<EmptyState message="No purchase info yet."/>) : (<table className="fx-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Brand</th>
                  <th>Supplier</th>
                  <th>Buying Price</th>
                  <th>Date</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((p) => (<tr key={p.id}>
                    <td className="font-bold">{p.itemName}</td>
                    <td>{p.brand}</td>
                    <td>{p.supplier}</td>
                    <td>{formatINR(p.buyingPrice)}</td>
                    <td>{formatDate(p.date)}</td>
                    <td>{p.notes || "—"}</td>
                    <td>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(p.id)}>
                          Edit
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteId(p.id)}>
                          Delete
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
            <DialogTitle>{editId ? "Edit Purchase Info" : "Add Purchase Info"}</DialogTitle>
            <DialogDescription>Buying price reference row</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Item</Label>
              <Input value={itemName} onChange={(e) => setItemName(e.target.value)}/>
            </div>
            <div>
              <Label>Brand</Label>
              <Input value={brand} onChange={(e) => setBrand(e.target.value)}/>
            </div>
            <div>
              <Label>Supplier</Label>
              <Input value={supplier} onChange={(e) => setSupplier(e.target.value)}/>
            </div>
            <div>
              <Label>Buying Price</Label>
              <Input type="number" value={buyingPrice} onChange={(e) => setBuyingPrice(Number(e.target.value))}/>
            </div>
            <div>
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)}/>
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)}/>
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

      <ConfirmDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)} title="Delete purchase info?" description="Remove this buying-price row from the demo store." onConfirm={() => deleteId && deletePurchase(deleteId)}/>
    </div>);
}
