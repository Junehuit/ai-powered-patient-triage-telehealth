import Link from "next/link";
import { IntakeStatus } from "@prisma/client";
import { notFound } from "next/navigation";
import { startEncounterAction } from "@/app/actions/encounter";
import { updateIntakeStatusAction } from "@/app/actions/intake";
import { logAudit } from "@/lib/audit";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  DURATION_LABELS,
  intakeResponsesSchema,
  type TriageStructured,
} from "@/lib/triage/schema";
import {
  Button,
  Card,
  Disclaimer,
  UrgencyBadge,
} from "@/components/ui";

export default async function ClinicianIntakeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const intake = await prisma.intakeSession.findUnique({
    where: { id },
    include: {
      triageResult: true,
      patient: { include: { patientProfile: true } },
      encounters: { include: { clinician: { include: { clinicianProfile: true } } } },
    },
  });

  if (!intake) notFound();

  await logAudit({
    actorId: session!.user!.id,
    action: "INTAKE_VIEW",
    entityType: "IntakeSession",
    entityId: id,
  });

  const responses = intakeResponsesSchema.safeParse(intake.responses);
  const structured = intake.triageResult?.structured as TriageStructured | undefined;
  const activeEncounter = intake.encounters.find((e) => e.status !== "COMPLETED");

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Link href="/clinician" className="text-sm text-teal-700 hover:underline">
        ← Back to queue
      </Link>

      <Disclaimer />

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-teal-900">Intake review</h1>
            <p className="text-slate-600">
              Patient:{" "}
              {intake.patient.patientProfile?.displayName ?? intake.patient.email}
            </p>
            <p className="text-sm text-slate-500">
              Submitted: {intake.submittedAt?.toLocaleString() ?? "Draft"}
            </p>
          </div>
          {intake.triageResult && (
            <UrgencyBadge urgency={intake.triageResult.urgency} />
          )}
        </div>

        {responses.success && (
          <div className="mt-6 space-y-2 text-sm">
            <p>
              <span className="font-medium">Chief complaint:</span>{" "}
              {responses.data.chiefComplaint}
            </p>
            <p>
              <span className="font-medium">Duration:</span>{" "}
              {DURATION_LABELS[responses.data.duration]}
            </p>
            {responses.data.symptoms.length > 0 && (
              <p>
                <span className="font-medium">Symptoms:</span>{" "}
                {responses.data.symptoms.join(", ")}
              </p>
            )}
          </div>
        )}
      </Card>

      {intake.triageResult && (
        <Card>
          <h2 className="font-semibold text-teal-800">AI-assisted summary</h2>
          <p className="mt-1 text-xs text-slate-500">
            Model: {intake.triageResult.model} — for clinician consideration only
          </p>
          <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm text-slate-800">
            {intake.triageResult.summary}
          </pre>
          {structured && (
            <div className="mt-4 space-y-3 text-sm">
              <p>
                <span className="font-medium">Suggested disposition:</span>{" "}
                {structured.suggestedDisposition}
              </p>
              {structured.redFlags.length > 0 && (
                <p>
                  <span className="font-medium text-red-800">Red flags:</span>{" "}
                  {structured.redFlags.join("; ")}
                </p>
              )}
              <ul className="list-disc pl-5 text-slate-700">
                {structured.symptomBullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      <Card>
        <h2 className="font-semibold text-teal-800">Actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {intake.status === IntakeStatus.SUBMITTED && (
            <form action={updateIntakeStatusAction.bind(null, id, IntakeStatus.IN_REVIEW)}>
              <Button type="submit" variant="secondary">
                Mark in review
              </Button>
            </form>
          )}
          {intake.status !== IntakeStatus.CLOSED && (
            <form action={updateIntakeStatusAction.bind(null, id, IntakeStatus.CLOSED)}>
              <Button type="submit" variant="secondary">
                Close intake
              </Button>
            </form>
          )}
          {activeEncounter ? (
            <Link href={`/visit/${activeEncounter.id}`}>
              <Button>Open video visit</Button>
            </Link>
          ) : (
            <form action={startEncounterAction.bind(null, id)}>
              <Button type="submit">Start video visit</Button>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
}
