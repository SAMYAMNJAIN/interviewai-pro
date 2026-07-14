import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { MarketingLayout } from "@/components/layout/marketing-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  Sparkles,
  MessageSquare,
  Code2,
  FileText,
  Mic,
  BarChart3,
  ShieldCheck,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

const features = [
  { icon: MessageSquare, title: "Adaptive AI interviews", body: "HR, behavioral, technical, and system design — questions adapt to your answers in real time." },
  { icon: Code2, title: "Realistic coding IDE", body: "Monaco editor, hidden test cases, execution time and memory, plus AI code review." },
  { icon: FileText, title: "Resume ATS grading", body: "Upload a PDF, get an ATS score, missing keywords, and concrete rewrites." },
  { icon: Mic, title: "Voice & video practice", body: "Speech-to-text, text-to-speech, webcam recording, and replays for self-review." },
  { icon: BarChart3, title: "Progress analytics", body: "Strong skills, weak topics, streaks, and a personalized learning roadmap." },
  { icon: ShieldCheck, title: "Enterprise-ready", body: "JWT auth, RBAC, audit logs, and admin tooling built in from day one." },
];

function Landing() {
  return (
    <MarketingLayout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-70 [background:radial-gradient(70%_50%_at_50%_0%,color-mix(in_oklab,var(--accent)_18%,transparent)_0%,transparent_70%)]" />
        <div className="mx-auto max-w-5xl px-6 pt-24 pb-20 text-center md:pt-32 md:pb-28">
          <Badge variant="secondary" className="mb-6 rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs font-normal text-muted-foreground">
            <Sparkles className="mr-1.5 h-3 w-3" />
            Now in preview — Phase 1
          </Badge>
          <h1 className="font-display text-5xl leading-[1.05] text-foreground md:text-7xl">
            Interviews, <em className="italic text-accent">practiced</em>
            <br /> the deliberate way.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            InterviewAI is an editorial workspace for interview prep — adaptive AI mock interviews,
            ATS-graded resumes, and a coding IDE that feels like the real thing.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-6">
              <Link to="/register">
                Start practicing <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="h-12 rounded-full px-6">
              <Link to="/dashboard">See the dashboard</Link>
            </Button>
          </div>
          <p className="mt-8 font-serif text-sm italic text-muted-foreground">
            "Practice is a craft. This treats it like one."
          </p>
        </div>
      </section>

      {/* Feature grid */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">The platform</p>
            <h2 className="font-display text-3xl md:text-4xl">Everything you need to prepare with intent.</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border/60 bg-border/60 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="rounded-none border-0 shadow-none">
              <CardContent className="flex flex-col gap-4 p-8">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-foreground">
                  <f.icon className="h-4 w-4" />
                </span>
                <h3 className="font-display text-xl">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 pb-28">
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-secondary/50 px-8 py-16 text-center md:px-16">
          <h3 className="font-display text-3xl md:text-5xl">Prepare like it matters.</h3>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Create an account and run your first mock interview in under two minutes.
          </p>
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg" className="h-12 rounded-full px-8">
              <Link to="/register">
                Create your account <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
