"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { GlassCard, PageHeader } from "@/components/ui/page";
import { useAppStore } from "@/store/useAppStore";
export default function CompanyPage() {
    const company = useAppStore((s) => s.company);
    const updateCompany = useAppStore((s) => s.updateCompany);
    const addMember = useAppStore((s) => s.addMember);
    const updateMember = useAppStore((s) => s.updateMember);
    const deleteMember = useAppStore((s) => s.deleteMember);
    const [form, setForm] = useState(company);
    const [memberOpen, setMemberOpen] = useState(false);
    const [editMemberId, setEditMemberId] = useState(null);
    const [deleteMemberId, setDeleteMemberId] = useState(null);
    const [mName, setMName] = useState("");
    const [mRole, setMRole] = useState("");
    const [mEmail, setMEmail] = useState("");
    const [mPhone, setMPhone] = useState("");
    function saveCompany() {
        updateCompany({
            businessName: form.businessName,
            gstin: form.gstin,
            address: form.address,
            phone: form.phone,
            email: form.email,
            website: form.website,
            bankName: form.bankName,
            accountNumber: form.accountNumber,
            ifsc: form.ifsc,
            upiId: form.upiId,
            about: form.about,
        });
    }
    function openAddMember() {
        setEditMemberId(null);
        setMName("");
        setMRole("");
        setMEmail("");
        setMPhone("");
        setMemberOpen(true);
    }
    function openEditMember(id) {
        const m = company.members.find((x) => x.id === id);
        if (!m)
            return;
        setEditMemberId(id);
        setMName(m.name);
        setMRole(m.role);
        setMEmail(m.email);
        setMPhone(m.phone);
        setMemberOpen(true);
    }
    function saveMember() {
        if (editMemberId) {
            updateMember(editMemberId, {
                name: mName,
                role: mRole,
                email: mEmail,
                phone: mPhone,
            });
        }
        else {
            addMember({ name: mName, role: mRole, email: mEmail, phone: mPhone });
        }
        setMemberOpen(false);
    }
    return (<div className="space-y-6">
      <PageHeader title="Company" subtitle="Business profile, bank details, and important members" actions={<Button onClick={saveCompany}>Save Company</Button>}/>

      <div className="grid gap-4 lg:grid-cols-2">
        <GlassCard title="Business Details">
          <div className="grid gap-3">
            {[
            ["businessName", "Business Name"],
            ["gstin", "GSTIN"],
            ["phone", "Phone"],
            ["email", "Email"],
            ["website", "Website"],
        ].map(([key, label]) => (<div key={key}>
                <Label>{label}</Label>
                <Input value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}/>
              </div>))}
            <div>
              <Label>Address</Label>
              <Textarea value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}/>
            </div>
          </div>
        </GlassCard>

        <GlassCard title="Bank / Payment">
          <div className="grid gap-3">
            {[
            ["bankName", "Bank Name"],
            ["accountNumber", "Account Number"],
            ["ifsc", "IFSC"],
            ["upiId", "UPI ID"],
        ].map(([key, label]) => (<div key={key}>
                <Label>{label}</Label>
                <Input value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}/>
              </div>))}
            <div>
              <Label>About</Label>
              <Textarea value={form.about} onChange={(e) => setForm((f) => ({ ...f, about: e.target.value }))}/>
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard title="Important Members" className="p-0 overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-5">
          <div className="fx-card-title">Important Members</div>
          <Button size="sm" onClick={openAddMember}>
            Add
          </Button>
        </div>
        <div className="fx-table-wrap mt-2 max-h-[480px]">
          <table className="fx-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {company.members.map((m) => (<tr key={m.id}>
                  <td className="font-bold">{m.name}</td>
                  <td>{m.role}</td>
                  <td>{m.email}</td>
                  <td>{m.phone}</td>
                  <td>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openEditMember(m.id)}>
                        Edit
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteMemberId(m.id)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Dialog open={memberOpen} onOpenChange={setMemberOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editMemberId ? "Edit Member" : "Add Member"}</DialogTitle>
            <DialogDescription>Important people for the business profile</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Name</Label>
              <Input value={mName} onChange={(e) => setMName(e.target.value)}/>
            </div>
            <div>
              <Label>Role</Label>
              <Input value={mRole} onChange={(e) => setMRole(e.target.value)}/>
            </div>
            <div>
              <Label>Email</Label>
              <Input value={mEmail} onChange={(e) => setMEmail(e.target.value)}/>
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={mPhone} onChange={(e) => setMPhone(e.target.value)}/>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setMemberOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveMember}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteMemberId} onOpenChange={(o) => !o && setDeleteMemberId(null)} title="Delete member?" description="Remove this member from the company profile." onConfirm={() => deleteMemberId && deleteMember(deleteMemberId)}/>
    </div>);
}
