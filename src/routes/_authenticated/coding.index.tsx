import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateCodingChallenge } from "@/lib/ai.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/coding/")({
  head: () => ({ meta: [{ title: "Coding — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const qc = useQueryClient();
  const gen = useServerFn(generateCodingChallenge);
  const [language, setLanguage] = useState<"javascript" | "typescript" | "python" | "java" | "cpp">("typescript");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");

  const { data: sessions = [] } = useQuery({
    queryKey: ["coding-sessions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("coding_sessions").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const create = useMutation({
    mutationFn: async () => gen({ data: { language, difficulty } }),
    onSuccess: ({ id }) => {
      qc.invalidateQueries({ queryKey: ["coding-sessions"] });
      window.location.href = `/coding/${id}`;
    },
    onError: (e: any) => toast.error(e.message ?? "Failed"),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h1 className="font-display text-3xl">Coding practice</h1>
        <p className="text-sm text-muted-foreground">Solve AI-generated challenges in a real editor.</p>
      </header>

      <Card className="border-border/60">
        <CardHeader><CardTitle className="font-display text-lg font-normal">New challenge</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Language</Label>
              <Select value={language} onValueChange={(v) => setLanguage(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="typescript">TypeScript</SelectItem>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="java">Java</SelectItem>
                  <SelectItem value="cpp">C++</SelectItem>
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
            {create.isPending ? "Generating…" : "Generate challenge"}
          </Button>
        </CardContent>
      </Card>

      <section className="space-y-3">
        {sessions.length === 0 && (
          <div className="rounded-md border border-dashed border-border/70 p-10 text-center text-sm text-muted-foreground">
            No challenges yet.
          </div>
        )}
        {sessions.map((s: any) => (
          <Card key={s.id} className="border-border/60">
            <CardContent className="flex flex-wrap items-center gap-3 p-4">
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium">{s.title ?? "Challenge"}</p>
                <p className="text-xs text-muted-foreground">{s.language} · {s.difficulty} · {new Date(s.created_at).toLocaleDateString()}</p>
              </div>
              <Badge variant="secondary">{s.status}</Badge>
              {typeof s.score === "number" && <Badge>{s.score}/100</Badge>}
              <Button asChild variant="outline" size="sm">
                <Link to={"/coding/" + s.id as any}>Open</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}