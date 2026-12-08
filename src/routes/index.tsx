import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { track } from "../lib/analytics";

const SAMPLE_JDS = {
  frontend: "Frontend Engineer — Lumen Health, Bengaluru (Hybrid)\n\nWe're building the patient-facing side of a clinical records platform used by 40+ hospitals.\n\nWhat you'll do:\n- Own our React component library and design system.\n- Rebuild the appointment booking flow, currently our highest drop-off surface.\n- Improve Core Web Vitals across a 3M-user app — LCP is our worst metric.\n- Work directly with two designers in weekly critique.\n- Write integration tests for anything touching patient data.\n\nWhat we're looking for:\n- 2+ years with React and TypeScript in production.\n- Experience owning a design system, not just consuming one.\n- Comfort with performance profiling in Chrome DevTools.\n- You should be able to explain a trade-off you made under a deadline.",
  product: "Product Manager — Finwell, Mumbai\n\nWe help 200,000 salaried Indians track and plan their money. You'll own the savings and goals product.\n\nWhat you'll do:\n- Own the roadmap for our goals feature — define what we build, in what order, and why.\n- Run discovery with users on 8-10 calls a month.\n- Define success metrics for every launch and report on them.\n- Work with a pod of 4 engineers and 1 designer.\n- Make the call on what we don't build.\n\nWhat we're looking for:\n- 3+ years in product, ideally consumer fintech.\n- You can show a decision you made against internal consensus and what the data said.\n- Comfort with SQL for your own analysis.\n- Clear written thinking — we run on docs, not meetings.",
  data: "Data Analyst — Kirana Supply Co., Pune\n\nWe move inventory for 12,000 neighbourhood retail stores. Analytics is three people and you'd be the third.\n\nWhat you'll do:\n- Own demand forecasting reporting for the ops team.\n- Build and maintain dashboards in Metabase that ops actually uses daily.\n- Investigate stockout incidents and write up what happened.\n- Partner with the warehouse team to define what 'on-time' means — it's currently measured three different ways.\n\nWhat we're looking for:\n- 2+ years with SQL, including window functions.\n- Python for anything that doesn't fit in a query.\n- Ability to explain a number to someone who doesn't trust it.\n- Experience with messy operational data where the schema fought you.",
} as const;

