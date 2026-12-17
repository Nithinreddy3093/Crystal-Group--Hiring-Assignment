import {
  EmployeeCoachingReport,
  PerformanceReview,
  ReviewDraftAnalysis,
  TeamMember,
  TeamPulseReport,
} from "./types";

export type AIProvider = "gemini" | "groq";

interface AICredentials {
  provider: AIProvider;
  apiKey: string;
  model: string;
}

export function resolveAICredentials(
  overrideKey?: string | null,
  overrideProvider?: string | null
): AICredentials | null {
  const cleanOverrideKey = overrideKey?.trim() || "";
  const requestedProvider = (
    overrideProvider ||
    process.env.AI_PROVIDER ||
    ""
  )
    .toLowerCase()
    .trim();

  if (cleanOverrideKey) {
    const provider: AIProvider =
      requestedProvider === "groq" || cleanOverrideKey.startsWith("gsk_")
        ? "groq"
        : "gemini";
    return {
      provider,
      apiKey: cleanOverrideKey,
      model:
        provider === "groq"
          ? process.env.GROQ_MODEL || "llama-3.3-70b-versatile"
          : process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    };
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const groqKey = process.env.GROQ_API_KEY?.trim() || "";

  const isRealKey = (k: string) =>
    k.length > 10 && !k.includes("your-free-") && !k.includes("your-");

  if (requestedProvider === "groq" && isRealKey(groqKey)) {
    return {
      provider: "groq",
      apiKey: groqKey,
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    };
  }

  if (isRealKey(geminiKey)) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    };
  }

  if (isRealKey(groqKey)) {
    return {
      provider: "groq",
      apiKey: groqKey,
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    };
  }

  return null;
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

const GEMINI_FALLBACK_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-3-flash-preview",
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function discoverGeminiFlashModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      models?: Array<{
        name?: string;
        supportedGenerationMethods?: string[];
      }>;
    };
    return (data.models ?? [])
      .filter(
        (m) =>
          m.name &&
          m.supportedGenerationMethods?.includes("generateContent") &&
          m.name.includes("gemini") &&
          m.name.includes("flash") &&
          !m.name.includes("tts") &&
          !m.name.includes("image") &&
          !m.name.includes("audio")
      )
      .map((m) => (m.name as string).replace(/^models\//, ""))
      .slice(0, 6);
  } catch {
    return [];
  }
}

async function callGeminiOnce<T>(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<{ ok: true; data: T; providerLabel: string } | { ok: false; status: number; errText: string }> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return { ok: false, status: res.status, errText };
  }

  const payload = await res.json();
  const text: string | undefined =
    payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    return { ok: false, status: 502, errText: "Gemini API returned an empty response." };
  }

  const parsed = JSON.parse(extractJsonObject(text)) as T;
  return { ok: true, data: parsed, providerLabel: `Gemini (${model})` };
}

