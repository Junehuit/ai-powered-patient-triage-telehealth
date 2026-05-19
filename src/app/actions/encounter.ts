"use server";

import { EncounterStatus, IntakeStatus, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { logAudit } from "@/lib/audit";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

function generateRoomSlug() {
  return `bayo-${randomBytes(12).toString("hex")}`;
}

export async function startEncounterAction(intakeId: string) {
  const session = await requireRole([Role.CLINICIAN, Role.ADMIN]);

  const intake = await prisma.intakeSession.findUnique({
    where: { id: intakeId },
    include: { encounters: true },
  });
  if (!intake) throw new Error("Intake not found");

  let encounter = intake.encounters.find(
    (e) => e.clinicianId === session.user.id && e.status !== EncounterStatus.COMPLETED,
  );

  if (!encounter) {
    encounter = await prisma.encounter.create({
      data: {
        intakeSessionId: intakeId,
        clinicianId: session.user.id,
        status: EncounterStatus.ACTIVE,
        jitsiRoomSlug: generateRoomSlug(),
        startedAt: new Date(),
      },
    });
  } else if (encounter.status === EncounterStatus.SCHEDULED) {
    encounter = await prisma.encounter.update({
      where: { id: encounter.id },
      data: { status: EncounterStatus.ACTIVE, startedAt: new Date() },
    });
  }

  await prisma.intakeSession.update({
    where: { id: intakeId },
    data: { status: IntakeStatus.IN_REVIEW },
  });

  await logAudit({
    actorId: session.user.id,
    action: "ENCOUNTER_START",
    entityType: "Encounter",
    entityId: encounter.id,
    metadata: { intakeId },
  });

  revalidatePath(`/clinician/intake/${intakeId}`);
  redirect(`/visit/${encounter.id}`);
}

export async function completeEncounterAction(encounterId: string) {
  const session = await requireRole([Role.CLINICIAN, Role.ADMIN]);

  const encounter = await prisma.encounter.update({
    where: { id: encounterId, clinicianId: session.user.id },
    data: {
      status: EncounterStatus.COMPLETED,
      completedAt: new Date(),
    },
  });

  await logAudit({
    actorId: session.user.id,
    action: "ENCOUNTER_COMPLETE",
    entityType: "Encounter",
    entityId: encounterId,
  });

  revalidatePath(`/clinician/intake/${encounter.intakeSessionId}`);
  redirect(`/clinician/intake/${encounter.intakeSessionId}`);
}
