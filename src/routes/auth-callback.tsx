import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth-callback")({
  head: () => ({ meta: [{ title: "Signing you in — InterviewAI" }, { name: "robots", content: "noindex" }] }),
  component: Callback,
});

function Callback() {
  const navigate = useNavigate();
  useEffect(() => {
    const t = setTimeout(async () => {
      const { data } = await supabase.auth.getSession();
      navigate({ to: data.session ? "/dashboard" : "/login", replace: true });
    }, 400);
    return () => clearTimeout(t);
  }, [navigate]);
  return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Signing you in…</div>;
}
