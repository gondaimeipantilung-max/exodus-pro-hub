import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { store, useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { LogOut, User as UserIcon } from "lucide-react";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "Account — Exodus" }] }),
  component: AccountPage,
});

function AccountPage() {
  const session = useStore((s) => s.session);
  const user = useStore((s) => (s.session?.type === "user" ? s.users.find((u) => u.id === s.session!.id) : null));

  if (session?.type === "user" && user) {
    return (
      <div className="space-y-4 animate-fade-up">
        <div className="glass-strong rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl brand-gradient shadow-glow">
              <UserIcon className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-lg font-black">{user.name}</div>
              <div className="truncate text-xs text-muted-foreground">{user.email}</div>
            </div>
          </div>
          <Button variant="outline" className="mt-4 w-full" onClick={() => { store.logout(); toast.success("Signed out"); }}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>
      </div>
    );
  }

  return <AuthForm />;
}

function AuthForm() {
  const [tab, setTab] = useState("login");
  const [login, setLogin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({ name: "", email: "", password: "", whatsapp: "" });

  const submitLogin = () => {
    try { store.loginUser(login.email, login.password); toast.success("Welcome back"); }
    catch (e) { toast.error((e as Error).message); }
  };
  const submitSignup = () => {
    if (!signup.name || !signup.email || signup.password.length < 4) { toast.error("Fill all fields (min 4-char password)"); return; }
    try { store.registerUser(signup); toast.success("Account created"); }
    catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="mx-auto max-w-md animate-fade-up">
      <div className="glass-strong rounded-2xl p-5">
        <h1 className="font-display text-xl font-black">Welcome to Exodus</h1>
        <p className="text-xs text-muted-foreground">Sign in or create an account to track orders.</p>
        <Tabs value={tab} onValueChange={setTab} className="mt-4">
          <TabsList className="grid grid-cols-2 bg-surface">
            <TabsTrigger value="login">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Create Account</TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="space-y-3 pt-3">
            <Field label="Email"><Input type="email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} className="bg-surface" /></Field>
            <Field label="Password"><Input type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} className="bg-surface" /></Field>
            <Button onClick={submitLogin} className="w-full brand-gradient text-primary-foreground shadow-glow">Sign In</Button>
          </TabsContent>
          <TabsContent value="signup" className="space-y-3 pt-3">
            <Field label="Full Name"><Input value={signup.name} onChange={(e) => setSignup({ ...signup, name: e.target.value })} className="bg-surface" /></Field>
            <Field label="Email"><Input type="email" value={signup.email} onChange={(e) => setSignup({ ...signup, email: e.target.value })} className="bg-surface" /></Field>
            <Field label="WhatsApp (optional)"><Input value={signup.whatsapp} onChange={(e) => setSignup({ ...signup, whatsapp: e.target.value })} className="bg-surface" /></Field>
            <Field label="Password"><Input type="password" value={signup.password} onChange={(e) => setSignup({ ...signup, password: e.target.value })} className="bg-surface" /></Field>
            <Button onClick={submitSignup} className="w-full brand-gradient text-primary-foreground shadow-glow">Create Account</Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}
