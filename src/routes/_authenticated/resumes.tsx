import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { analyzeResume } from "@/lib/ai.functions";
import { FileText, Upload, Download } from "lucide-react";

export const Route = createFileRoute("/_authenticated/resumes")({
  head: () => ({ meta: [{ title: "Resumes — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  component: ResumesPage,
});

async function readText(file: File): Promise<string> {
  if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
    // Best-effort: use text if PDF is text-based; users can paste text otherwise
    return await file.text();
  }
  return await file.text();
}

function ResumesPage() {
  const qc = useQueryClient();
  const analyze = useServerFn(analyzeResume);
  const [file, setFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Choose a file");
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Not signed in");
      const path = `${u.user.id}/${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from("resumes").upload(path, file);
      if (upErr) throw upErr;
      const parsed = await readText(file);
      const { data: row, error } = await supabase
        .from("resumes")
        .insert({
          user_id: u.user.id,
          file_name: file.name,
          file_path: path,
          parsed_text: parsed,
          target_role: targetRole || null,
        })
        .select("id")
        .single();
      if (error) throw error;
      await analyze({ data: { resumeId: row.id, parsedText: parsed, targetRole: targetRole || undefined } });
    },
    onSuccess: () => {
      toast.success("Resume analyzed");
      setFile(null);
      setTargetRole("");
      qc.invalidateQueries({ queryKey: ["resumes"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Upload failed"),
    onSettled: () => setUploading(false),
  });

  return (
    <div className="mx-auto max-w-5xl space-y-8 print-area">
      <header className="flex items-start justify-between gap-4">
        <div>
        <h1 className="font-display text-3xl">Resumes</h1>
        <p className="text-sm text-muted-foreground">Upload your resume for an ATS score and targeted feedback.</p>
        </div>
        <Button variant="outline" size="sm" className="no-print" onClick={() => window.print()} aria-label="Download ATS report as PDF">
          <Download className="mr-2 h-4 w-4" /> Download PDF
        </Button>
      </header>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="font-display text-lg font-normal">Upload a new resume</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Resume file (.txt or .pdf with text)</Label>
              <Input type="file" accept=".pdf,.txt,.md" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </div>
            <div className="space-y-1.5">
              <Label>Target role</Label>
              <Input placeholder="Senior frontend engineer" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} />
            </div>
          </div>
          <Button
            onClick={() => { setUploading(true); upload.mutate(); }}
            disabled={!file || uploading}
          >
            <Upload className="mr-2 h-4 w-4" />
            {uploading ? "Analyzing…" : "Upload & analyze"}
          </Button>
        </CardContent>
      </Card>

      <section className="space-y-3">
        {resumes.length === 0 && (
          <div className="rounded-md border border-dashed border-border/70 p-10 text-center text-sm text-muted-foreground">
            No resumes yet.
          </div>
        )}
        {resumes.map((r: any) => (
          <Card key={r.id} className="border-border/60">
            <CardContent className="flex flex-wrap items-center gap-4 p-4">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium">{r.file_name}</p>
                <p className="text-xs text-muted-foreground">{r.target_role ?? "No target role"} · {new Date(r.created_at).toLocaleDateString()}</p>
              </div>
              <div className="w-40">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span>ATS score</span>
                  <Badge variant="secondary">{r.ats_score ?? "—"}</Badge>
                </div>
                <Progress value={r.ats_score ?? 0} />
              </div>
            </CardContent>
            {r.ats_analysis?.summary && (
              <CardContent className="border-t border-border/60 pt-4 text-sm text-muted-foreground">
                {r.ats_analysis.summary}
              </CardContent>
            )}
          </Card>
        ))}
      </section>
    </div>
  );
}