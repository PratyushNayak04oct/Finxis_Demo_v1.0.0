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
import { formatDate, formatTimeIST } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
export default function AlertsPage() {
    const campaigns = useAppStore((s) => s.campaigns);
    const sendLogs = useAppStore((s) => s.sendLogs);
    const customers = useAppStore((s) => s.customers);
    const emailConfigured = useAppStore((s) => s.emailConfigured);
    const addCampaign = useAppStore((s) => s.addCampaign);
    const updateCampaign = useAppStore((s) => s.updateCampaign);
    const deleteCampaign = useAppStore((s) => s.deleteCampaign);
    const sendCampaignNow = useAppStore((s) => s.sendCampaignNow);
    const sendInstantEmail = useAppStore((s) => s.sendInstantEmail);
    const toast = useAppStore((s) => s.toast);
    const [campaignOpen, setCampaignOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [instantOpen, setInstantOpen] = useState(false);
    const [name, setName] = useState("");
    const [channel, setChannel] = useState("Email");
    const [everyDays, setEveryDays] = useState(7);
    const [durationDays, setDurationDays] = useState(30);
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [instSubject, setInstSubject] = useState("Quick note from FINXIS Demo");
    const [instMessage, setInstMessage] = useState("Hello {name}, this is a demo message. Reach us at {email} / {phone}.");
    const [selected, setSelected] = useState([]);
    const [customRecipients, setCustomRecipients] = useState("");
    function openNewCampaign() {
        setEditing(null);
        setName("");
        setChannel("Email");
        setEveryDays(7);
        setDurationDays(30);
        setSubject("Payment reminder from FINXIS");
        setMessage("Dear {name}, please clear your outstanding balance. Contact: {phone}");
        setCampaignOpen(true);
    }
    function openEdit(c) {
        setEditing(c);
        setName(c.name);
        setChannel(c.channel);
        setEveryDays(c.everyDays);
        setDurationDays(c.durationDays);
        setSubject(c.subject);
        setMessage(c.message);
        setCampaignOpen(true);
    }
    function saveCampaign() {
        if (!name.trim()) {
            toast("Enter campaign name");
            return;
        }
        if (editing) {
            updateCampaign(editing.id, {
                name,
                channel,
                everyDays,
                durationDays,
                subject,
                message,
            });
        }
        else {
            addCampaign({
                name,
                channel,
                everyDays,
                durationDays,
                status: "Active",
                lastRun: null,
                subject,
                message,
            });
        }
        setCampaignOpen(false);
    }
    const recipientOptions = useMemo(() => customers, [customers]);
    function sendInstant() {
        const fromSelected = customers
            .filter((c) => selected.includes(c.id))
            .map((c) => ({ name: c.name, phone: c.phone, email: c.email }));
        const custom = customRecipients
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
            const [namePart, email = "", phone = ""] = line.split(",").map((x) => x.trim());
            return { name: namePart || "Custom", email, phone };
        });
        const recipients = [...fromSelected, ...custom];
        if (recipients.length === 0) {
            toast("Pick customers or add custom recipients");
            return;
        }
        sendInstantEmail({
            subject: instSubject,
            message: instMessage,
            recipients,
        });
        setInstantOpen(false);
    }
    return (<div className="space-y-6">
      <PageHeader title="Alerts" subtitle="Reminder campaigns and send log" actions={<>
            <Button variant="secondary" onClick={() => setInstantOpen(true)}>
              Send Instant Email
            </Button>
            <Button onClick={openNewCampaign}>New Alert Campaign</Button>
          </>}/>

      <GlassCard>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={emailConfigured ? "success" : "warning"}>
            {emailConfigured ? "Email configured (mock)" : "Email not configured"}
          </Badge>
          <span className="text-[13px] text-fx-muted">
            Demo uses local mock SMTP — messages append to the send log only.
          </span>
        </div>
      </GlassCard>

      <GlassCard title="Campaigns" className="p-0 overflow-hidden">
        <div className="px-5 pt-5">
          <div className="fx-card-title">Campaigns</div>
        </div>
        <div className="fx-table-wrap mt-2">
          {campaigns.length === 0 ? (<EmptyState message="No alert campaigns yet. Click 'New Alert Campaign' to create one."/>) : (<table className="fx-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Channel</th>
                  <th>Every days</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Last Run</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (<tr key={c.id}>
                    <td className="font-bold">{c.name}</td>
                    <td>{c.channel}</td>
                    <td>{c.everyDays}</td>
                    <td>{c.durationDays} days</td>
                    <td>
                      <Badge variant={c.status === "Active" ? "success" : "muted"}>
                        {c.status}
                      </Badge>
                    </td>
                    <td>{c.lastRun ? formatDate(c.lastRun) : "—"}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        <Button variant="ghost" size="sm" onClick={() => sendCampaignNow(c.id)}>
                          Send Now
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(c)}>
                          Edit
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => updateCampaign(c.id, {
                    status: c.status === "Active" ? "Paused" : "Active",
                })}>
                          {c.status === "Active" ? "Pause" : "Activate"}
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

      <GlassCard title="Recent Send Log" className="p-0 overflow-hidden">
        <div className="px-5 pt-5">
          <div className="fx-card-title">Recent Send Log</div>
        </div>
        <div className="fx-table-wrap mt-2 max-h-[420px]">
          <table className="fx-table">
            <thead>
              <tr>
                <th>Sent At</th>
                <th>Customer</th>
                <th>Channel</th>
                <th>Status</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              {sendLogs.map((l) => (<tr key={l.id}>
                    <td className="whitespace-nowrap">
                      {formatDate(l.sentAt)} {formatTimeIST(l.sentAt)}
                    </td>
                  <td>{l.customer}</td>
                  <td>{l.channel}</td>
                  <td>
                    <Badge variant={l.status === "SENT" ? "success" : "error"}>
                      {l.status}
                    </Badge>
                  </td>
                  <td className="max-w-[360px] truncate">{l.message}</td>
                </tr>))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Dialog open={campaignOpen} onOpenChange={setCampaignOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Campaign" : "New Alert Campaign"}</DialogTitle>
            <DialogDescription>Tokens: {"{name}"} {"{phone}"} {"{email}"}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)}/>
            </div>
            <div>
              <Label>Channel</Label>
              <Select value={channel} onValueChange={(v) => setChannel(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Email">Email</SelectItem>
                  <SelectItem value="SMS">SMS</SelectItem>
                  <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Every days</Label>
                <Input type="number" value={everyDays} onChange={(e) => setEveryDays(Number(e.target.value))}/>
              </div>
              <div>
                <Label>Duration (days)</Label>
                <Input type="number" value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))}/>
              </div>
            </div>
            <div>
              <Label>Subject</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)}/>
            </div>
            <div>
              <Label>Message</Label>
              <Textarea value={message} onChange={(e) => setMessage(e.target.value)}/>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setCampaignOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveCampaign}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={instantOpen} onOpenChange={setInstantOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Send Instant Email</DialogTitle>
            <DialogDescription>
              Supports {"{name}"} {"{phone}"} {"{email}"} placeholders
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div>
              <Label>Subject</Label>
              <Input value={instSubject} onChange={(e) => setInstSubject(e.target.value)}/>
            </div>
            <div>
              <Label>Message</Label>
              <Textarea value={instMessage} onChange={(e) => setInstMessage(e.target.value)}/>
            </div>
            <div>
              <Label>Customers</Label>
              <div className="mt-1 max-h-40 space-y-2 overflow-auto rounded-[8px] border border-fx-border p-3">
                {recipientOptions.map((c) => (<label key={c.id} className="flex items-center gap-2 text-[13px]">
                    <Checkbox checked={selected.includes(c.id)} onCheckedChange={(v) => setSelected((prev) => v ? [...prev, c.id] : prev.filter((id) => id !== c.id))}/>
                    {c.name}
                    <span className="text-fx-muted">({c.email})</span>
                  </label>))}
              </div>
            </div>
            <div>
              <Label>Custom recipients (name, email, phone per line)</Label>
              <Textarea value={customRecipients} onChange={(e) => setCustomRecipients(e.target.value)} placeholder="Guest Buyer, guest@mail.com, 9000000000"/>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setInstantOpen(false)}>
              Cancel
            </Button>
            <Button onClick={sendInstant}>Send Instantly</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)} title="Delete campaign?" description="This removes the campaign from the demo store." onConfirm={() => deleteId && deleteCampaign(deleteId)}/>
    </div>);
}
