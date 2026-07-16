import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { evaluateCode } from "@/lib/ai.functions";
import { toast } from "sonner";
import { ArrowLeft, Download } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

export const Route = createFileRoute("/_authenticated/coding/$sessionId")({
  head: () => ({ meta: [{ title: "Challenge — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const { sessionId } = Route.useParams();
  const qc = useQueryClient();
  const { theme } = useTheme();
  const evalFn = useServerFn(evaluateCode);
  const [code, setCode] = useState("");
  const [editorReady, setEditorReady] = useState(false);

  const { data: s } = useQuery({
    queryKey: ["coding", sessionId],
    queryFn: async () => {
      const { data, error } = await supabase.from("coding_sessions").select("*").eq("id", sessionId).single();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (s && !code) setCode(s.submitted_code ?? s.starter_code ?? "");
  }, [s, code]);

  const submit = useMutation({
    mutationFn: async () => evalFn({ data: { sessionId, code } }),
    onSuccess: () => {
      toast.success("Evaluated");
      qc.invalidateQueries({ queryKey: ["coding", sessionId] });
    },
    onError: (e: any) => toast.error(e.message ?? "Evaluation failed"),
  });

  return (
    <div className="mx-auto max-w-7xl space-y-4 print-area">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Button asChild variant="ghost" size="sm" className="px-0 no-print">
            <Link to="/coding"><ArrowLeft className="mr-1 h-3.5 w-3.5" /> All challenges</Link>
          </Button>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl">{s?.title ?? "Challenge"}</h1>
            {s && <Badge variant="secondary">{s.language}</Badge>}
            {s && <Badge variant="outline">{s.difficulty}</Badge>}
            {typeof s?.score === "number" && <Badge>{s.score}/100</Badge>}
          </div>
        </div>
        <Button variant="outline" size="sm" className="no-print" onClick={() => window.print()} aria-label="Download coding report as PDF">
          <Download className="mr-2 h-4 w-4" /> Download PDF
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/60">
          <CardContent className="prose prose-sm max-w-none p-6 dark:prose-invert">
            <ReactMarkdown>{s?.prompt ?? ""}</ReactMarkdown>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-border/60" role="region" aria-label="Code editor">
          <div className="h-[520px]" role="application" aria-label={`Monaco editor, ${s?.language ?? "code"}. Press Escape then Tab to leave the editor.`}>
            <Editor
              height="100%"
              language={s?.language === "cpp" ? "cpp" : s?.language ?? "typescript"}
              theme={theme === "dark" ? "vs-dark" : "light"}
              value={code}
              onChange={(v) => setCode(v ?? "")}
              onMount={(editor) => {
                setEditorReady(true);
                editor.addCommand(
                  // Ctrl/Cmd + Enter submits
                  // eslint-disable-next-line no-bitwise
                  (2048 /* CtrlCmd */) | 3 /* Enter */,
                  () => submit.mutate(),
                );
              }}
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                accessibilitySupport: "on",
                ariaLabel: "Code editor. Press Ctrl/Cmd + Enter to submit.",
                tabSize: 2,
                renderLineHighlight: "all",
              }}
            />
          </div>
          <div className="flex items-center justify-between border-t border-border/60 p-3">
            <p className="text-xs text-muted-foreground">
              <kbd className="rounded border border-border/60 px-1.5 py-0.5 font-mono text-[10px]">Ctrl</kbd>
              {" + "}
              <kbd className="rounded border border-border/60 px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd>
              {" "}to submit · autosave on submit {editorReady ? "" : "· loading editor…"}
            </p>
            <Button onClick={() => submit.mutate()} disabled={submit.isPending} aria-label="Submit code for review">
              {submit.isPending ? "Evaluating…" : "Submit for review"}
            </Button>
          </div>
        </Card>
      </div>

      {s?.evaluation && (() => {
        const ev = s.evaluation as any;
        return (
          <Card className="border-border/60">
            <CardContent className="space-y-3 p-6 text-sm">
              <p><span className="font-medium">Correctness:</span> {ev.correctness}</p>
              <p><span className="font-medium">Complexity:</span> {ev.complexity}</p>
              <p><span className="font-medium">Style:</span> {ev.style}</p>
              {Array.isArray(ev.suggestions) && (
                <ul className="list-disc pl-5 text-muted-foreground">
                  {ev.suggestions.map((x: string, i: number) => <li key={i}>{x}</li>)}
                </ul>
              )}
            </CardContent>
          </Card>
        );
      })()}
    </div>
  );
}