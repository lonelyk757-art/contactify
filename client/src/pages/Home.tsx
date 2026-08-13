import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ContactifyLogo } from "@/components/ContactifyLogo";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowUpRight, CheckCircle2, MessageCircle, Sparkles, Users } from "lucide-react";

const WHATSAPP_GROUP = "https://chat.whatsapp.com/CxlTaR44h27Aq6Pxdtu6xt?s=cl&p=a&ilr=0";

export default function Home() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: progressData, refetch: refetchProgress } = trpc.config.get.useQuery(undefined, {
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
  });
  const submitMutation = trpc.contacts.create.useMutation();
  const whatsappGroup = progressData?.whatsappLink || WHATSAPP_GROUP;
  const current = progressData?.currentCount ?? 0;
  const target = progressData?.targetCount ?? 300;
  const percentage = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/[\s()-]/g, "");
    if (!cleanName || !cleanPhone) {
      toast.error("Please complete your name and phone number");
      return;
    }
    if (!/^\+\d{10,15}$/.test(cleanPhone)) {
      toast.error("Use a valid phone number with country code, for example +2348134135799");
      return;
    }
    setIsSubmitting(true);
    try {
      await submitMutation.mutateAsync({ name: cleanName, phone: cleanPhone });
      toast.success("Your contact was added successfully");
      setName("");
      setPhone("");
      await refetchProgress();
    } catch (error) {
      console.error("[CONTACTIFY] contact submission failed", error);
      toast.error("We could not save your contact. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070b18] text-white">
      <div className="motion-stage" aria-hidden="true"><div className="motion-grid" /><div className="motion-orbit motion-orbit-one" /><div className="motion-orbit motion-orbit-two" /></div>
      <header className="relative z-20 border-b border-white/10 bg-[#070b18]/75 backdrop-blur-xl">
        <div className="container flex items-center justify-between py-4">
          <a href="/" className="flex items-center gap-3" aria-label="CONTACTIFY home"><ContactifyLogo size="sm" /><div><p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-cyan-300">The contact layer</p><span className="text-xl font-black tracking-tight">CONTACTIFY</span></div></a>
          <a href={whatsappGroup} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-300/10 px-4 py-2 text-sm font-bold text-emerald-200 transition hover:-translate-y-0.5 hover:bg-emerald-300/20"><MessageCircle size={17} /> <span className="hidden sm:inline">Join WhatsApp</span><ArrowUpRight size={15} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></a>
        </div>
      </header>

      <main className="relative z-10 container pb-20 pt-12 md:pt-20">
        <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200"><Sparkles size={14} /> Simple. Secure. Connected.</div>
            <h1 className="max-w-4xl text-5xl font-black leading-[0.98] tracking-[-0.05em] text-white sm:text-6xl lg:text-8xl">Turn every connection into a <span className="hero-gradient">network.</span></h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300 md:text-xl">CONTACTIFY is a clean, focused way to collect trusted contacts and move them into one portable VCF file—without the clutter.</p>
            <div className="mt-8 flex flex-wrap gap-3"><a href="#register"><Button className="h-12 rounded-full bg-cyan-300 px-6 font-bold text-slate-950 hover:bg-cyan-200">Add your contact <ArrowUpRight size={17} /></Button></a><a href={whatsappGroup} target="_blank" rel="noopener noreferrer"><Button variant="outline" className="h-12 rounded-full border-white/15 bg-white/5 px-6 text-white hover:bg-white/10"><MessageCircle size={17} /> Join the group</Button></a></div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-400"><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-300" /> Country-code validation</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-300" /> Portable VCF export</span><span className="inline-flex items-center gap-2"><CheckCircle2 size={16} className="text-cyan-300" /> Supabase-backed</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:ml-auto">
            <div className="glass-panel relative overflow-hidden rounded-[2rem] p-6 shadow-2xl shadow-cyan-950/40 md:p-8">
              <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-400/20 blur-3xl" />
              <div className="relative flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">Live network pulse</p><p className="mt-2 text-3xl font-black">{current} <span className="text-lg text-slate-500">/ {target}</span></p></div><div className="grid h-14 w-14 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200"><Users size={24} /></div></div>
              <div className="relative mt-8"><div className="mb-3 flex items-center justify-between text-sm"><span className="text-slate-400">Collection progress</span><span className="font-semibold text-cyan-200">{percentage}%</span></div><Progress value={percentage} className="h-2 bg-white/10" /></div>
              <div className="relative mt-8 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-xs text-slate-500">Goal</p><p className="mt-1 text-lg font-bold text-white">{target} contacts</p></div><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-xs text-slate-500">Output</p><p className="mt-1 text-lg font-bold text-white">.VCF ready</p></div></div>
              <div className="relative mt-8 flex items-center gap-3 rounded-2xl border border-cyan-300/15 bg-cyan-300/5 p-4 text-sm text-slate-300"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-300" /> Your network is moving forward.
              </div>
            </div>
          </div>
        </section>

        <section className="mt-20 grid gap-6 lg:grid-cols-[0.75fr_1.25fr]" id="register">
          <div className="glass-panel rounded-[2rem] p-7 md:p-9"><div className="mb-6 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">01</span><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300">Add your details</p><h2 className="text-2xl font-bold">Join the network</h2></div></div><p className="mb-7 leading-7 text-slate-400">Enter your name and phone number with country code. Your details are collected only for the CONTACTIFY VCF network.</p><form onSubmit={handleSubmit} className="space-y-4"><div><label className="mb-2 block text-sm font-medium text-slate-300" htmlFor="contact-name">Full name</label><Input id="contact-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Lonely K" disabled={isSubmitting} className="h-12 border-white/10 bg-white/5 text-white placeholder:text-slate-600" /></div><div><label className="mb-2 block text-sm font-medium text-slate-300" htmlFor="contact-phone">Phone number</label><Input id="contact-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+2348134135799" disabled={isSubmitting} className="h-12 border-white/10 bg-white/5 text-white placeholder:text-slate-600" /><p className="mt-2 text-xs text-slate-500">Use + followed by 10–15 digits.</p></div><Button type="submit" disabled={isSubmitting} className="h-12 w-full rounded-xl bg-white font-bold text-slate-950 hover:bg-cyan-50">{isSubmitting ? "Saving contact…" : "Add contact"}<ArrowUpRight size={17} /></Button></form></div>
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-cyan-300/15 via-slate-950/60 to-purple-500/15 p-7 md:p-9"><div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-purple-400/20 blur-3xl" /><div className="relative flex h-full flex-col justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-purple-200">02 · Stay connected</p><h2 className="mt-3 max-w-lg text-3xl font-black tracking-tight md:text-5xl">One clean list. One portable file.</h2><p className="mt-5 max-w-xl leading-7 text-slate-300">Join the WhatsApp group for updates and keep your contact network ready wherever the next conversation happens.</p></div><div className="relative mt-12 flex flex-wrap items-center gap-3"><a href={whatsappGroup} target="_blank" rel="noopener noreferrer"><Button className="rounded-full bg-emerald-300 font-bold text-slate-950 hover:bg-emerald-200"><MessageCircle size={17} /> Join WhatsApp group</Button></a><span className="text-sm text-slate-500">Fast, focused, and ready to move.</span></div></div></div>
        </section>

        {progressData?.sponsorEnabled && progressData.sponsorLink && (
          <section className="mt-12" aria-label="Sponsored partner">
            <a href={progressData.sponsorLink} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-[2rem] border border-purple-300/20 bg-gradient-to-r from-purple-500/10 via-slate-950/80 to-cyan-300/10 p-6 transition hover:-translate-y-0.5 hover:border-purple-300/40 md:p-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="max-w-3xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-300/20 bg-purple-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-purple-200"><span className="h-1.5 w-1.5 rounded-full bg-purple-300" /> {progressData.sponsorBadge}</div>
                  <h2 className="text-2xl font-black tracking-tight text-white md:text-3xl">{progressData.sponsorTitle}</h2>
                  <p className="mt-2 leading-7 text-slate-300">{progressData.sponsorText}</p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 font-bold text-slate-950 transition group-hover:bg-purple-100">Learn more <ArrowUpRight size={17} /></span>
              </div>
            </a>
          </section>
        )}
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-slate-950/40 py-8"><div className="container flex flex-col items-center justify-between gap-3 text-sm text-slate-500 sm:flex-row"><p>© 2026 CONTACTIFY. Built by <span className="font-semibold text-slate-300">LONELY</span>.</p><p className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Contact network active</p></div></footer>
    </div>
  );
}
