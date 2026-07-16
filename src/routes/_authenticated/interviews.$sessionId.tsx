import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { gradeInterviewAnswer, finalizeInterview } from "@/lib/ai.functions";
import { toast } from "sonner";
import { ArrowLeft, Download } from "lucide-react";

export const Route = createFileRoute("/_authenticated/interviews/$sessionId")({
  head: () => ({ meta: [{ title: "Session — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const { sessionId } = Route.useParams();
  const qc = useQueryClient();
  const grade = useServerFn(gradeInterviewAnswer);
  const finalize = useServerFn(finalizeInterview);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const { data: session } = useQuery({
    queryKey: ["session", sessionId],
    queryFn: async () => {
      const { data, error } = await supabase.from("interview_sessions").select("*").eq("id", sessionId).single();
      if (error) throw error;
      return data;
    },
  });
  const { data: questions = [] } = useQuery({
    queryKey: ["session-questions", sessionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("interview_questions")
        .select("*")
        .eq("session_id", sessionId)
        .order("question_index");
      if (error) throw error;
      return data;
    },
  });

  const gradeMut = useMutation({
    mutationFn: async (q: any) => grade({ data: { questionId: q.id, answer: answers[q.id] ?? "" } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["session-questions", sessionId] }),
    onError: (e: any) => toast.error(e.message ?? "Grading failed"),
  });

  const finish = useMutation({
    mutationFn: async () => finalize({ data: { sessionId } }),
    onSuccess: () => {
      toast.success("Session complete");
      qc.invalidateQueries({ queryKey: ["session", sessionId] });
    },
    onError: (e: any) => toast.error(e.message ?? "Failed to finalize"),
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6 print-area">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="px-0 no-print">
            <Link to="/interviews"><ArrowLeft className="mr-1 h-3.5 w-3.5" /> All sessions</Link>
          </Button>
          <h1 className="mt-2 font-display text-3xl">{session?.role ?? "Session"}</h1>
          <p className="text-sm text-muted-foreground">{session?.interview_type} · {session?.difficulty}</p>
        </div>
        <Button variant="outline" size="sm" className="no-print" onClick={() => window.print()} aria-label="Download interview summary as PDF">
          <Download className="mr-2 h-4 w-4" /> Download PDF
        </Button>
      </div>

      {session?.overall_score != null && (
        <Card className="border-border/60">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm">Overall score</p>
              <Badge>{session.overall_score}/100</Badge>
            </div>
            <Progress value={session.overall_score} className="mt-3" />
            {session.summary && <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{session.summary}</p>}
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {questions.map((q: any, i: number) => (
          <Card key={q.id} className="border-border/60">
            <CardHeader>
              <CardTitle className="font-display text-base font-normal">Q{i + 1}. {q.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                placeholder="Type your answer…"
                value={answers[q.id] ?? q.user_answer ?? ""}
                onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                rows={5}
              />
              <div className="flex items-center gap-3">
                <Button size="sm" onClick={() => gradeMut.mutate(q)} disabled={gradeMut.isPending}>
                  {q.score != null ? "Re-grade" : "Submit"}
                </Button>
                {typeof q.score === "number" && <Badge variant="secondary">{q.score}/100</Badge>}
              </div>
              {q.feedback && <p className="whitespace-pre-wrap rounded-md bg-secondary/50 p-3 text-sm">{q.feedback}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {questions.length > 0 && (
        <Button onClick={() => finish.mutate()} disabled={finish.isPending} variant="outline">
          {finish.isPending ? "Finalizing…" : "Finalize & score"}
        </Button>
      )}
    </div>
  );
}