import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, MessageSquare, Code2, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data: counts } = useQuery({
    queryKey: ["dashboard-counts"],
    queryFn: async () => {
      const [interviews, coding, resumes] = await Promise.all([
        supabase.from("interview_sessions").select("id", { count: "exact", head: true }),
        supabase.from("coding_sessions").select("id", { count: "exact", head: true }),
        supabase.from("resumes").select("id", { count: "exact", head: true }),
      ]);
      return {
        interviews: interviews.count ?? 0,
        coding: coding.count ?? 0,
        resumes: resumes.count ?? 0,
      };
    },
  });

  const stats = [
    { label: "Interviews", value: String(counts?.interviews ?? 0), hint: "Start your first session" },
    { label: "Coding sessions", value: String(counts?.coding ?? 0), hint: "Warm up in the IDE" },
    { label: "Resumes analyzed", value: String(counts?.resumes ?? 0), hint: "Upload for an ATS score" },
    { label: "Streak", value: "0d", hint: "Show up tomorrow" },
  ];

  const actions = [
    { icon: MessageSquare, title: "Start a mock interview", body: "Behavioral, technical, HR, or system design.", cta: "New session", to: "/interviews" },
    { icon: Code2, title: "Open the coding IDE", body: "Solve challenges in JS, TS, Python, Java, C++.", cta: "Practice", to: "/coding" },
    { icon: FileText, title: "Upload your resume", body: "Get an ATS score and rewrites in seconds.", cta: "Upload", to: "/resumes" },
  ] as const;

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Today</p>
          <h1 className="mt-1 font-display text-4xl">Welcome back.</h1>
          <p className="mt-2 text-sm text-muted-foreground">A quiet snapshot of your practice.</p>
        </div>
        <Badge variant="secondary" className="rounded-full">Workspace</Badge>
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
        {actions.map((a) => (
          <Card key={a.title} className="group border-border/60 transition-colors hover:border-accent/60">
            <CardHeader className="flex flex-row items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary">
                <a.icon className="h-4 w-4" />
              </span>
              <CardTitle className="font-display text-lg font-normal">{a.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{a.body}</p>
              <Button asChild variant="ghost" size="sm" className="mt-4 px-0 text-foreground">
                <Link to={a.to}>
                  {a.cta} <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}