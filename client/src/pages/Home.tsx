import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { MessageCircle } from "lucide-react";

const LOGO_URL = "/manus-storage/contactify-logo_a5f180bc.png";
const WHATSAPP_GROUP = "https://chat.whatsapp.com/E6XkvRDLJa62gsFmc1v1Sx";

export default function Home() {
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: progressData, refetch: refetchProgress } =
    trpc.config.get.useQuery();
  const submitMutation = trpc.contacts.create.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !phoneNumber.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    // Validate phone number format (must start with + and contain 10-15 digits)
    const cleanPhone = phoneNumber.replace(/\s/g, "");
    if (!cleanPhone.startsWith("+") || !/^\+\d{10,15}$/.test(cleanPhone)) {
      toast.error("Please enter a valid phone number with country code (e.g., +234...)");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitMutation.mutateAsync({ name, phone: phoneNumber });
      toast.success("Contact added successfully!");
      setName("");
      setPhoneNumber("");
      await refetchProgress();
    } catch (error) {
      toast.error("Failed to add contact. Please try again.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const current = progressData?.currentCount ?? 0;
  const target = progressData?.targetCount ?? 300;
  const percentage = Math.min(100, Math.round((current / target) * 100));

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={LOGO_URL}
              alt="CONTACTIFY"
              className="w-10 h-10 rounded-lg"
            />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              CONTACTIFY
            </h1>
          </div>
          <a
            href={WHATSAPP_GROUP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors"
          >
            <MessageCircle size={18} />
            Join Group
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-20">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <div className="mb-8 flex justify-center">
            <img
              src={LOGO_URL}
              alt="CONTACTIFY Logo"
              className="w-32 h-32 rounded-2xl shadow-2xl"
            />
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Grow Your{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              WhatsApp Status
            </span>{" "}
            Views
          </h2>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Join an automated platform that secures your contact information.
            Connect with us through our WhatsApp Group for updates and file
            delivery.
          </p>
          <a
            href={WHATSAPP_GROUP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-500 hover:to-cyan-600 text-slate-900 rounded-xl font-bold text-lg transition-all transform hover:scale-105"
          >
            <MessageCircle size={24} />
            Join WhatsApp Group
          </a>
        </section>

        {/* Progress Section */}
        <section className="mb-20 max-w-md mx-auto">
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
              <h3 className="text-lg font-semibold text-slate-200">
                VCF Upload Progress
              </h3>
            </div>
            <div className="mb-4">
              <div className="text-4xl font-bold mb-2">
                <span className="text-cyan-400">{current}</span>
                <span className="text-slate-400 text-2xl"> / {target}</span>
              </div>
              <p className="text-slate-400">{percentage}% complete</p>
            </div>
            <Progress value={percentage} className="h-2" />
          </Card>
        </section>

        {/* Contact Form Section */}
        <section className="max-w-md mx-auto">
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur p-8">
            <h3 className="text-2xl font-bold mb-6 text-slate-100">
              Register Contact
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Name
                </label>
                <Input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Phone Number
                </label>
                <Input
                  type="tel"
                  placeholder="+2348134135799"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  disabled={isSubmitting}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-500"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Include country code (e.g. +234)
                </p>
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white font-bold py-2 rounded-lg transition-all"
              >
                {isSubmitting ? "Adding..." : "+ ADD CONTACT"}
              </Button>
            </form>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 mt-20 py-8 text-center text-slate-400">
        <p>
          © 2026 CONTACTIFY. Built with ❤️ by{" "}
          <span className="text-slate-300">Your Team</span>
        </p>
      </footer>
    </div>
  );
}