const SAMPLE_PILLS: { key: keyof typeof SAMPLE_JDS; label: string }[] = [
  { key: "frontend", label: "Frontend Engineer" },
  { key: "product", label: "Product Manager" },
  { key: "data", label: "Data Analyst" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Interview Cracker — Practise for the exact job" },
      {
        name: "description",
        content:
          "Paste a job description and get interviewed on what it actually asks for, with a spoken debrief at the end.",
      },
      { property: "og:title", content: "Interview Cracker" },
      {
        property: "og:description",
        content:
          "Practise the interview for the exact job. Five questions, spoken aloud, then a debrief.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

/* ---------------- Hardcoded data (fallbacks) ---------------- */

const QUESTIONS = [
  {
    id: 1,
    jdLine: "Build and own React components used across the product",
    question:
      "Tell me about a React component or small library you built that other people ended up reusing. What made it reusable?",
  },
  {
    id: 2,
    jdLine: "Strong grasp of hooks, state, and rendering performance",
    question:
      "A page you worked on was re-rendering too often and feeling sluggish. Walk me through how you found the cause and what you changed.",
  },
  {
    id: 3,
    jdLine: "TypeScript across the codebase, strict mode",
    question:
      "Describe a time TypeScript's type system actually saved you from a bug — and a time you had to fight it. What did you do?",
  },
  {
    id: 4,
    jdLine: "Work closely with designers on accessible UI",
    question:
      "How do you make sure the interfaces you build are accessible? Give me a concrete example of something you fixed or built with accessibility in mind.",
  },
  {
    id: 5,
    jdLine: "2+ years shipping production features end to end",
    question:
      "Pick a feature you shipped from idea to production. Where did it go wrong, and what did you personally do to get it over the line?",
  },
];

const DEBRIEF = [
  {
    question: QUESTIONS[0]!.question,
    jdLine: QUESTIONS[0]!.jdLine,
    said: "I built a data table for one project and some other teams copied it.",
    whyWeak:
      "It names an artefact but not the decisions: no API design, no documentation, no trade-offs. 'Copied it' suggests it spread by accident, not because you made it reusable.",
    stronger:
      "Name the component, the abstraction you chose (headless vs styled), how you versioned it, and one concrete adoption number — '4 teams, ~30 screens'. Show you designed for reuse on purpose.",
  },
  {
    question: QUESTIONS[1]!.question,
    jdLine: QUESTIONS[1]!.jdLine,
    said: "I added useMemo and useCallback in a few places and it got faster.",
    whyWeak:
      "This is the textbook guess-and-check answer. It skips measurement entirely, and scattered memoisation often makes performance worse. Interviewers hear 'I don't profile'.",
    stronger:
      "Lead with measurement: React DevTools Profiler, what was actually re-rendering, the root cause (e.g. a new object identity every render from context), then the fix and the before/after numbers.",
  },
  {
    question: QUESTIONS[2]!.question,
    jdLine: QUESTIONS[2]!.jdLine,
    said: "TypeScript catches undefined errors. Sometimes I just use 'any' when it's annoying.",
    whyWeak:
      "'undefined errors' is generic, and reaching for 'any' under strict mode is a red flag for a role that explicitly says strict TypeScript.",
    stronger:
      "Give one specific save (e.g. a discriminated union caught an unhandled API state at compile time) and one specific fight you resolved properly — generics, satisfies, or a type guard — never 'any'.",
  },
  {
    question: QUESTIONS[3]!.question,
    jdLine: QUESTIONS[3]!.jdLine,
    said: "I add alt text to images and make sure colours have enough contrast.",
    whyWeak:
      "Alt text and contrast are the minimum. Nothing about keyboard navigation, focus management, screen readers, or ARIA — which is where real accessibility work lives.",
    stronger:
      "Describe a full interaction: a modal or combobox you built with correct focus trapping, keyboard support, and aria attributes, ideally tested with an actual screen reader (VoiceOver/NVDA).",
  },
  {
    question: QUESTIONS[4]!.question,
    jdLine: QUESTIONS[4]!.jdLine,
    said: "We shipped a dashboard redesign. It was late because the APIs kept changing.",
    whyWeak:
      "The blame lands on 'the APIs'. There's no ownership, no decision you made, and no result. Interviewers want to hear what you did, not what happened to you.",
    stronger:
      "Structure it as situation → your decision → outcome: e.g. 'I proposed freezing the contract with a mock layer so frontend could ship on schedule; we launched 2 weeks later and adoption was X%.'",
  },
];

const PRIORITIES = [
  "Answer with measurements, not adjectives — profile first, then fix, then quote numbers.",
  "Replace generic claims with one specific story per question, with a decision you personally made.",
  "Cut blame words ('the APIs kept changing') and reframe every obstacle as an action you took.",
];

/* ---------------- Types & AI helper ---------------- */

type Persona = { name: string; title: string; manner: string };
type QuestionItem = { id: number; jdLine: string; question: string };
type DebriefData = {
  perAnswer: { jdRequirement: string; quote: string; whyWeak: string; strongerVersion: string }[];
  priorities: string[];
};

const DEFAULT_PERSONA: Persona = {
  name: "Meera Iyer",
  title: "Hiring Manager",
  manner: "Direct but warm.",
};

const HARDCODED_QUESTIONS = { persona: DEFAULT_PERSONA, questions: QUESTIONS };

const HARDCODED_DEBRIEF: DebriefData = {
  perAnswer: DEBRIEF.map((d) => ({
    jdRequirement: d.jdLine,
    quote: d.said,
    whyWeak: d.whyWeak,
    strongerVersion: d.stronger,
  })),
  priorities: PRIORITIES,
};

async function callAI(
  task: string,
  input: string,
  fallback: unknown
): Promise<{ data: any; source: string }> {
  try {
    const res = await fetch("/api/interview-ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task, input }),
    });
    if (!res.ok) return { data: fallback, source: "fallback" };
    const json = await res.json();
    if (!json || json.data == null) return { data: fallback, source: "fallback" };
    return { data: json.data, source: typeof json.source === "string" ? json.source : "live" };
  } catch {
    return { data: fallback, source: "fallback" };
  }
}

/* ---------------- Avatar ---------------- */

type AvatarState = "speaking" | "listening" | "thinking";

function Avatar({ state, name, title }: { state: AvatarState; name: string; title: string }) {
  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`relative rounded-full ${
          state === "speaking" ? "avatar-ring" : ""
        } ${state === "listening" ? "avatar-breathe" : ""}`}
      >
        <svg
          width="140"
          height="140"
          viewBox="0 0 140 140"
          role="img"
          aria-label="Illustrated avatar of the interviewer"
          className="rounded-full bg-card"
        >
          {/* shoulders */}
          <path
            d="M25 140 C25 105 50 95 70 95 C90 95 115 105 115 140 Z"
            fill="#3b4252"
          />
          {/* neck */}
          <rect x="62" y="82" width="16" height="16" rx="6" fill="#e8b98d" />
          {/* head */}
          <circle cx="70" cy="58" r="32" fill="#f0c49b" />
          {/* hair */}
          <path
            d="M38 58 C36 30 56 20 70 20 C84 20 104 30 102 58 C100 44 88 36 70 36 C52 36 40 44 38 58 Z"
            fill="#2a2f3a"
          />
          {/* eyes */}
          <circle cx="58" cy="56" r="3.5" fill="#1c2333" />
          <circle cx="82" cy="56" r="3.5" fill="#1c2333" />
          {/* brows */}
          <path d="M52 48 Q58 45 64 48" stroke="#2a2f3a" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M76 48 Q82 45 88 48" stroke="#2a2f3a" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* mouth */}
          {state === "speaking" ? (
            <ellipse className="avatar-mouth" cx="70" cy="74" rx="7" ry="4" fill="#8c4a3a" />
          ) : (
            <path d="M63 74 Q70 79 77 74" stroke="#8c4a3a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}
        </svg>
        {state === "listening" && (
          <span
            className="absolute right-1 top-1 h-4 w-4 rounded-full bg-[#DC2626] rec-dot"
            aria-label="Recording"
          />
        )}
      </div>
      {state === "thinking" && (
        <div className="absolute -right-14 top-12 flex gap-1.5" aria-label="Thinking">
          <span className="think-dot h-2.5 w-2.5 rounded-full bg-muted-foreground" />
          <span className="think-dot h-2.5 w-2.5 rounded-full bg-muted-foreground [animation-delay:150ms]" />
          <span className="think-dot h-2.5 w-2.5 rounded-full bg-muted-foreground [animation-delay:300ms]" />
        </div>
      )}
      <p className="mt-4 text-lg font-semibold text-foreground">{name}</p>
      <p className="text-sm text-muted-foreground">{title}</p>
    </div>
  );
}

/* ---------------- Views ---------------- */

type View = "setup" | "preparing" | "interview" | "reviewing" | "result";

function Index() {
  const [view, setView] = useState<View>("setup");
  const jdRef = useRef<HTMLTextAreaElement>(null);
  const pickSample = (key: keyof typeof SAMPLE_JDS, label: string) => {
    setJd(SAMPLE_JDS[key]);
    track("sample_jd_used", { role: label });
    requestAnimationFrame(() => {
      jdRef.current?.focus();
      jdRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };
  const [jd, setJd] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [avatarState, setAvatarState] = useState<AvatarState>("thinking");
  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState<
    { question: string; answer: string; probed?: true; initialAnswer?: string; probeAsked?: string }[]
  >([]);
  const [reaction, setReaction] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [persona, setPersona] = useState<Persona>(DEFAULT_PERSONA);
  const [questions, setQuestions] = useState<QuestionItem[]>(QUESTIONS);
  const [debrief, setDebrief] = useState<DebriefData>(HARDCODED_DEBRIEF);
  const [demo, setDemo] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [recording, setRecording] = useState(false);
  const [micDenied, setMicDenied] = useState(false);
  const [speechSupported] = useState(() => {
    if (typeof window === "undefined") return false;
    const w = window as any;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const retryRef = useRef(0);
  const probeRef = useRef<{ initialAnswer: string; probeAsked: string } | null>(null);
  const recognitionRef = useRef<any>(null);
  const speechBaseRef = useRef("");
  const speechFinalRef = useRef("");
  const speechInterimRef = useRef("");
  const speechUsedRef = useRef(false);
  const speechCommittedRef = useRef(false);

  // Commit any pending interim speech into the final transcript exactly once.
  const commitSpeech = () => {
    if (speechCommittedRef.current) return;
    speechCommittedRef.current = true;
    speechFinalRef.current += speechInterimRef.current;
    speechInterimRef.current = "";
    setAnswer(speechBaseRef.current + speechFinalRef.current);
  };
  const interviewSourceRef = useRef<{ source: string; personaTitle: string } | null>(null);
  const debriefSourceRef = useRef<string>("live");
  const interviewStartedFiredRef = useRef(false);
  const unsupportedFiredRef = useRef(false);

  const stopRecording = () => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      try {
        rec.onend = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.stop();
      } catch {
        /* ignore */
      }
      commitSpeech();
    }
    speechInterimRef.current = "";
    setRecording(false);
    setAvatarState("listening");
  };

  const startRecording = () => {
    if (!speechSupported || recording) return;
    const w = window as any;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    let rec: any;
    try {
      rec = new Ctor();
    } catch {
      return;
    }
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-IN";
    speechFinalRef.current = "";
    speechInterimRef.current = "";
    speechCommittedRef.current = false;
    speechBaseRef.current = answer ? answer + (answer.endsWith(" ") ? "" : " ") : "";
    rec.onresult = (e: any) => {
      if (recognitionRef.current !== rec || speechCommittedRef.current) return;
      let interimTranscript = "";
      for (let i = e.resultIndex ?? 0; i < e.results.length; i++) {
        const t = e.results[i][0]?.transcript ?? "";
        if (e.results[i].isFinal) speechFinalRef.current += t;
        else interimTranscript += t;
      }
      speechInterimRef.current = interimTranscript;
      speechUsedRef.current = true;
      const nextAnswer = speechBaseRef.current + speechFinalRef.current + speechInterimRef.current;
      setAnswer(nextAnswer);
      if (nextAnswer.length > 4000) {
        console.error("runaway transcript", { length: nextAnswer.length });
        stopRecording();
        setAnswer(nextAnswer);
      }
    };
    rec.onerror = (e: any) => {
      if (e?.error === "not-allowed" || e?.error === "service-not-allowed") {
        setMicDenied(true);
        track("voice_denied", { reason: "denied" });
      }
      if (recognitionRef.current === rec) commitSpeech();
      stopRecording();
    };
    rec.onend = () => {
      if (recognitionRef.current === rec) {
        commitSpeech();
        stopRecording();
      }
    };
    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      recognitionRef.current = null;
      return;
    }
    setMicDenied(false);
    setRecording(true);
    setAvatarState("listening");
    track("voice_started");
  };

  const question = questions[questionIndex];

  // Hard reset on every question change, with a stale-answer detector.
  const answerRef = useRef(answer);
  answerRef.current = answer;
  useEffect(() => {
    const stale = answerRef.current;
    if (stale.length > 0) {
      console.error("stale answer detected", { questionNumber: questionIndex + 1, length: stale.length });
      track("stale_answer_detected", { question_number: questionIndex + 1 });
    }
    stopRecording();
    speechBaseRef.current = "";
    speechFinalRef.current = "";
    speechInterimRef.current = "";
    answerRef.current = "";
    setAnswer("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIndex]);

  // Speak the question aloud whenever it appears.
  useEffect(() => {
    if (view !== "interview" || !question) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setAvatarState("listening");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(question.question);
    setAvatarState("speaking");
    utter.onend = () => setAvatarState("listening");
    utter.onerror = () => setAvatarState("listening");
    window.speechSynthesis.speak(utter);
    return () => window.speechSynthesis.cancel();
  }, [view, questionIndex, question]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      if (rec) {
        try {
          rec.onend = null;
          rec.stop();
        } catch {
          /* ignore */
        }
      }
    },
    []
  );

  // Fire once when the browser cannot do voice input.
  useEffect(() => {
    if (!speechSupported && !unsupportedFiredRef.current) {
      unsupportedFiredRef.current = true;
      track("voice_denied", { reason: "unsupported" });
    }
  }, [speechSupported]);

  // Fire once when question 1 first renders.
  useEffect(() => {
    if (view !== "interview" || questionIndex !== 0) return;
    if (interviewStartedFiredRef.current || !interviewSourceRef.current) return;
    interviewStartedFiredRef.current = true;
    track("interview_started", {
      source: interviewSourceRef.current.source,
      persona_title: interviewSourceRef.current.personaTitle,
    });
  }, [view, questionIndex]);

  // Fire once when the debrief renders.
  useEffect(() => {
    if (view === "result") {
      track("debrief_viewed", { source: debriefSourceRef.current });
    }
  }, [view]);

  const startInterview = async () => {
    track("jd_submitted", { jd_length: jd.length });
    setView("preparing");
    setAvatarState("thinking");
    const { data, source } = await callAI("questions", jd, HARDCODED_QUESTIONS);
    if (source === "fallback") {
      setDemo(true);
      track("fallback_shown", { task: "questions" });
    }
    const qs: QuestionItem[] =
      Array.isArray(data?.questions) && data.questions.length > 0 ? data.questions : QUESTIONS;
    setQuestions(qs);
    setPersona(data?.persona ?? DEFAULT_PERSONA);
    interviewSourceRef.current = {
      source: source === "fallback" ? "fallback" : "live",
      personaTitle: (data?.persona ?? DEFAULT_PERSONA).title,
    };
    interviewStartedFiredRef.current = false;
    setQuestionIndex(0);
    setView("interview");
  };

  const submitAnswer = async () => {
    if (busy || !answer.trim() || !question) return;
    stopRecording();
    const currentAnswer = answer;
    const currentQuestion = question.question;
    track("question_answered", {
      question_number: questionIndex + 1,
      input_mode: speechUsedRef.current ? "voice" : "typed",
      answer_length: currentAnswer.length,
      attempt: retryRef.current + 1,
    });
    speechUsedRef.current = false;
    setAnswer("");
    setBusy(true);
    setAvatarState("thinking");
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();

    const input = JSON.stringify({
      jd,
      history: answers.map((a) => ({ question: a.question, answer: a.answer })),
      current: { question: currentQuestion, answer: currentAnswer, attempt: retryRef.current + 1 },
    });
    const { data, source } = await callAI("reaction", input, {
      reaction: "Thank you, let's move on.",
      advance: true,
    });
    if (source === "fallback") {
      setDemo(true);
      track("fallback_shown", { task: "reaction" });
    }
    track("reaction_received", {
      question_number: questionIndex + 1,
      advance: data?.advance !== false,
      source: source === "fallback" ? "fallback" : "live",
    });
    const text =
      typeof data?.reaction === "string" && data.reaction
        ? data.reaction
        : "Thank you, let's move on.";
    setReaction(text);

    const advance = async () => {
      setReaction(null);
      setBusy(false);
      if (data?.advance === false && retryRef.current < 1) {
        retryRef.current += 1;
        setRetryCount(retryRef.current);
        probeRef.current = { initialAnswer: currentAnswer, probeAsked: text };
        setAnswer("");
        setAvatarState("listening");
        return;
      }
      retryRef.current = 0;
      setRetryCount(0);
      const probe = probeRef.current;
      probeRef.current = null;
      const newAnswers = [
        ...answers,
        probe
          ? {
              question: currentQuestion,
              answer: currentAnswer,
              probed: true as const,
              initialAnswer: probe.initialAnswer,
              probeAsked: probe.probeAsked,
            }
          : { question: currentQuestion, answer: currentAnswer },
      ];
      setAnswers(newAnswers);
      if (questionIndex + 1 >= questions.length) {
        setView("reviewing");
        setAvatarState("thinking");
        const res = await callAI(
          "debrief",
          JSON.stringify({ jd, transcript: newAnswers }),
          HARDCODED_DEBRIEF
        );
        if (res.source === "fallback") {
          setDemo(true);
          track("fallback_shown", { task: "debrief" });
        }
        debriefSourceRef.current = res.source === "fallback" ? "fallback" : "live";
        setDebrief(
          res.data && Array.isArray(res.data.perAnswer) && Array.isArray(res.data.priorities)
            ? res.data
            : HARDCODED_DEBRIEF
        );
        setView("result");
      } else {
        setQuestionIndex((i) => i + 1);
      }
    };

    if ("speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(text);
      setAvatarState("speaking");
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        advance();
      };
      utter.onend = finish;
      utter.onerror = finish;
      window.speechSynthesis.speak(utter);
      // Safety net in case speech events never fire.
      timers.current.push(setTimeout(finish, 12000));
    } else {
      timers.current.push(setTimeout(advance, 1500));
    }
  };

  const startOver = () => {
    track("restart_clicked");
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setJd("");
    setQuestionIndex(0);
    setAnswers([]);
    setAnswer("");
    setReaction(null);
    setBusy(false);
    setPersona(DEFAULT_PERSONA);
    setQuestions(QUESTIONS);
    setDebrief(HARDCODED_DEBRIEF);
    setDemo(false);
    retryRef.current = 0;
    probeRef.current = null;
    setRetryCount(0);
    setView("setup");
  };

  return (
    <div className="dark min-h-screen bg-background text-foreground">
      {demo && (view === "interview" || view === "result" || view === "reviewing") && (
        <span className="fixed right-4 top-4 z-50 rounded-md bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-500">
          Demo response — live AI unavailable
        </span>
      )}

      {view === "setup" && (
        <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-start px-5 py-8 sm:justify-center sm:px-6 sm:py-16">
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Practise the interview for this exact job.
          </h1>
          <p className="mt-2 text-base text-muted-foreground sm:mt-3 sm:text-lg">
            Paste the job description. You'll be interviewed on what it actually asks for.
          </p>
          <ul className="mt-4 flex w-full flex-col gap-1 text-[13px] text-muted-foreground sm:mt-5 sm:flex-row sm:whitespace-nowrap sm:items-center sm:gap-0 sm:divide-x sm:divide-border">
            <li className="flex items-center gap-2 sm:pr-3">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 11l3 3 8-8" /><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9" /></svg>
              5 questions from your JD
            </li>
            <li className="flex items-center gap-2 sm:px-3">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0" /><path d="M12 17v5" /></svg>
              Answer by voice or typing
            </li>
            <li className="flex items-center gap-2 sm:pl-3">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              A debrief quoting your own words
            </li>
          </ul>
          <label htmlFor="jd" className="sr-only">
            Job description
          </label>
          <textarea
            ref={jdRef}
            id="jd"
            rows={5}
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the full job description here…"
            className="mt-4 min-h-[140px] h-[140px] w-full resize-y overflow-y-auto rounded-xl border border-input bg-card p-4 text-base sm:mt-5 leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {jd.trim().length > 0 && jd.trim().length < 100 && (
            <p className="mt-2 text-sm text-muted-foreground">
              Paste a bit more — we need the full job description to ask real questions.
            </p>
          )}
          <div className="mt-4">
            <p className="text-sm text-muted-foreground">No job description handy? Try one of these:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SAMPLE_PILLS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => pickSample(p.key, p.label)}
                  className="rounded-full border border-foreground/30 px-4 py-2 text-sm text-foreground/90 transition-colors hover:border-foreground/70 hover:bg-foreground/10 hover:text-foreground"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <button
            disabled={jd.trim().length < 100}
            onClick={startInterview}
            className="mt-5 rounded-xl bg-[#DC2626] px-6 py-4 text-lg font-semibold text-white transition-opacity sm:mt-6 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Start interview
          </button>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Takes about 8 minutes · No sign-up · Nothing is saved
          </p>
        </main>
      )}

      {view === "preparing" && (
        <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-6 py-16">
          <Avatar state="thinking" name={DEFAULT_PERSONA.name} title={DEFAULT_PERSONA.title} />
          <p className="mt-8 text-lg text-muted-foreground">Reading the job description…</p>
        </main>
      )}

      {view === "interview" && question && (
        <main className="mx-auto grid min-h-screen w-full max-w-5xl gap-10 px-6 py-12 md:grid-cols-[240px_1fr] md:items-center">
          <div className="flex justify-center md:justify-start">
            <Avatar state={avatarState} name={persona.name} title={persona.title} />
          </div>
          <section aria-live="polite">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
              Question {questionIndex + 1} of {questions.length}
            </p>
            <h2 className="mt-3 text-2xl font-semibold leading-snug sm:text-3xl">
              {question.question}
            </h2>
            <p className="mt-3 text-sm font-medium text-[#DC2626]">
              From the JD: {question.jdLine}
            </p>

            {reaction ? (
              <p className="mt-8 text-xl text-muted-foreground">{reaction}</p>
            ) : (
              <div className="mt-8">
                <label htmlFor="answer" className="mb-2 block text-base font-medium">
                  Your answer
                </label>
                <textarea
                  id="answer"
                  rows={6}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer as you would say it…"
                  className="w-full rounded-xl border border-input bg-card p-4 text-base leading-relaxed placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {!speechSupported && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Voice input works best in Chrome. Type your answer here.
                  </p>
                )}
                {micDenied && (
                  <p className="mt-2 text-sm text-amber-500">
                    Mic blocked — type your answer instead
                  </p>
                )}
                <div className="mt-4 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  {speechSupported && (
                    <button
                      onClick={recording ? stopRecording : startRecording}
                      className={cn(
                        "inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-6 py-3 text-base font-semibold transition-colors duration-300 sm:w-auto sm:order-2",
                        answer.trim()
                          ? "border-input text-foreground"
                          : "border-[#DC2626] bg-[#DC2626] text-white sm:border-input sm:bg-transparent sm:text-foreground",
                      )}
                    >
                      {recording && (
                        <span
                          className={cn(
                            "rec-dot inline-block h-2.5 w-2.5 rounded-full",
                            answer.trim()
                              ? "bg-[#DC2626]"
                              : "bg-white sm:bg-[#DC2626]",
                          )}
                        />
                      )}
                      {recording ? "⏹ Stop" : "🎤 Speak your answer"}
                    </button>
                  )}
                  <button
                    onClick={submitAnswer}
                    disabled={busy || !answer.trim()}
                    className={cn(
                      "min-h-[44px] w-full rounded-xl border px-6 py-3 text-base font-semibold transition-colors duration-300 sm:w-auto sm:order-1",
                      answer.trim()
                        ? "border-[#DC2626] bg-[#DC2626] text-white"
                        : "border-input text-foreground sm:border-[#DC2626] sm:bg-[#DC2626] sm:text-white",
                      "disabled:cursor-not-allowed disabled:opacity-40",
                    )}
                  >
                    Submit answer
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>
      )}

      {view === "reviewing" && (
        <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-6 py-16">
          <Avatar state="thinking" name={persona.name} title={persona.title} />
          <p className="mt-8 text-lg text-muted-foreground">Reviewing what you said…</p>
        </main>
      )}

      {view === "result" && (
        <main className="mx-auto w-full max-w-3xl px-6 py-16">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Your debrief</h1>
          <p className="mt-2 text-muted-foreground">
            {answers.length} answers reviewed against what the job description actually asked for.
          </p>

          <div className="mt-10 space-y-8">
            {debrief.perAnswer.map((d, i) => (
              <article key={i} className="rounded-2xl border border-border bg-card p-6">
                <span className="inline-block rounded-md bg-[#DC2626]/15 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-[#DC2626]">
                  JD: {d.jdRequirement}
                </span>
                <h2 className="mt-3 text-xl font-semibold leading-snug">
                  {questions[i]?.question ?? answers[i]?.question ?? `Answer ${i + 1}`}
                </h2>
                <blockquote className="mt-4 border-l-2 border-border pl-4 italic text-muted-foreground">
                  “{d.quote}”
                </blockquote>
                <p className="mt-4 text-base leading-relaxed">
                  <span className="font-semibold">Why this was weak: </span>
                  {d.whyWeak}
                </p>
                <div className="mt-4 rounded-xl bg-secondary p-4">
                  <p className="text-base leading-relaxed">
                    <span className="font-semibold">Stronger version: </span>
                    {d.strongerVersion}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <section className="mt-12">
            <h2 className="text-2xl font-bold">Your top 3 priorities</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-6 text-lg leading-relaxed">
              {debrief.priorities.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ol>
          </section>

          <button
            onClick={startOver}
            className="mt-12 rounded-xl bg-[#DC2626] px-6 py-4 text-lg font-semibold text-white"
          >
            Start over
          </button>
        </main>
      )}
    </div>
  );
}
