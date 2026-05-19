import { UrgencyLevel } from "@prisma/client";
import OpenAI from "openai";
import {
  DURATION_LABELS,
  type IntakeResponses,
  triageOutputSchema,
  type TriageOutput,
} from "@/lib/triage/schema";

export async function runOpenAITriage(
  responses: IntakeResponses,
): Promise<TriageOutput | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey?.trim()) return null;

  const client = new OpenAI({ apiKey });

  const payload = {
    chiefComplaint: responses.chiefComplaint,
    duration: DURATION_LABELS[responses.duration],
    symptoms: responses.symptoms,
    redFlags: responses.redFlags,
    vitals: responses.vitals,
    additionalNotes: responses.additionalNotes,
  };

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a clinical documentation assistant for a telehealth triage platform.
Produce JSON only with keys: urgency, summary, patientGuidance, structured.
urgency must be one of: EMERGENT, URGENT, SOON, ROUTINE.
summary: concise clinician-facing intake summary (no definitive diagnosis).
patientGuidance: plain-language next steps for the patient; always mention calling emergency services for life-threatening symptoms.
structured: { symptomBullets: string[], redFlags: string[], suggestedDisposition: string, differentialsForDiscussion?: string[] }.
Never claim to diagnose. Flag red flags clearly. If any red flag is true, urgency should be EMERGENT or URGENT.`,
      },
      {
        role: "user",
        content: JSON.stringify(payload),
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const urgency =
      typeof parsed.urgency === "string" &&
      Object.values(UrgencyLevel).includes(parsed.urgency as UrgencyLevel)
        ? (parsed.urgency as UrgencyLevel)
        : UrgencyLevel.ROUTINE;

    const result = triageOutputSchema.safeParse({
      urgency,
      summary: parsed.summary,
      patientGuidance: parsed.patientGuidance,
      structured: parsed.structured,
    });

    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
