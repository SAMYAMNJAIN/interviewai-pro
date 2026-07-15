import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from "recharts";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({ meta: [{ title: "Analytics — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const { data } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const [{ data: iv }, { data: cs }, { data: rs }] = await Promise.all([
        supabase.from("interview_sessions").select("created_at, overall_score, interview_type"),
        supabase.from("coding_sessions").select("created_at, score, language"),
        supabase.from("resumes").select("created_at, ats_score"),
      ]);
      return { iv: iv ?? [], cs: cs ?? [], rs: rs ?? [] };
    },
  });

  const byDay: Record<string, { day: string; interviews: number; coding: number }> = {};
  data?.iv.forEach((r: any) => {
    const d = r.created_at.slice(0, 10);
    (byDay[d] ??= { day: d, interviews: 0, coding: 0 }).interviews++;
  });
  data?.cs.forEach((r: any) => {
    const d = r.created_at.slice(0, 10);
    (byDay[d] ??= { day: d, interviews: 0, coding: 0 }).coding++;
  });
  const series = Object.values(byDay).sort((a, b) => a.day.localeCompare(b.day)).slice(-14);

  const scores = (data?.iv ?? []).filter((r: any) => typeof r.overall_score === "number").map((r: any) => ({ day: r.created_at.slice(5, 10), score: r.overall_score }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="font-display text-3xl">Analytics</h1>
        <p className="text-sm text-muted-foreground">Your progress over time.</p>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60">
          <CardHeader><CardTitle className="font-display text-base font-normal">Activity (last 14 days)</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer>
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="day" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="interviews" fill="hsl(var(--primary))" />
                <Bar dataKey="coding" fill="hsl(var(--accent))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardHeader><CardTitle className="font-display text-base font-normal">Interview scores</CardTitle></CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer>
              <LineChart data={scores}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="day" fontSize={11} />
                <YAxis domain={[0, 100]} fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Interviews" value={data?.iv.length ?? 0} />
        <Stat label="Coding sessions" value={data?.cs.length ?? 0} />
        <Stat label="Resumes" value={data?.rs.length ?? 0} />
        <Stat label="Avg ATS" value={avg((data?.rs ?? []).map((r: any) => r.ats_score))} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <Card className="border-border/60">
      <CardContent className="p-6">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="mt-2 font-display text-3xl">{value}</p>
      </CardContent>
    </Card>
  );
}

function avg(xs: (number | null)[]) {
  const v = xs.filter((x): x is number => typeof x === "number");
  if (!v.length) return 0;
  return Math.round(v.reduce((a, b) => a + b, 0) / v.length);
}