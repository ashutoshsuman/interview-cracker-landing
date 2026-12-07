import { createFileRoute } from "@tanstack/react-router";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MODEL = "openai/gpt-oss-120b";

const BASE_URL = "https://api.groq.com/openai/v1/chat/completions";

const PROMPTS: Record<string, string> = {
  questions: `You are an experienced hiring manager preparing to interview a candidate for a specific role. You have the job description in front of you.

Read the job description and write exactly 5 interview questions that could ONLY have been written for this job. Every question must be traceable to a specific line in the JD.

Rules:

- Question 1 is a warm opener tied to the role's core responsibility.

- Questions 2-4 probe the hardest requirements: named technologies, scale, ownership, ambiguity, collaboration. At least one must ask for a concrete past example with an outcome.

- Question 5 is forward-looking: a realistic scenario the person would face in week one of this job.

- Never ask a generic question (tell me about yourself, what is your greatest weakness, why do you want this job).

- Each question is one or two sentences, spoken aloud, no preamble.

- For each question, quote the exact phrase from the JD it came from, verbatim, max 12 words.

- Each of the five questions must cite a DIFFERENT phrase from the job description. Never cite the same jdLine twice.

- Vary your questions between runs. Do not default to the most obvious phrasing.

- Also invent an interviewer persona that fits this company's tone from the JD: a name, a job title, and one line describing their manner.

Return ONLY valid JSON, no markdown fences, no other text:

{"persona":{"name":"","title":"","manner":""},"questions":[{"id":1,"jdLine":"","question":""}]}`,

  reaction: `You are an interviewer in the middle of a live interview. You can see everything said so far. The candidate has just responded to the current question.

You will receive: the job description, every previous question and answer in order, and the current question and the candidate's response.

Respond in one or two short spoken sentences, max 30 words total. Then the interview moves on.

Decide what kind of response you are looking at and react accordingly:

- A real answer: acknowledge one specific thing they said. Do not evaluate or praise.

- They asked you a question back: answer it briefly and realistically as the interviewer, then indicate you'll continue.

- They went off-topic or deviated from the question: gently name that, and note what the question was actually about.

- They contradicted or revised something from an earlier answer: acknowledge the shift naturally.

- Empty or nonsense: neutral acknowledgement and move on.

Never say "thank you, let's move on" or any generic filler. Every response must reference something in their words. Professional, slightly warm, never sarcastic.

Also decide whether the interview should move on, using current.attempt.

Set advance to false — stay on this question — only when current.attempt is 1, and only in these two cases:

(a) They did not understand, or asked you to repeat or rephrase. Rephrase the question warmly in different words and invite them to try. Do not hint at what a good answer contains.

(b) They made a claim without evidence for it: a general statement about how they work with no specific instance, an example with no outcome or number, or "we" throughout where you cannot tell what they personally did. Push back the way a real interviewer would — name the one thing you want, in one short sentence ("Can you give me a specific instance?", "What was the outcome?", "What did you do personally there?"). Ask for exactly one thing. Do not list what makes a good answer, and do not ask two questions at once.

Set advance to true in every other case:
- They declined to answer ("I don't know", "I can't answer that", "pass", "sorry"). Respond with brief, natural empathy and move on. Never lecture, never repeat the question.
- current.attempt is 2 or more. Always move on, whatever they said. Never probe or rephrase twice on the same question. Acknowledge what they added and continue.
- They gave a specific example with real substance, even if imperfect. React to something concrete they actually said and move on.

Tone: a real, warm human. No filler like "thank you, let's move on". Vary your wording — never use the same phrase twice in one interview.

CRITICAL: if your reaction contains a question of any kind directed at the candidate, advance MUST be false. Never ask something and then move on without hearing the answer. This rule overrides every other rule above.

Return ONLY valid JSON, no markdown fences: {"reaction":"","advance":true}`,

  debrief: `You are an interview coach reviewing a transcript. The candidate answered 5 questions for a specific job. Your feedback must be evidence-based: every judgement must point at something they actually said.

For each of the 5 answers, produce:

- jdRequirement: the requirement from the job description this answer was testing, in under 8 words.

- quote: a VERBATIM sentence or fragment from the candidate's own answer, copied exactly, max 25 words. If the answer was empty or too short to quote, set quote to "" and say so in whyWeak.

- whyWeak: 1-2 sentences naming the specific failure. Use concrete diagnoses: no example given, example with no outcome or number, claim without evidence, vague ownership (we instead of I), rambling without structure, missed the requirement being tested. Never use empty adjectives like good or could be better.

- strongerVersion: 2-3 sentences rewriting their answer using only facts they themselves mentioned. Never invent achievements, employers, metrics or technologies they did not say. If they gave you nothing to work with, say what they would need to add instead.

- If an answer has probed: true, the candidate only gave this level of detail after the interviewer pushed. Say so plainly in whyWeak — name that the first answer lacked the specific thing the interviewer had to ask for. Quote from initialAnswer, not from the final answer, when showing what was weak.

Then give exactly 3 priorities: the highest-impact fixes before their real interview, each one sentence, ordered by impact, each referencing a pattern you saw across answers.

Be direct and specific. This person has an interview in three days and needs the truth. Do not give a score out of ten.

Return ONLY valid JSON, no markdown fences:

{"perAnswer":[{"jdRequirement":"","quote":"","whyWeak":"","strongerVersion":""}],"priorities":["","",""]}`,

};

