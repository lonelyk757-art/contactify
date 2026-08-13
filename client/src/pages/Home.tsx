import { useEffect, useState } from "react";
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
  const logVisitMutation = trpc.security.logVisit.useMutation();

  useEffect(() => {
    logVisitMutation.mutateAsync({ path: "/" }).catch(() => {});
  }, []);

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
      <div className="motion-stage" aria-hidden="true">
        <div className="motion-grid" />
        <div className="motion-orbit" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-slate-950/55 backdrop-blur-xl">
        <div className="container flex h-20 items-center justify-between">
          <div className="flex items-center gap-3">
            <ContactifyLogo size="md" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-cyan-300">VCF Network</p>
              <h1 className="text-xl font-black tracking-tight">CONTACTIFY</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={whatsappGroup}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-300"
            >
              <MessageCircle size={18} /> Join WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main className="relative z-10 container py-12 md:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1.5 text-xs font-semibold text-cyan-300 shadow-inner">
            <Sparkles size={14} /> Professional VCF Contact Collection Platform
          </div>
          <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl lg:text-7xl">
            Expand your network with <span className="bg-gradient-to-r from-cyan-300 via-teal-300 to-indigo-400 bg-clip-text text-transparent">instant VCF sync</span>.
          </h2>
          <p className="mt-6 text-lg text-slate-300 sm:text-xl">
            Submit your contact details to join our community directory, unlock group updates, and download the master VCF file instantly.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-8 lg:grid-cols-2">
          <Card className="relative overflow-hidden border-white/10 bg-slate-950/70 p-8 text-white shadow-2xl shadow-cyan-950/40 backdrop-blur-2xl">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" aria-hidden="true" />
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">Fast submission</p>
              <h3 className="mt-1 text-2xl font-black tracking-tight">Add your contact</h3>
              <p className="mt-2 text-sm text-slate-400">Your details are saved instantly to our Supabase database.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300" htmlFor="name">Full name</label>
                <Input
                  id="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Alex Johnson"
                  className="mt-2 h-12 border-white/10 bg-white/5 text-white placeholder:text-slate-600 focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300" htmlFor="phone">Phone number (with country code)</label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="e.g. +2348134135799"
                  className="mt-2 h-12 border-white/10 bg-white/5 text-white placeholder:text-slate-600 focus:border-cyan-400"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-14 w-full bg-gradient-to-r from-cyan-300 to-teal-300 font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:from-cyan-200 hover:to-teal-200"
              >
                {isSubmitting ? "Submitting contact..." : "Submit to directory"}
              </Button>
            </form>
          </Card>

          <div className="flex flex-col justify-between space-y-8">
            <Card className="border-white/10 bg-slate-950/70 p-8 text-white shadow-2xl backdrop-blur-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">Network growth</p>
                  <h3 className="mt-1 text-2xl font-black tracking-tight">Target progress</h3>
                </div>
                <div className="rounded-full bg-cyan-400/10 p-3 text-cyan-300 border border-cyan-400/20">
                  <Users size={22} />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex justify-between text-sm font-semibold">
                  <span className="text-slate-300">{current} collected</span>
                  <span className="text-cyan-300">{target} target</span>
                </div>
                <Progress value={percentage} className="h-3 bg-white/10 [&>div]:bg-gradient-to-r [&>div]:from-cyan-300 [&>div]:to-teal-300" />
                <p className="text-xs text-slate-400">
                  {percentage}% of the community network goal completed. Submit your contact to increase the count.
                </p>
              </div>
            </Card>

            <Card className="border-white/10 bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-transparent p-8 text-white backdrop-blur-2xl">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-emerald-500/10 p-3 text-emerald-300 border border-emerald-500/20">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h4 className="text-lg font-bold">WhatsApp Community</h4>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    Connect with fellow networkers, get notified when the master VCF file drops, and participate in weekly group contacts exchange.
                  </p>
                  <a
                    href={whatsappGroup}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-cyan-300 hover:text-cyan-200"
                  >
                    Open WhatsApp group <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            </Card>

            {progressData?.sponsorEnabled && (
              <Card className="border-purple-500/30 bg-purple-950/30 p-6 text-white backdrop-blur-2xl">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-purple-500/20 px-3 py-1 text-xs font-bold text-purple-300 border border-purple-500/30">
                    {progressData.sponsorBadge || "Sponsored"}
                  </span>
                  <ArrowUpRight size={16} className="text-purple-300" />
                </div>
                <h4 className="mt-3 text-lg font-bold">{progressData.sponsorTitle}</h4>
                <p className="mt-1 text-sm text-slate-300">{progressData.sponsorText}</p>
                <a
                  href={progressData.sponsorLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 hover:text-purple-200"
                >
                  Visit partner offer <ArrowUpRight size={14} />
                </a>
              </Card>
            )}
          </div>
        </div>

        <footer className="mt-20 border-t border-white/10 pt-8 text-center text-sm text-slate-500">
          <p>CONTACTIFY VCF Platform &bull; Built by <span className="font-semibold text-slate-400">LONELY</span></p>
        </footer>
      </main>
    </div>
  );
}