async function callGroqJson<T>(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<{ data: T; providerLabel: string }> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API error (${res.status}): ${errText.slice(0, 260)}`);
  }

  const payload = await res.json();
  const text: string | undefined = payload?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("Groq API returned an empty response.");
  }
  const parsed = JSON.parse(extractJsonObject(text)) as T;
  return { data: parsed, providerLabel: `Groq (${model})` };
}

async function callFreeAIJson<T>(
  creds: AICredentials,
  systemPrompt: string,
  userPrompt: string
): Promise<{ data: T; providerLabel: string }> {
  if (creds.provider === "gemini") {
    const staticCandidates = Array.from(
      new Set([creds.model, ...GEMINI_FALLBACK_MODELS])
    );

    let lastStatus = 500;
    let lastErr = "Gemini request failed.";
    let hadTransientOverload = false;
    const tried = new Set<string>();

    const tryModels = async (models: string[]) => {
      for (const model of models) {
        if (tried.has(model)) continue;
        tried.add(model);

        for (let attempt = 0; attempt < 2; attempt++) {
          const result = await callGeminiOnce<T>(
            creds.apiKey,
            model,
            systemPrompt,
            userPrompt
          );
          if (result.ok) {
            return { data: result.data, providerLabel: result.providerLabel };
          }

          lastStatus = result.status;
          lastErr = result.errText;
          if (result.status === 503 || result.status === 429) {
            hadTransientOverload = true;
            if (attempt === 0) {
              await sleep(650);
              continue;
            }
          }
          break;
        }

        if (lastStatus === 401 || lastStatus === 403) {
          return null;
        }
      }
      return null;
    };

    const primaryRes = await tryModels(staticCandidates);
    if (primaryRes) return primaryRes;

    if (lastStatus !== 401 && lastStatus !== 403) {
      const discovered = await discoverGeminiFlashModels(creds.apiKey);
      const dynamicRes = await tryModels(discovered);
      if (dynamicRes) return dynamicRes;
    }

    // Optional automatic fallback to Groq if configured on server
    const groqKey = process.env.GROQ_API_KEY?.trim() || "";
    if (groqKey.length > 10 && !groqKey.includes("your-")) {
      return callGroqJson<T>(
        groqKey,
        process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        systemPrompt,
        userPrompt
      );
    }

    if (hadTransientOverload) {
      throw new Error(
        "Gemini free tier is experiencing a temporary demand spike (503). Please try again in a few seconds."
      );
    }

    throw new Error(`Gemini API error (${lastStatus}): ${lastErr.slice(0, 260)}`);
  }

  return callGroqJson<T>(creds.apiKey, creds.model, systemPrompt, userPrompt);
}

export async function analyzeReviewDraft(params: {
  creds: AICredentials;
  employee: TeamMember;
  reviewMonth: string;
  scores: { output_quality: number; attendance: number; teamwork: number };
  draftComment: string;
  history: PerformanceReview[];
}): Promise<ReviewDraftAnalysis> {
  const { creds, employee, reviewMonth, scores, draftComment, history } = params;

  const systemPrompt = `You are a pragmatic HR & Operations Performance Coach for Crystal Group (a Cold Chain Solution company).
Your job is to help managers write calibrated, specific, fair, and actionable monthly check-in feedback.
Respond strictly as valid JSON matching this schema:
{
  "alignmentStatus": "aligned" | "minor_gap" | "mismatch",
  "alignmentNote": "string (1-2 sentences checking whether the comment tone and specifics match the 1-5 scores)",
  "clarityScore": number (integer 1 to 10 measuring specificity and actionability of the manager's draft),
  "missingDimensions": ["string" (any scored dimension <=2 or >=5 that the draft fails to mention)],
  "improvedComment": "string (2-4 concise, natural sentences using Situation-Behavior-Impact framing + a constructive next step, preserving the manager's facts without inventing fake events)",
  "actionItems": ["string", "string"]
}`;

  const historySummary =
    history.length > 0
      ? history
          .slice(0, 4)
          .map(
            (r) =>
              `- ${r.review_month}: Output=${r.output_quality}/5, Attendance=${r.attendance}/5, Teamwork=${r.teamwork}/5 | "${r.comment}"`
          )
          .join("\n")
      : "No prior monthly reviews on record.";

  const userPrompt = `Employee: ${employee.name} (${employee.title}, ${employee.department})
Review Month: ${reviewMonth}
Current 1-5 Scores:
- Output Quality: ${scores.output_quality}/5
- Attendance: ${scores.attendance}/5
- Teamwork: ${scores.teamwork}/5

Manager Draft Comment:
"${draftComment}"

Recent Historical Reviews:
${historySummary}

Evaluate score-comment alignment, identify unaddressed low/standout scores, and write an improved, actionable version of the comment without fabricating facts.`;

  const { data, providerLabel } = await callFreeAIJson<Omit<ReviewDraftAnalysis, "provider">>(
    creds,
    systemPrompt,
    userPrompt
  );

  return {
    ...data,
    provider: providerLabel,
  };
}

export async function generateTeamPulse(params: {
  creds: AICredentials;
  reviews: PerformanceReview[];
  teamSize: number;
}): Promise<TeamPulseReport> {
  const { creds, reviews, teamSize } = params;

  const systemPrompt = `You are an Operations People Analyst for Crystal Group (20-person Cold Chain team).
Analyze monthly check-in scores and manager comments to surface real operational risks, score dips, and actionable manager talking points.
Respond strictly as valid JSON matching this schema:
{
  "headline": "string (1 crisp executive sentence on team health)",
  "attentionNeeded": [
    {
      "employeeId": "string",
      "employeeName": "string",
      "reason": "string (concise data-backed reason, e.g. 2-month attendance dip)",
      "suggestedAction": "string (concrete 1:1 action)"
    }
  ],
  "topPerformers": [
    {
      "employeeName": "string",
      "highlight": "string (concise reason from reviews)"
    }
  ],
  "lowestDimension": "Output Quality" | "Attendance" | "Teamwork",
  "managerTalkingPoints": ["string", "string", "string"]
}`;

  const compactReviews = reviews
    .slice(0, 60)
    .map(
      (r) =>
        `[${r.review_month}] ${r.employee_id} ${r.employee_name} (${r.department}): Q=${r.output_quality}, A=${r.attendance}, T=${r.teamwork}, Avg=${r.overall_score} | "${r.comment}"`
    )
    .join("\n");

  const userPrompt = `Team Size: ${teamSize} employees
Total Recorded Reviews: ${reviews.length}

Reviews (newest first):
${compactReviews}

Identify up to 3 employees needing manager attention (e.g., declining trend or score <= 3), up to 3 top performers, the lowest overall dimension, and 3 practical talking points for the manager.`;

  const { data, providerLabel } = await callFreeAIJson<Omit<TeamPulseReport, "provider">>(
    creds,
    systemPrompt,
    userPrompt
  );

  return {
    ...data,
    provider: providerLabel,
  };
}

export async function generateEmployeeCoaching(params: {
  creds: AICredentials;
  employee: TeamMember;
  reviews: PerformanceReview[];
}): Promise<EmployeeCoachingReport> {
  const { creds, employee, reviews } = params;

  const systemPrompt = `You are a supportive, practical Career & Performance Coach for an employee at Crystal Group (Cold Chain Solution company).
Synthesize the employee's monthly check-in history into clear growth guidance and 1:1 preparation questions.
Respond strictly as valid JSON matching this schema:
{
  "trajectorySummary": "string (2-3 plain-language sentences summarizing score trajectory and manager feedback)",
  "topStrength": "string (concise strength grounded in their reviews)",
  "focusArea": "string (constructive growth area grounded in scores/comments)",
  "nextMonthGoals": ["string", "string", "string"],
  "oneOnOneQuestions": ["string", "string"]
}`;

  const timelineText = reviews
    .map(
      (r) =>
        `${r.review_month}: Output Quality=${r.output_quality}/5, Attendance=${r.attendance}/5, Teamwork=${r.teamwork}/5 (Overall ${r.overall_score}/5)\nManager Comment: "${r.comment}"`
    )
    .join("\n\n");

  const userPrompt = `Employee: ${employee.name} — ${employee.title} (${employee.department})
Review History (newest first):
${timelineText}

Generate an honest, practical coaching brief and 2 thoughtful questions for their next 1:1 with their manager.`;

  const { data, providerLabel } = await callFreeAIJson<
    Omit<EmployeeCoachingReport, "provider">
  >(creds, systemPrompt, userPrompt);

  return {
    ...data,
    provider: providerLabel,
  };
}