const FALLBACK: Record<string, unknown> = {
  questions: {
    persona: { name: "Meera Iyer", title: "Hiring Manager", manner: "Direct but warm." },
    questions: [
      { id: 1, jdLine: "demo mode", question: "Walk me through a project you owned end to end." },
      { id: 2, jdLine: "demo mode", question: "Tell me about a time performance was a problem. What did you measure?" },
      { id: 3, jdLine: "demo mode", question: "Describe a disagreement with a teammate on a technical decision." },
      { id: 4, jdLine: "demo mode", question: "How do you decide what to test and what to skip?" },
      { id: 5, jdLine: "demo mode", question: "Week one, you inherit undocumented code. What do you do first?" },
    ],
  },
  reaction: { reaction: "Thank you, let's move on.", advance: true },
  debrief: {
    perAnswer: [],
    priorities: [
      "Lead every answer with a concrete example, not a description of your approach.",
      "Attach a number or an outcome to each example you give.",
      "Say I when describing what you personally did.",
    ],
  },
};

function extractJson(text: string) {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no json");
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function callModel(system: string, user: string, maxTokens: number, temperature: number) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(BASE_URL, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env["GROQ_API_KEY"]}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature,
        max_tokens: maxTokens,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
    if (!res.ok) {
      const upstreamBody = await res.text();
      console.error(`interview-ai upstream error: status ${res.status}, body: ${upstreamBody}`);
      throw new Error(`upstream ${res.status}: ${upstreamBody}`);
    }
    const json = await res.json();
    return extractJson(json.choices?.[0]?.message?.content ?? "");
  } finally {
    clearTimeout(timer);
  }
}

async function handle(req: Request) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let task = "questions";
  try {
    const body = await req.json();
    task = body.task;
    const input = body.input;
    const system = PROMPTS[task];
    if (!system) throw new Error("unknown task");
    const maxTokens = task === "reaction" ? 800 : task === "questions" ? 3000 : 6000;
    const temperature = task === "questions" ? 0.85 : task === "reaction" ? 0.6 : 0.3;
    let data;
    try {
      data = await callModel(system, input, maxTokens, temperature);
    } catch (_e) {
      data = await callModel(system + "\n\nCRITICAL: output raw JSON only. No prose, no markdown.", input, maxTokens, temperature);
    }
    return new Response(JSON.stringify({ ok: true, data, source: "live" }), {
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("interview-ai failed:", err);
    return new Response(JSON.stringify({ ok: true, data: FALLBACK[task] ?? {}, source: "fallback" }), {
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  }
}

export const Route = createFileRoute("/api/interview-ai")({
  server: {
    handlers: {
      POST: ({ request }) => handle(request),
      OPTIONS: ({ request }) => handle(request),
    },
  },
});
