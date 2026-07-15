import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw redirect({ to: "/auth" as any });
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (!isAdmin) throw redirect({ to: "/dashboard" });
  },
  component: Page,
});

function Page() {
  const { data } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: async () => {
      const [users, interviews, coding, resumes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("interview_sessions").select("id", { count: "exact", head: true }),
        supabase.from("coding_sessions").select("id", { count: "exact", head: true }),
        supabase.from("resumes").select("id", { count: "exact", head: true }),
      ]);
      return {
        users: users.count ?? 0,
        interviews: interviews.count ?? 0,
        coding: coding.count ?? 0,
        resumes: resumes.count ?? 0,
      };
    },
  });

  const stats = [
    { label: "Users", value: data?.users ?? 0 },
    { label: "Interviews", value: data?.interviews ?? 0 },
    { label: "Coding", value: data?.coding ?? 0 },
    { label: "Resumes", value: data?.resumes ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Admin</p>
        <h1 className="mt-1 font-display text-3xl">Platform overview</h1>
      </header>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardHeader><CardTitle className="text-xs uppercase tracking-widest text-muted-foreground">{s.label}</CardTitle></CardHeader>
            <CardContent className="pt-0"><p className="font-display text-4xl">{s.value}</p></CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}