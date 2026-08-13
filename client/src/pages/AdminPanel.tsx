import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContactifyLogo } from "@/components/ContactifyLogo";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Download, Edit2, Eye, EyeOff, LogIn, LogOut, Megaphone, ShieldCheck, Trash2, ShieldAlert, Activity, UserCheck } from "lucide-react";


export default function AdminPanel() {
  const { user, loading, logout } = useAuth();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [targetCount, setTargetCount] = useState(300);
  const [whatsappLink, setWhatsappLink] = useState("");
  const [isUpdatingTarget, setIsUpdatingTarget] = useState(false);
  const [isUpdatingWhatsapp, setIsUpdatingWhatsapp] = useState(false);
  const [sponsorEnabled, setSponsorEnabled] = useState(false);
  const [sponsorTitle, setSponsorTitle] = useState("Featured Partner");
  const [sponsorText, setSponsorText] = useState("Promote your brand here and reach thousands of active networkers.");
  const [sponsorLink, setSponsorLink] = useState("https://chat.whatsapp.com/CxlTaR44h27Aq6Pxdtu6xt?s=cl&p=a&ilr=0");
  const [sponsorBadge, setSponsorBadge] = useState("Sponsored");
  const [isUpdatingSponsor, setIsUpdatingSponsor] = useState(false);

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      setPassword("");
      toast.success("Admin access granted");
    },
    onError: () => toast.error("Incorrect admin password"),
  });
  const { data: contacts, isLoading: isContactsLoading, refetch: refetchContacts } = trpc.contacts.list.useQuery(undefined, {
    enabled: user?.role === "admin",
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });
  const { data: securityAnalytics, isLoading: isSecurityLoading, refetch: refetchSecurity } = trpc.security.analytics.useQuery(undefined, {
    enabled: user?.role === "admin",
    refetchInterval: 10000,
    refetchOnWindowFocus: true,
  });
  const { data: configData, isLoading: isConfigLoading } = trpc.config.get.useQuery(undefined, {
    enabled: user?.role === "admin",
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });
  const updateMutation = trpc.contacts.update.useMutation();
  const deleteMutation = trpc.contacts.delete.useMutation();
  const setTargetMutation = trpc.config.setTarget.useMutation();
  const setWhatsappLinkMutation = trpc.config.setWhatsappLink.useMutation();
  const setSponsorConfigMutation = trpc.config.setSponsorConfig.useMutation();
  const generateVCFMutation = trpc.vcf.generate.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();

  useEffect(() => {
    if (!loading && user && user.role !== "admin") {
      navigate("/");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (configData?.targetCount) setTargetCount(configData.targetCount);
    if (configData?.whatsappLink) setWhatsappLink(configData.whatsappLink);
    if (typeof configData?.sponsorEnabled === "boolean") setSponsorEnabled(configData.sponsorEnabled);
    if (configData?.sponsorTitle) setSponsorTitle(configData.sponsorTitle);
    if (configData?.sponsorText) setSponsorText(configData.sponsorText);
    if (configData?.sponsorLink) setSponsorLink(configData.sponsorLink);
    if (configData?.sponsorBadge) setSponsorBadge(configData.sponsorBadge);
  }, [configData]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!password.trim()) {
      toast.error("Enter the admin password");
      return;
    }
    await loginMutation.mutateAsync({ password });
  };

  const handleEdit = (id: number, name: string, phone: string) => {
    setEditingId(id);
    setEditName(name);
    setEditPhone(phone);
  };

  const handleSaveEdit = async () => {
    if (editingId === null) return;
    try {
      await updateMutation.mutateAsync({ id: editingId, name: editName.trim(), phone: editPhone.trim() });
      toast.success("Contact updated successfully");
      setEditingId(null);
      await refetchContacts();
    } catch {
      toast.error("Failed to update contact");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this contact permanently?")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Contact deleted successfully");
      await refetchContacts();
    } catch {
      toast.error("Failed to delete contact");
    }
  };

  const handleUpdateTarget = async () => {
    setIsUpdatingTarget(true);
    try {
      await setTargetMutation.mutateAsync({ targetCount });
      toast.success("Target count updated");
      await utils.config.get.invalidate();
    } catch {
      toast.error("Failed to update target count");
    } finally {
      setIsUpdatingTarget(false);
    }
  };

  const handleUpdateWhatsapp = async () => {
    const trimmedLink = whatsappLink.trim();
    if (!trimmedLink.startsWith("https://chat.whatsapp.com/")) {
      toast.error("Use a valid WhatsApp invite link");
      return;
    }
    setIsUpdatingWhatsapp(true);
    try {
      await setWhatsappLinkMutation.mutateAsync({ whatsappLink: trimmedLink });
      toast.success("WhatsApp group link updated");
      await utils.config.get.invalidate();
    } catch {
      toast.error("Failed to update WhatsApp group link");
    } finally {
      setIsUpdatingWhatsapp(false);
    }
  };

  const handleUpdateSponsor = async () => {
    const trimmedTitle = sponsorTitle.trim();
    const trimmedText = sponsorText.trim();
    const trimmedLink = sponsorLink.trim();
    const trimmedBadge = sponsorBadge.trim();
    if (!trimmedTitle || !trimmedText || !trimmedBadge) {
      toast.error("Complete all sponsor fields");
      return;
    }
    try {
      new URL(trimmedLink);
    } catch {
      toast.error("Enter a valid sponsor link");
      return;
    }
    setIsUpdatingSponsor(true);
    try {
      await setSponsorConfigMutation.mutateAsync({
        sponsorEnabled,
        sponsorTitle: trimmedTitle,
        sponsorText: trimmedText,
        sponsorLink: trimmedLink,
        sponsorBadge: trimmedBadge,
      });
      toast.success(sponsorEnabled ? "Sponsored partner enabled" : "Sponsored partner saved and hidden");
      await utils.config.get.invalidate();
    } catch {
      toast.error("Failed to save sponsored partner settings");
    } finally {
      setIsUpdatingSponsor(false);
    }
  };

  const handleDownloadVCF = async () => {
    try {
      const { vcfText, filename } = await generateVCFMutation.mutateAsync();
      const element = document.createElement("a");
      element.href = "data:text/vcard;charset=utf-8," + encodeURIComponent(vcfText);
      element.download = filename;
      element.style.display = "none";
      document.body.appendChild(element);
      element.click();
      element.remove();
      toast.success("VCF file downloaded");
    } catch {
      toast.error("Failed to generate VCF file");
    }
  };

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      await logout();
      toast.success("You have been logged out");
      navigate("/");
    } catch {
      toast.error("Logout could not be completed");
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#070b18] grid place-items-center text-slate-300">Loading secure workspace…</div>;
  }

  if (!user) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#070b18] text-white grid place-items-center px-4">
        <div className="motion-stage" aria-hidden="true"><div className="motion-grid" /><div className="motion-orbit" /></div>
        <Card className="relative z-10 w-full max-w-md border-white/10 bg-slate-950/75 p-8 text-white shadow-2xl shadow-cyan-950/30 backdrop-blur-xl">
          <div className="mb-8 flex items-center gap-4">
            <ContactifyLogo size="lg" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">Private workspace</p>
              <h1 className="mt-1 text-2xl font-black tracking-tight">CONTACTIFY Admin</h1>
            </div>
          </div>
          <div className="mb-6 rounded-2xl border border-cyan-400/15 bg-cyan-400/5 p-4 text-sm text-slate-300">
            <div className="mb-2 flex items-center gap-2 font-semibold text-cyan-200"><ShieldCheck size={17} /> Owner access only</div>
            Enter the admin password to manage contacts, target progress, and VCF exports.
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block text-sm font-medium text-slate-300" htmlFor="admin-password">Admin password</label>
            <div className="relative">
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                className="h-12 border-white/10 bg-white/5 pr-12 text-white placeholder:text-slate-500"
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <Button type="submit" disabled={loginMutation.isPending} className="h-12 w-full bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">
              <LogIn size={17} /> {loginMutation.isPending ? "Checking…" : "Enter workspace"}
            </Button>
          </form>
          <button onClick={() => navigate("/")} className="mt-5 w-full text-center text-sm text-slate-500 hover:text-cyan-300">Back to CONTACTIFY</button>
        </Card>
      </div>
    );
  }

  if (user.role !== "admin") return null;

  return (
    <DashboardLayout>
      <div className="relative min-h-screen overflow-hidden bg-[#070b18] text-white">
      <div className="motion-stage" aria-hidden="true"><div className="motion-grid" /><div className="motion-orbit" /></div>
      <header className="relative z-10 border-b border-white/10 bg-slate-950/55 backdrop-blur-xl">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3"><ContactifyLogo size="sm" /><div><p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-cyan-300">CONTACTIFY</p><h1 className="text-lg font-bold">Control room</h1></div></div>
          <Button onClick={handleLogout} variant="outline" className="border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"><LogOut size={17} /> Logout</Button>
        </div>
      </header>
      <main className="relative z-10 container py-8 md:py-12">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-sm font-semibold uppercase tracking-[0.26em] text-cyan-300">Owner dashboard</p><h2 className="mt-2 text-4xl font-black tracking-tight">Operate your contact network.</h2><p className="mt-2 max-w-2xl text-slate-400">Manage submissions, tune your target, and export a clean VCF file from one secure workspace.</p></div><div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300"><span className="text-cyan-300">{contacts?.length || 0}</span> contacts collected</div></div>
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-6">
            <Card className="border-white/10 bg-slate-950/65 p-6 text-white backdrop-blur-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-300">Progress target</p>
              {isConfigLoading ? (
                <div className="mt-4 space-y-3" aria-label="Loading progress settings">
                  <Skeleton className="h-14 w-full bg-white/10" />
                  <Skeleton className="h-4 w-3/4 bg-white/10" />
                </div>
              ) : (
                <>
                  <div className="mt-4 flex items-end gap-2"><Input type="number" min={1} value={targetCount} onChange={(event) => setTargetCount(Number(event.target.value) || 1)} className="h-14 border-white/10 bg-white/5 text-2xl font-bold text-white" /><Button onClick={handleUpdateTarget} disabled={isUpdatingTarget} className="h-14 bg-cyan-300 px-5 font-bold text-slate-950 hover:bg-cyan-200">{isUpdatingTarget ? "Saving…" : "Save"}</Button></div>
                  <p className="mt-3 text-sm text-slate-500">The public progress meter is currently {configData?.currentCount || contacts?.length || 0} / {targetCount}.</p>
                </>
              )}
            </Card>
            <Card className="border-white/10 bg-slate-950/65 p-6 text-white backdrop-blur-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-300">Public settings</p>
              <h3 className="mt-2 text-2xl font-bold">WhatsApp group link</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">Change the invite destination used by every public Join WhatsApp button.</p>
              <div className="mt-4 space-y-3">
                <Input value={whatsappLink} onChange={(event) => setWhatsappLink(event.target.value)} placeholder="https://chat.whatsapp.com/..." className="h-12 border-white/10 bg-white/5 text-white placeholder:text-slate-600" aria-label="WhatsApp group invite link" />
                <Button onClick={handleUpdateWhatsapp} disabled={isUpdatingWhatsapp || !whatsappLink.trim()} className="h-11 w-full bg-emerald-300 font-bold text-slate-950 hover:bg-emerald-200">{isUpdatingWhatsapp ? "Saving link…" : "Save WhatsApp link"}</Button>
              </div>
            </Card>
            <Card className="border-white/10 bg-slate-950/65 p-6 text-white backdrop-blur-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.22em] text-purple-200">Monetization</p>
                  <h3 className="mt-2 flex items-center gap-2 text-2xl font-bold"><Megaphone size={21} className="text-purple-300" /> Sponsored partner</h3>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-300">
                  <input type="checkbox" checked={sponsorEnabled} onChange={(event) => setSponsorEnabled(event.target.checked)} className="h-4 w-4 accent-cyan-300" />
                  Show publicly
                </label>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-400">Sell one clean sponsor placement without interrupting the contact form. It appears below the network section when enabled.</p>
              <div className="mt-4 space-y-3">
                <Input value={sponsorBadge} onChange={(event) => setSponsorBadge(event.target.value)} placeholder="Sponsored" className="h-11 border-white/10 bg-white/5 text-white placeholder:text-slate-600" aria-label="Sponsor badge" />
                <Input value={sponsorTitle} onChange={(event) => setSponsorTitle(event.target.value)} placeholder="Partner name or headline" className="h-11 border-white/10 bg-white/5 text-white placeholder:text-slate-600" aria-label="Sponsor title" />
                <Input value={sponsorText} onChange={(event) => setSponsorText(event.target.value)} placeholder="Short sponsor message" className="h-11 border-white/10 bg-white/5 text-white placeholder:text-slate-600" aria-label="Sponsor text" />
                <Input value={sponsorLink} onChange={(event) => setSponsorLink(event.target.value)} placeholder="https://partner.example" className="h-11 border-white/10 bg-white/5 text-white placeholder:text-slate-600" aria-label="Sponsor link" />
                <Button onClick={handleUpdateSponsor} disabled={isUpdatingSponsor} className="h-11 w-full bg-purple-300 font-bold text-slate-950 hover:bg-purple-200">{isUpdatingSponsor ? "Saving sponsor…" : "Save sponsor settings"}</Button>
              </div>
            </Card>
            <Card className="border-white/10 bg-gradient-to-br from-cyan-400/15 to-purple-500/15 p-6 text-white backdrop-blur-xl"><p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-200">Export center</p><h3 className="mt-2 text-2xl font-bold">Ready to move your contacts?</h3><p className="mt-2 text-sm leading-6 text-slate-300">Generate a standards-compliant VCF file from the current Supabase contact list.</p><Button onClick={handleDownloadVCF} className="mt-5 bg-white font-bold text-slate-950 hover:bg-cyan-50"><Download size={17} /> Download VCF file</Button></Card>
            <Card className="border-white/10 bg-slate-950/65 p-6 text-white backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.22em] text-rose-300">Security & Threat Monitor</p>
                  <h3 className="mt-1 text-2xl font-bold flex items-center gap-2"><ShieldAlert size={22} className="text-rose-400" /> Visitor Analytics</h3>
                </div>
                <div className="rounded-full bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-300 border border-rose-500/20">
                  {securityAnalytics?.suspiciousCount || 0} Threats Flagged
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-400">Privacy-compliant tracking logs visitor access, masked IPs, browser agents, and suspicious automated activity.</p>
              
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Total Visits</p>
                  <p className="mt-1 text-3xl font-black text-cyan-300">{securityAnalytics?.totalVisits || 0}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-wider text-slate-400">Suspicious Scans</p>
                  <p className="mt-1 text-3xl font-black text-rose-400">{securityAnalytics?.suspiciousCount || 0}</p>
                </div>
              </div>

              <div className="mt-6">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Recent Visitor Log (Masked IPs)</p>
                <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                  {isSecurityLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-12 w-full bg-white/10" />
                      <Skeleton className="h-12 w-full bg-white/10" />
                    </div>
                  ) : securityAnalytics?.recentVisits && securityAnalytics.recentVisits.length > 0 ? (
                    securityAnalytics.recentVisits.map((visit) => (
                      <div key={visit.id} className={`flex items-center justify-between rounded-xl border p-3 text-xs ${visit.isSuspicious ? 'border-rose-500/30 bg-rose-500/10' : 'border-white/10 bg-white/5'}`}>
                        <div>
                          <div className="font-mono font-bold text-cyan-200">{visit.ipMasked} <span className="font-normal text-slate-400">on {visit.path}</span></div>
                          <div className="mt-1 text-slate-400 truncate max-w-[200px] md:max-w-[280px]" title={visit.userAgent}>{visit.userAgent}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-slate-500">{new Date(visit.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          {visit.isSuspicious ? (
                            <span className="mt-1 inline-block rounded bg-rose-500/20 px-1.5 py-0.5 font-bold text-rose-300">Suspicious</span>
                          ) : (
                            <span className="mt-1 inline-block rounded bg-emerald-500/20 px-1.5 py-0.5 font-semibold text-emerald-300">Normal</span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-6 text-sm text-slate-500">No recent visitor records found.</p>
                  )}
                </div>
              </div>
            </Card>
          </div>
          <Card className="overflow-hidden border-white/10 bg-slate-950/65 text-white backdrop-blur-xl">
            <div className="border-b border-white/10 p-6"><p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-300">Contact registry</p><h3 className="mt-1 text-2xl font-bold">All submissions <span className="text-slate-500">({contacts?.length || 0})</span></h3></div>
            <div className="overflow-x-auto"><Table><TableHeader><TableRow className="border-white/10 hover:bg-transparent"><TableHead className="text-slate-400">Name</TableHead><TableHead className="text-slate-400">Phone</TableHead><TableHead className="text-slate-400">Added</TableHead><TableHead className="text-right text-slate-400">Actions</TableHead></TableRow></TableHeader>
              <TableBody>
                {isContactsLoading ? Array.from({ length: 4 }).map((_, index) => (
                  <TableRow key={`contact-skeleton-${index}`} className="border-white/10">
                    <TableCell><Skeleton className="h-4 w-32 bg-white/10" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-28 bg-white/10" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-20 bg-white/10" /></TableCell>
                    <TableCell><Skeleton className="ml-auto h-8 w-16 bg-white/10" /></TableCell>
                  </TableRow>
                )) : contacts && contacts.length > 0 ? contacts.map((contact) => (
                  <TableRow key={contact.id} className="border-white/10 hover:bg-white/5"><TableCell className="font-medium text-slate-200">{contact.name}</TableCell><TableCell className="text-slate-300">{contact.phone}</TableCell><TableCell className="text-sm text-slate-500">{contact.created_at ? new Date(contact.created_at).toLocaleDateString() : "—"}</TableCell><TableCell><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => handleEdit(contact.id, contact.name, contact.phone)} className="border-cyan-400/30 bg-transparent text-cyan-300 hover:bg-cyan-400/10"><Edit2 size={15} /></Button><Button size="sm" variant="outline" onClick={() => handleDelete(contact.id)} className="border-red-400/30 bg-transparent text-red-300 hover:bg-red-400/10"><Trash2 size={15} /></Button></div></TableCell></TableRow>
                )) : <TableRow className="border-white/10"><TableCell colSpan={4} className="py-12 text-center text-slate-500">No contacts yet.</TableCell></TableRow>}
              </TableBody>
            </Table></div>
          </Card>
        </div>
        <p className="mt-10 text-center text-sm text-slate-600">Built by <span className="font-semibold text-slate-400">LONELY</span></p>
      </main>
      <Dialog open={editingId !== null} onOpenChange={() => setEditingId(null)}><DialogContent className="border-white/10 bg-slate-950 text-white"><DialogHeader><DialogTitle className="text-white">Edit contact</DialogTitle></DialogHeader><div className="space-y-4"><Input value={editName} onChange={(event) => setEditName(event.target.value)} className="border-white/10 bg-white/5 text-white" placeholder="Name" /><Input value={editPhone} onChange={(event) => setEditPhone(event.target.value)} className="border-white/10 bg-white/5 text-white" placeholder="Phone with country code" /><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setEditingId(null)} className="border-white/10">Cancel</Button><Button onClick={handleSaveEdit} className="bg-cyan-300 font-bold text-slate-950 hover:bg-cyan-200">Save changes</Button></div></div></DialogContent></Dialog>
      </div>
    </DashboardLayout>
  );
}
