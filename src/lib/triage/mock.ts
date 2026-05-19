import { UrgencyLevel } from "@prisma/client";
import {
  DURATION_LABELS,
  type IntakeResponses,
  type TriageOutput,
} from "@/lib/triage/schema";

const EMERGENCY_KEYWORDS = [
  "chest pain",
  "can't breathe",
  "cannot breathe",
  "stroke",
  "unconscious",
  "severe bleeding",
  "suicid",
];

const URGENT_KEYWORDS = [
  "fever",
  "vomit",
  "dehydrat",
  "infection",
  "worsening",
  "severe pain",
];

function hasRedFlag(responses: IntakeResponses): string[] {
  const flags: string[] = [];
  const rf = responses.redFlags;
  if (rf.chestPain) flags.push("Chest pain or pressure");
  if (rf.difficultyBreathing) flags.push("Difficulty breathing");
  if (rf.severeHeadache) flags.push("Sudden severe headache");
  if (rf.confusion) flags.push("Confusion or altered mental status");
  if (rf.uncontrolledBleeding) flags.push("Uncontrolled bleeding");
  if (rf.suicidalIdeation) flags.push("Thoughts of self-harm");
  return flags;
}

function keywordScore(text: string): number {
  const lower = text.toLowerCase();
  if (EMERGENCY_KEYWORDS.some((k) => lower.includes(k))) return 3;
  if (URGENT_KEYWORDS.some((k) => lower.includes(k))) return 2;
  return 0;
}

export function runMockTriage(responses: IntakeResponses): TriageOutput {
  const redFlags = hasRedFlag(responses);
  const complaint = responses.chiefComplaint;
  const notes = responses.additionalNotes ?? "";
  const combined = `${complaint} ${notes} ${responses.symptoms.join(" ")}`;

  let urgency: UrgencyLevel = UrgencyLevel.ROUTINE;

  if (redFlags.length > 0 || keywordScore(combined) >= 3) {
    urgency = UrgencyLevel.EMERGENT;
  } else if (
    responses.duration === "less_than_24h" &&
    keywordScore(combined) >= 2
  ) {
    urgency = UrgencyLevel.URGENT;
  } else if (
    responses.duration === "less_than_24h" ||
    responses.duration === "1_3_days"
  ) {
    urgency = UrgencyLevel.SOON;
  }

  const symptomBullets = [
    `Chief complaint: ${complaint}`,
    `Duration: ${DURATION_LABELS[responses.duration]}`,
    ...responses.symptoms.map((s) => `Reported symptom: ${s}`),
  ];

  if (responses.vitals?.temperature) {
    symptomBullets.push(`Temperature: ${responses.vitals.temperature}`);
  }
  if (responses.vitals?.heartRate) {
    symptomBullets.push(`Heart rate: ${responses.vitals.heartRate}`);
  }
  if (responses.vitals?.bloodPressure) {
    symptomBullets.push(`Blood pressure: ${responses.vitals.bloodPressure}`);
  }

  const dispositionMap: Record<UrgencyLevel, string> = {
    EMERGENT:
      "Consider immediate emergency department evaluation or EMS activation.",
    URGENT: "Consider same-day urgent care or ED evaluation per protocol.",
    SOON: "Consider telehealth or clinic visit within 24–48 hours.",
    ROUTINE: "Consider scheduled primary care or telehealth when convenient.",
  };

  const summary = [
    "AI-assisted intake summary (rules engine — clinician review required).",
    "",
    `Urgency band: ${urgency}.`,
    redFlags.length
      ? `Red flags documented: ${redFlags.join("; ")}.`
      : "No structured red flags selected.",
    notes ? `Patient notes: ${notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const patientGuidance = buildPatientGuidance(urgency, redFlags);

  return {
    urgency,
    summary,
    patientGuidance,
    structured: {
      symptomBullets,
      redFlags,
      suggestedDisposition: dispositionMap[urgency],
      differentialsForDiscussion: [
        "Not a diagnosis — discuss differential with patient in visit.",
      ],
    },
  };
}

function buildPatientGuidance(
  urgency: UrgencyLevel,
  redFlags: string[],
): string {
  const emergency =
    "If you have chest pain, trouble breathing, signs of stroke, severe bleeding, or thoughts of harming yourself, call emergency services (e.g. 911) now — do not wait for this app.";

  if (urgency === UrgencyLevel.EMERGENT || redFlags.length > 0) {
    return `${emergency}\n\nBased on your answers, your symptoms may need urgent in-person or emergency care. A clinician will review your intake; this is not a diagnosis.`;
  }

  if (urgency === UrgencyLevel.URGENT) {
    return `${emergency}\n\nYour intake suggests you may need care today. A clinician will review your information and may invite you to a video visit.`;
  }

  if (urgency === UrgencyLevel.SOON) {
    return `${emergency}\n\nYour intake suggests scheduling care within the next day or two. A clinician will review your summary and guide next steps.`;
  }

  return `${emergency}\n\nYour intake has been submitted for clinician review. You may be offered a telehealth visit or other follow-up — this app does not replace medical advice from a licensed provider.`;
}
