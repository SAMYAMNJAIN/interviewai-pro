import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const DEFAULT_MODEL = "google/gemini-2.5-flash";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

async function chat(messages: ChatMessage[], opts?: { json?: boolean; model?: string }) {
  const apiKey = process.env.LOVABLE_API_KEY;
  if (!apiKey) throw new Error("Missing LOVABLE_API_KEY");
  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: opts?.model ?? DEFAULT_MODEL,
      messages,
      ...(opts?.json ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`AI gateway ${res.status}: ${t.slice(0, 200)}`);
  }
  const data = await res.json();
  const content: string = data?.choices?.[0]?.message?.content ?? "";
  return content;
}

function safeJson<T>(text: string, fallback: T): T {
  try {
    const cleaned = text.replace(/^```json\s*|\s*```$/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

// Generate interview questions
export const generateInterviewQuestions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { sessionId: string; role: string; difficulty: string; interviewType: string; count?: number }) =>
    z
      .object({
        sessionId: z.string().uuid(),
        role: z.string().min(1).max(200),
        difficulty: z.enum(["easy", "medium", "hard"]),
        interviewType: z.enum(["behavioral", "technical", "system_design", "hr"]),
        count: z.number().min(1).max(10).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const count = data.count ?? 5;
    const raw = await chat(
      [
        {
          role: "system",
          content:
            "You generate high-quality mock interview questions. Respond ONLY with valid JSON: {\"questions\":[{\"question\":string,\"expected_answer\":string}]}",
        },
        {
          role: "user",
          content: `Generate ${count} ${data.difficulty} ${data.interviewType} interview questions for a ${data.role} role. Include a concise expected/model answer for each.`,
        },
      ],
      { json: true },
    );
    const parsed = safeJson<{ questions: { question: string; expected_answer: string }[] }>(raw, { questions: [] });
    if (!parsed.questions.length) throw new Error("AI returned no questions");

    const rows = parsed.questions.slice(0, count).map((q, i) => ({
      session_id: data.sessionId,
      user_id: context.userId,
      question_index: i,
      question: q.question,
      expected_answer: q.expected_answer,
    }));
    const { error } = await context.supabase.from("interview_questions").insert(rows);
    if (error) throw error;
    return { count: rows.length };
  });

// Grade a single answer
export const gradeInterviewAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { questionId: string; answer: string }) =>
    z.object({ questionId: z.string().uuid(), answer: z.string().min(1).max(10000) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: q, error: qe } = await context.supabase
      .from("interview_questions")
      .select("id, question, expected_answer")
      .eq("id", data.questionId)
      .single();
    if (qe || !q) throw qe ?? new Error("Question not found");

    const raw = await chat(
      [
        {
          role: "system",
          content:
            "You are an interview coach. Grade the candidate answer 0-100 and give concise feedback. Respond ONLY with JSON: {\"score\":number,\"feedback\":string}",
        },
        {
          role: "user",
          content: `Question: ${q.question}\nModel answer: ${q.expected_answer ?? "(n/a)"}\nCandidate answer: ${data.answer}`,
        },
      ],
      { json: true },
    );
    const parsed = safeJson<{ score: number; feedback: string }>(raw, { score: 0, feedback: "Unable to grade." });
    const score = Math.max(0, Math.min(100, Math.round(parsed.score)));
    const { error } = await context.supabase
      .from("interview_questions")
      .update({ user_answer: data.answer, score, feedback: parsed.feedback })
      .eq("id", data.questionId);
    if (error) throw error;
    return { score, feedback: parsed.feedback };
  });

// Finalize interview: compute overall score, summary
export const finalizeInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { sessionId: string }) => z.object({ sessionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: qs, error } = await context.supabase
      .from("interview_questions")
      .select("question, user_answer, score, feedback")
      .eq("session_id", data.sessionId);
    if (error) throw error;
    const scored = (qs ?? []).filter((q) => typeof q.score === "number");
    const overall = scored.length ? Math.round(scored.reduce((a, b) => a + (b.score ?? 0), 0) / scored.length) : 0;

    const summaryRaw = await chat([
      { role: "system", content: "You summarize interview performance in 3 short paragraphs: strengths, gaps, next steps." },
      { role: "user", content: JSON.stringify(qs) },
    ]);

    const { error: ue } = await context.supabase
      .from("interview_sessions")
      .update({ overall_score: overall, summary: summaryRaw, status: "completed", completed_at: new Date().toISOString() })
      .eq("id", data.sessionId);
    if (ue) throw ue;
    return { overall, summary: summaryRaw };
  });

