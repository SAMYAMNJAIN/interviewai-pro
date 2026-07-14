import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — InterviewAI" },
      { name: "description", content: "Sign in to InterviewAI to continue your interview practice." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [loading, setLoading] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Backend wiring lands in a later phase.
    setTimeout(() => {
      setLoading(false);
      toast("Auth is coming in the next phase.", { description: "Frontend shell is ready." });
    }, 600);
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Editorial left panel */}
      <aside className="relative hidden overflow-hidden bg-secondary/60 lg:flex lg:flex-col lg:justify-between p-12">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-display text-xl">InterviewAI</span>
        </Link>
        <div className="max-w-md">
          <p className="font-display text-4xl leading-tight">
            "The habit of practice is what turns nerves into <em className="text-accent italic">signal</em>."
          </p>
          <p className="mt-6 text-sm text-muted-foreground">On preparing with intent — Vol. I</p>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} InterviewAI</p>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to continue your practice.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@company.com" required />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/login" className="text-xs text-muted-foreground hover:text-foreground">Forgot?</Link>
              </div>
              <Input id="password" type="password" placeholder="••••••••" required />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here?{" "}
            <Link to="/register" className="text-foreground underline underline-offset-4">Create an account</Link>
          </p>
        </div>
      </main>
    </div>
  );
}