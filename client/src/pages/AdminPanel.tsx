import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Download, Edit2, Trash2, LogOut } from "lucide-react";

const LOGO_URL = "/manus-storage/contactify-logo_a5f180bc.png";

export default function AdminPanel() {
  const { user, loading, logout } = useAuth();
  const [, navigate] = useLocation();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [targetCount, setTargetCount] = useState(300);
  const [isUpdatingTarget, setIsUpdatingTarget] = useState(false);

  // Queries and mutations
  const { data: contacts, refetch: refetchContacts } =
    trpc.contacts.list.useQuery(undefined, {
      enabled: user?.role === "admin",
    });
  const { data: configData } = trpc.config.getTargetCount.useQuery();
  const updateMutation = trpc.contacts.update.useMutation();
  const deleteMutation = trpc.contacts.delete.useMutation();
  const setTargetMutation = trpc.config.setTargetCount.useMutation();
  const generateVCFMutation = trpc.contacts.generateVCF.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  // Update target count from config
  useEffect(() => {
    if (configData?.targetCount) {
      setTargetCount(configData.targetCount);
    }
  }, [configData]);

  const handleEdit = (id: number, name: string, phone: string) => {
    setEditingId(id);
    setEditName(name);
    setEditPhone(phone);
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    try {
      await updateMutation.mutateAsync({
        id: editingId,
        name: editName,
        phoneNumber: editPhone,
      });
      toast.success("Contact updated successfully");
      setEditingId(null);
      await refetchContacts();
    } catch (error) {
      toast.error("Failed to update contact");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this contact?")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Contact deleted successfully");
      await refetchContacts();
    } catch (error) {
      toast.error("Failed to delete contact");
    }
  };

  const handleUpdateTarget = async () => {
    setIsUpdatingTarget(true);
    try {
      await setTargetMutation.mutateAsync({ targetCount });
      toast.success("Target count updated");
    } catch (error) {
      toast.error("Failed to update target count");
    } finally {
      setIsUpdatingTarget(false);
    }
  };

  const handleDownloadVCF = async () => {
    try {
      const { vcfContent, filename } = await generateVCFMutation.mutateAsync();
      const element = document.createElement("a");
      element.setAttribute(
        "href",
        "data:text/vcard;charset=utf-8," + encodeURIComponent(vcfContent)
      );
      element.setAttribute("download", filename);
      element.style.display = "none";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast.success("VCF file downloaded successfully");
    } catch (error) {
      toast.error("Failed to generate VCF file");
    }
  };

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      navigate("/");
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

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
              CONTACTIFY Admin
            </h1>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="flex items-center gap-2"
          >
            <LogOut size={18} />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Configuration Section */}
        <section className="mb-8">
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur p-6">
            <h2 className="text-2xl font-bold mb-4">Configuration</h2>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Target Contact Count
                </label>
                <Input
                  type="number"
                  value={targetCount}
                  onChange={(e) => setTargetCount(parseInt(e.target.value) || 0)}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <Button
                onClick={handleUpdateTarget}
                disabled={isUpdatingTarget}
                className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
              >
                Update
              </Button>
            </div>
          </Card>
        </section>

        {/* Download VCF Section */}
        <section className="mb-8">
          <Button
            onClick={handleDownloadVCF}
            className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-lg"
          >
            <Download size={20} />
            Download VCF File
          </Button>
        </section>

        {/* Contacts Table */}
        <section>
          <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur overflow-hidden">
            <div className="p-6 border-b border-slate-700/50">
              <h2 className="text-2xl font-bold">
                All Contacts ({contacts?.length || 0})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700/50 hover:bg-transparent">
                    <TableHead className="text-slate-300">Name</TableHead>
                    <TableHead className="text-slate-300">Phone Number</TableHead>
                    <TableHead className="text-slate-300">Added</TableHead>
                    <TableHead className="text-slate-300 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contacts && contacts.length > 0 ? (
                    contacts.map((contact) => (
                      <TableRow
                        key={contact.id}
                        className="border-slate-700/50 hover:bg-slate-700/30"
                      >
                        <TableCell className="text-slate-200">{contact.name}</TableCell>
                        <TableCell className="text-slate-200">
                          {contact.phoneNumber}
                        </TableCell>
                        <TableCell className="text-slate-400 text-sm">
                          {new Date(contact.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleEdit(
                                  contact.id,
                                  contact.name,
                                  contact.phoneNumber
                                )
                              }
                              className="text-cyan-400 border-cyan-400/50 hover:bg-cyan-400/10"
                            >
                              <Edit2 size={16} />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(contact.id)}
                              className="text-red-400 border-red-400/50 hover:bg-red-400/10"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow className="border-slate-700/50">
                      <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                        No contacts yet
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </section>
      </main>

      {/* Edit Dialog */}
      <Dialog open={editingId !== null} onOpenChange={() => setEditingId(null)}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Contact</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Name
              </label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-slate-700/50 border-slate-600 text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Phone Number
              </label>
              <Input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="bg-slate-700/50 border-slate-600 text-white"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setEditingId(null)}
                className="border-slate-600"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveEdit}
                className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
