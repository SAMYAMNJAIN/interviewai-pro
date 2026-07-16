import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateInterviewQuestions } from "@/lib/ai.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/interviews/")({
  head: () => ({ meta: [{ title: "Interviews — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const qc = useQueryClient();
  const gen = useServerFn(generateInterviewQuestions);
  const [role, setRole] = useState("Senior frontend engineer");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [type, setType] = useState<"behavioral" | "technical" | "system_design" | "hr">("technical");

  const { data: sessions = [] } = useQuery({
    queryKey: ["interview-sessions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("interview_sessions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not signed in");
      const { data: s, error } = await supabase
        .from("interview_sessions")
        .insert({
          user_id: u.user.id,
          role,
          difficulty,
          interview_type: type,
          status: "in_progress",
        })
        .select("id")
        .single();
      if (error) throw error;
      await gen({ data: { sessionId: s.id, role, difficulty, interviewType: type, count: 5 } });
      return s.id;
    },
    onSuccess: (id) => {
      toast.success("Session ready");
      qc.invalidateQueries({ queryKey: ["interview-sessions"] });
      window.location.href = `/interviews/${id}`;
    },
    onError: (e: any) => toast.error(e.message ?? "Failed to start"),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h1 className="font-display text-3xl">Mock interviews</h1>
        <p className="text-sm text-muted-foreground">AI-generated questions tailored to your target role.</p>
      </header>

      <Card className="border-border/60">
        <CardHeader><CardTitle className="font-display text-lg font-normal">New session</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-1.5 md:col-span-3">
              <Label>Target role</Label>
              <Input value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="behavioral">Behavioral</SelectItem>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="system_design">System design</SelectItem>
                  <SelectItem value="hr">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Difficulty</Label>
              <Select value={difficulty} onValueChange={(v) => setDifficulty(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={() => create.mutate()} disabled={create.isPending}>
            {create.isPending ? "Preparing…" : "Start session"}
          </Button>
        </CardContent>
      </Card>

      <section className="space-y-3">
        {sessions.length === 0 && (
          <div className="rounded-md border border-dashed border-border/70 p-10 text-center text-sm text-muted-foreground">
            No sessions yet.
          </div>
        )}
        {sessions.map((s: any) => (
          <Card key={s.id} className="border-border/60">
            <CardContent className="flex flex-wrap items-center gap-3 p-4">
              <div className="flex-1 min-w-0">
                <p className="font-medium">{s.role}</p>
                <p className="text-xs text-muted-foreground">
                  {s.interview_type} · {s.difficulty} · {new Date(s.created_at).toLocaleDateString()}
                </p>
              </div>
              <Badge variant="secondary">{s.status}</Badge>
              {typeof s.overall_score === "number" && <Badge>{s.overall_score}/100</Badge>}
              <Button asChild variant="outline" size="sm">
                <Link to={"/interviews/" + s.id as any}>Open</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}