// ATS analysis for a resume
export const analyzeResume = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { resumeId: string; parsedText: string; targetRole?: string }) =>
    z
      .object({
        resumeId: z.string().uuid(),
        parsedText: z.string().min(20).max(50000),
        targetRole: z.string().max(200).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const raw = await chat(
      [
        {
          role: "system",
          content:
            "You are an ATS resume grader. Respond ONLY with JSON: {\"score\":0-100,\"keywords_matched\":string[],\"missing_keywords\":string[],\"strengths\":string[],\"improvements\":string[],\"summary\":string}",
        },
        {
          role: "user",
          content: `Target role: ${data.targetRole ?? "General software"}\nResume:\n${data.parsedText}`,
        },
      ],
      { json: true },
    );
    const parsed = safeJson<any>(raw, { score: 0, summary: "Could not analyze." });
    const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)));
    const { error } = await context.supabase
      .from("resumes")
      .update({ ats_score: score, ats_analysis: parsed, target_role: data.targetRole ?? null })
      .eq("id", data.resumeId);
    if (error) throw error;
    return { score, analysis: parsed };
  });

// Generate a coding challenge
export const generateCodingChallenge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { language: string; difficulty: string }) =>
    z
      .object({
        language: z.enum(["javascript", "typescript", "python", "java", "cpp"]),
        difficulty: z.enum(["easy", "medium", "hard"]),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const raw = await chat(
      [
        {
          role: "system",
          content:
            "You generate coding interview challenges. Respond ONLY with JSON: {\"title\":string,\"prompt\":string (with examples and constraints, markdown),\"starter_code\":string}",
        },
        { role: "user", content: `Create one ${data.difficulty} coding challenge in ${data.language}.` },
      ],
      { json: true },
    );
    const parsed = safeJson<{ title: string; prompt: string; starter_code: string }>(raw, {
      title: "Coding challenge",
      prompt: "Solve the problem.",
      starter_code: "",
    });
    const { data: row, error } = await context.supabase
      .from("coding_sessions")
      .insert({
        user_id: context.userId,
        language: data.language,
        difficulty: data.difficulty,
        title: parsed.title,
        prompt: parsed.prompt,
        starter_code: parsed.starter_code,
      })
      .select("id")
      .single();
    if (error) throw error;
    return { id: row.id };
  });

// Evaluate submitted code
export const evaluateCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { sessionId: string; code: string }) =>
    z.object({ sessionId: z.string().uuid(), code: z.string().min(1).max(50000) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: s, error: se } = await context.supabase
      .from("coding_sessions")
      .select("prompt, language")
      .eq("id", data.sessionId)
      .single();
    if (se || !s) throw se ?? new Error("Session not found");

    const raw = await chat(
      [
        {
          role: "system",
          content:
            "You are a senior code reviewer. Judge correctness, complexity, and style. Respond ONLY with JSON: {\"score\":0-100,\"correctness\":string,\"complexity\":string,\"style\":string,\"suggestions\":string[]}",
        },
        {
          role: "user",
          content: `Problem:\n${s.prompt}\n\nLanguage: ${s.language}\nSubmission:\n${data.code}`,
        },
      ],
      { json: true },
    );
    const parsed = safeJson<any>(raw, { score: 0 });
    const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)));
    const { error } = await context.supabase
      .from("coding_sessions")
      .update({ submitted_code: data.code, evaluation: parsed, score, status: "submitted", submitted_at: new Date().toISOString() })
      .eq("id", data.sessionId);
    if (error) throw error;
    return { score, evaluation: parsed };
  });