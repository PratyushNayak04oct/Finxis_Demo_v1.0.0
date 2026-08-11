"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, GlassCard, PageHeader } from "@/components/ui/page";
import { formatINR } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";

const emptyItem = {
  name: "",
  brand: "",
  type: "General",
  productCode: "",
  qty: 0,
  buyingPrice: 0,
  sellingPrice: 0,
  mrp: 0,
  lowStockThreshold: 5,
};

export default function InventoryPage() {
  const inventory = useAppStore((s) => s.inventory);
  const addInventoryItem = useAppStore((s) => s.addInventoryItem);
  const updateInventoryItem = useAppStore((s) => s.updateInventoryItem);
  const deleteInventoryItem = useAppStore((s) => s.deleteInventoryItem);
  const stockAdjust = useAppStore((s) => s.stockAdjust);
  const toast = useAppStore((s) => s.toast);

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [stockOpen, setStockOpen] = useState(false);
  const [stockId, setStockId] = useState("");
  const [stockDelta, setStockDelta] = useState(1);
  const [deleteId, setDeleteId] = useState(null);

  const lowCount = inventory.filter((i) => i.status !== "In Stock").length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return inventory;
    return inventory.filter((i) =>
      [i.name, i.brand, i.productCode, i.type].join(" ").toLowerCase().includes(q)
    );
  }, [inventory, search]);

  function openAdd() {
    setEditId(null);
    setForm(emptyItem);
    setOpen(true);
  }

  function openEdit(item) {
    setEditId(item.id);
    setForm({
      name: item.name,
      brand: item.brand,
      type: item.type,
      productCode: item.productCode,
      qty: item.qty,
      buyingPrice: item.buyingPrice,
      sellingPrice: item.sellingPrice,
      mrp: item.mrp,
      lowStockThreshold: item.lowStockThreshold,
    });
    setOpen(true);
  }

  function save() {
    if (!form.name.trim() || !form.brand.trim()) {
      toast("Enter item name and brand");
      return;
    }
    if (editId) updateInventoryItem(editId, form);
    else addInventoryItem(form);
    setOpen(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        subtitle="Product and parts stock for the demo workspace"
        actions={
          <>
            <Badge variant={lowCount ? "warning" : "success"}>
              {lowCount} low-stock
            </Badge>
            <Button
              variant="secondary"
              onClick={() => {
                setStockId(inventory[0]?.id ?? "");
                setStockDelta(1);
                setStockOpen(true);
              }}
            >
              Stock In/Out
            </Button>
            <Button onClick={openAdd}>Add New Item</Button>
          </>
        }
      />

      <div className="max-w-md">
        <Input
          placeholder="Search inventory…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="fx-table-wrap">
          {filtered.length === 0 ? (
            <EmptyState message="No inventory items found." />
          ) : (
            <table className="fx-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Brand</th>
                  <th>Type</th>
                  <th>Product Code</th>
                  <th>Qty</th>
                  <th>Buy</th>
                  <th>Sell</th>
                  <th>MRP</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => (
                  <tr key={i.id}>
                    <td className="font-bold">{i.name}</td>
                    <td>{i.brand}</td>
                    <td>{i.type}</td>
                    <td>{i.productCode}</td>
                    <td>{i.qty}</td>
                    <td>{formatINR(i.buyingPrice)}</td>
                    <td>{formatINR(i.sellingPrice)}</td>
                    <td>{formatINR(i.mrp)}</td>
                    <td>
                      <Badge
                        variant={
                          i.status === "In Stock"
                            ? "success"
                            : i.status === "Low Stock"
                              ? "warning"
                              : "error"
                        }
                      >
                        {i.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(i)}>
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteId(i.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </GlassCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Item" : "Add New Item"}</DialogTitle>
            <DialogDescription>Generic inventory fields</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                ["name", "Item"],
                ["brand", "Brand"],
                ["type", "Type"],
                ["productCode", "Product Code"],
              ]
            ).map(([key, label]) => (
              <div key={key}>
                <Label>{label}</Label>
                <Input
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}
            {(
              [
                ["qty", "Qty"],
                ["buyingPrice", "Buying Price"],
                ["sellingPrice", "Selling Price"],
                ["mrp", "MRP"],
                ["lowStockThreshold", "Low-stock threshold"],
              ]
            ).map(([key, label]) => (
              <div key={key}>
                <Label>{label}</Label>
                <Input
                  type="number"
                  value={form[key]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [key]: Number(e.target.value) }))
                  }
                />
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={stockOpen} onOpenChange={setStockOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Stock In / Out</DialogTitle>
            <DialogDescription>
              Positive = stock in, negative = stock out
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Item</Label>
              <Select value={stockId} onValueChange={setStockId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {inventory.map((i) => (
                    <SelectItem key={i.id} value={i.id}>
                      {i.brand} {i.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Quantity delta</Label>
              <Input
                type="number"
                value={stockDelta}
                onChange={(e) => setStockDelta(Number(e.target.value))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setStockOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!stockId) return;
                stockAdjust(stockId, stockDelta);
                setStockOpen(false);
              }}
            >
              Apply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete item?"
        description="Remove this inventory item from the demo store."
        onConfirm={() => deleteId && deleteInventoryItem(deleteId)}
      />
    </div>
  );
}
