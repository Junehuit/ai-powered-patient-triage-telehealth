"use server";

import { IntakeStatus, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logAudit } from "@/lib/audit";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { runTriage } from "@/lib/triage/runTriage";
import { intakeResponsesSchema } from "@/lib/triage/schema";

function parseIntakeForm(formData: FormData) {
  const symptoms = formData.getAll("symptoms").map(String);
  const redFlags = {
    chestPain: formData.get("chestPain") === "on",
    difficultyBreathing: formData.get("difficultyBreathing") === "on",
    severeHeadache: formData.get("severeHeadache") === "on",
    confusion: formData.get("confusion") === "on",
    uncontrolledBleeding: formData.get("uncontrolledBleeding") === "on",
    suicidalIdeation: formData.get("suicidalIdeation") === "on",
  };

  return intakeResponsesSchema.safeParse({
    chiefComplaint: String(formData.get("chiefComplaint") ?? ""),
    duration: String(formData.get("duration") ?? "less_than_24h"),
    symptoms,
    redFlags,
    vitals: {
      temperature: String(formData.get("temperature") ?? "") || undefined,
      heartRate: String(formData.get("heartRate") ?? "") || undefined,
      bloodPressure: String(formData.get("bloodPressure") ?? "") || undefined,
    },
    additionalNotes: String(formData.get("additionalNotes") ?? "") || undefined,
  });
}

export async function createIntakeAction() {
  const session = await requireRole([Role.PATIENT]);
  const intake = await prisma.intakeSession.create({
    data: {
      patientId: session.user.id,
      status: IntakeStatus.DRAFT,
      responses: {},
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "INTAKE_CREATE",
    entityType: "IntakeSession",
    entityId: intake.id,
  });

  redirect(`/patient/intake/${intake.id}`);
}

export async function saveIntakeDraftAction(
  intakeId: string,
  formData: FormData,
) {
  const session = await requireRole([Role.PATIENT]);
  const parsed = parseIntakeForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const intake = await prisma.intakeSession.findFirst({
    where: { id: intakeId, patientId: session.user.id, status: IntakeStatus.DRAFT },
  });
  if (!intake) return { error: { _form: ["Intake not found or already submitted."] } };

  await prisma.intakeSession.update({
    where: { id: intakeId },
    data: { responses: parsed.data },
  });

  revalidatePath(`/patient/intake/${intakeId}`);
  return { ok: true };
}

export async function submitIntakeAction(
  intakeId: string,
  formData: FormData,
): Promise<void> {
  const session = await requireRole([Role.PATIENT]);
  const parsed = parseIntakeForm(formData);
  if (!parsed.success) {
    redirect(`/patient/intake/${intakeId}?error=validation`);
  }

  const intake = await prisma.intakeSession.findFirst({
    where: { id: intakeId, patientId: session.user.id, status: IntakeStatus.DRAFT },
  });
  if (!intake) {
    redirect(`/patient/intake/${intakeId}?error=not_found`);
  }

  const triage = await runTriage(parsed.data);

  await prisma.$transaction(async (tx) => {
    await tx.intakeSession.update({
      where: { id: intakeId },
      data: {
        responses: parsed.data,
        status: IntakeStatus.SUBMITTED,
        submittedAt: new Date(),
      },
    });

    await tx.triageResult.create({
      data: {
        intakeSessionId: intakeId,
        urgency: triage.urgency,
        summary: triage.summary,
        patientGuidance: triage.patientGuidance,
        structured: triage.structured,
        model: triage.model,
      },
    });
  });

  await logAudit({
    actorId: session.user.id,
    action: "INTAKE_SUBMIT",
    entityType: "IntakeSession",
    entityId: intakeId,
    metadata: { model: triage.model, urgency: triage.urgency },
  });

  revalidatePath("/patient");
  redirect(`/patient/intake/${intakeId}`);
}

export async function updateIntakeStatusAction(
  intakeId: string,
  status: IntakeStatus,
) {
  const session = await requireRole([Role.CLINICIAN, Role.ADMIN]);

  await prisma.intakeSession.update({
    where: { id: intakeId },
    data: { status },
  });

  await logAudit({
    actorId: session.user.id,
    action: "INTAKE_STATUS_UPDATE",
    entityType: "IntakeSession",
    entityId: intakeId,
    metadata: { status },
  });

  revalidatePath("/clinician");
  revalidatePath(`/clinician/intake/${intakeId}`);
}
