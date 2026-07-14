import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your account — InterviewAI" },
      { name: "description", content: "Create an InterviewAI account to start practicing interviews with adaptive AI." },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const [loading, setLoading] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast("Auth is coming in the next phase.", { description: "Frontend shell is ready." });
    }, 600);
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <main className="order-2 flex items-center justify-center p-6 md:p-12 lg:order-1">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl">Create your account</h1>
          <p className="mt-2 text-sm text-muted-foreground">Two minutes to your first mock interview.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" placeholder="Ada Lovelace" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@company.com" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="At least 8 characters" required minLength={8} />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating…" : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-foreground underline underline-offset-4">Sign in</Link>
          </p>
        </div>
      </main>

      <aside className="relative order-1 hidden overflow-hidden bg-secondary/60 p-12 lg:order-2 lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-xl">InterviewAI</span>
        </Link>
        <div className="max-w-md">
          <p className="font-display text-4xl leading-tight">
            Practice quietly. Show up <em className="italic text-accent">loud</em>.
          </p>
          <p className="mt-6 text-sm text-muted-foreground">A workspace for the interview you actually want.</p>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} InterviewAI</p>
      </aside>
    </div>
  );
}