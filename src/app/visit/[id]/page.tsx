import Link from "next/link";
import { Role } from "@prisma/client";
import { notFound } from "next/navigation";
import { completeEncounterAction } from "@/app/actions/encounter";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jitsiRoomUrl } from "@/lib/jitsi";
import { Button, Card, Disclaimer } from "@/components/ui";

export default async function VisitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const encounter = await prisma.encounter.findUnique({
    where: { id },
    include: {
      intakeSession: {
        include: {
          patient: { include: { patientProfile: true } },
        },
      },
      clinician: { include: { clinicianProfile: true } },
    },
  });

  if (!encounter) notFound();

  const isClinician =
    session?.user?.role === Role.CLINICIAN || session?.user?.role === Role.ADMIN;
  const isPatient =
    session?.user?.role === Role.PATIENT &&
    encounter.intakeSession.patientId === session.user.id;

  if (!isClinician && !isPatient) notFound();

  const roomUrl = jitsiRoomUrl(encounter.jitsiRoomSlug);
  const backHref = isClinician
    ? `/clinician/intake/${encounter.intakeSessionId}`
    : `/patient/intake/${encounter.intakeSessionId}`;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <Link href={backHref} className="text-sm text-teal-700 hover:underline">
        ← Back
      </Link>

      <Disclaimer />

      <Card>
        <h1 className="text-xl font-bold text-teal-900">Telehealth visit</h1>
        <p className="mt-2 text-sm text-slate-600">
          Patient:{" "}
          {encounter.intakeSession.patient.patientProfile?.displayName ??
            encounter.intakeSession.patient.email}
          {" · "}
          Clinician:{" "}
          {encounter.clinician.clinicianProfile?.displayName ??
            encounter.clinician.email}
        </p>
        <p className="mt-1 text-xs text-slate-500">Room: {encounter.jitsiRoomSlug}</p>

        <div className="mt-6 aspect-video w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
          <iframe
            title="Jitsi telehealth visit"
            src={`${roomUrl}#config.prejoinPageEnabled=true`}
            allow="camera; microphone; fullscreen; display-capture"
            className="h-full w-full min-h-[480px]"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <a href={roomUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="secondary">Open in new tab</Button>
          </a>
          {isClinician && encounter.status !== "COMPLETED" && (
            <form action={completeEncounterAction.bind(null, id)}>
              <Button type="submit" variant="secondary">
                Complete visit
              </Button>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
}
