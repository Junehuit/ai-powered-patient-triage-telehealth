import { UrgencyLevel } from "@prisma/client";
import { z } from "zod";

export const intakeResponsesSchema = z.object({
  chiefComplaint: z.string().min(3, "Describe your main concern"),
  duration: z.enum([
    "less_than_24h",
    "1_3_days",
    "4_7_days",
    "more_than_week",
  ]),
  symptoms: z.array(z.string()).default([]),
  redFlags: z.object({
    chestPain: z.boolean(),
    difficultyBreathing: z.boolean(),
    severeHeadache: z.boolean(),
    confusion: z.boolean(),
    uncontrolledBleeding: z.boolean(),
    suicidalIdeation: z.boolean(),
  }),
  vitals: z
    .object({
      temperature: z.string().optional(),
      heartRate: z.string().optional(),
      bloodPressure: z.string().optional(),
    })
    .optional(),
  additionalNotes: z.string().optional(),
});

export type IntakeResponses = z.infer<typeof intakeResponsesSchema>;

export const triageStructuredSchema = z.object({
  symptomBullets: z.array(z.string()),
  redFlags: z.array(z.string()),
  suggestedDisposition: z.string(),
  differentialsForDiscussion: z.array(z.string()).optional(),
});

export type TriageStructured = z.infer<typeof triageStructuredSchema>;

export const triageOutputSchema = z.object({
  urgency: z.nativeEnum(UrgencyLevel),
  summary: z.string(),
  patientGuidance: z.string(),
  structured: triageStructuredSchema,
});

export type TriageOutput = z.infer<typeof triageOutputSchema>;

export const DURATION_LABELS: Record<IntakeResponses["duration"], string> = {
  less_than_24h: "Less than 24 hours",
  "1_3_days": "1–3 days",
  "4_7_days": "4–7 days",
  more_than_week: "More than a week",
};

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  EMERGENT: "Emergent — seek emergency care now",
  URGENT: "Urgent — care needed within hours",
  SOON: "Soon — schedule care within 1–2 days",
  ROUTINE: "Routine — non-urgent follow-up",
};
