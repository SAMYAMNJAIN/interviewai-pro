import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, MessageSquare, Code2, FileText } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — InterviewAI" },
      { name: "description", content: "Your InterviewAI workspace: interviews, coding, resumes, and analytics." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

const stats = [
  { label: "Interviews", value: "0", hint: "Start your first session" },
  { label: "Coding sessions", value: "0", hint: "Warm up in the IDE" },
  { label: "Resumes analyzed", value: "0", hint: "Upload to get an ATS score" },
  { label: "Streak", value: "0d", hint: "Show up tomorrow" },
];

const quickActions = [
  { icon: MessageSquare, title: "Start a mock interview", body: "Adaptive HR, behavioral, technical, or system design.", cta: "New session" },
  { icon: Code2, title: "Open the coding IDE", body: "Solve a warm-up in Java, Python, JS, or C++.", cta: "Practice" },
  { icon: FileText, title: "Upload your resume", body: "Get an ATS score and rewrites in seconds.", cta: "Upload" },
];

function DashboardPage() {
  return (
    <AppLayout title="Overview">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Today</p>
            <h1 className="mt-1 font-display text-4xl">Welcome back.</h1>
            <p className="mt-2 text-sm text-muted-foreground">Here's a quiet snapshot of your practice.</p>
          </div>
          <Badge variant="secondary" className="rounded-full">Phase 1 preview</Badge>
        </header>

        <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label} className="border-border/60">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">{s.label}</p>
                <p className="mt-2 font-display text-4xl">{s.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{s.hint}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {quickActions.map((a) => (
            <Card key={a.title} className="group border-border/60 transition-colors hover:border-accent/60">
              <CardHeader className="flex flex-row items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary">
                  <a.icon className="h-4 w-4" />
                </span>
                <CardTitle className="font-display text-lg font-normal">{a.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{a.body}</p>
                <Button variant="ghost" size="sm" className="mt-4 px-0 text-foreground">
                  {a.cta} <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </section>

        <section>
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="font-display text-xl font-normal">Recent activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border border-dashed border-border/70 p-10 text-center text-sm text-muted-foreground">
                Nothing yet. Your interviews, coding sessions, and reports will appear here.
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </AppLayout>
  );
}