import Link from "next/link";
import { IntakeStatus } from "@prisma/client";
import { createIntakeAction } from "@/app/actions/intake";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Button, Card, Disclaimer, UrgencyBadge } from "@/components/ui";

export default async function PatientDashboardPage() {
  const session = await auth();
  const intakes = await prisma.intakeSession.findMany({
    where: { patientId: session!.user!.id },
    include: { triageResult: true, encounters: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-teal-900">My care</h1>
          <p className="text-slate-600">Welcome, {session?.user?.name}</p>
        </div>
        <form action={createIntakeAction}>
          <Button type="submit">Start new intake</Button>
        </form>
      </div>

      <Disclaimer />

      {intakes.length === 0 ? (
        <Card>
          <p className="text-slate-600">
            You have no intakes yet. Start a guided questionnaire to submit
            symptoms for clinician review.
          </p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {intakes.map((intake) => (
            <li key={intake.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-slate-900">
                    Intake {intake.createdAt.toLocaleDateString()}
                  </p>
                  <p className="text-sm text-slate-500">
                    Status: {intake.status.replace("_", " ")}
                  </p>
                  {intake.triageResult && (
                    <div className="mt-2">
                      <UrgencyBadge urgency={intake.triageResult.urgency} />
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Link href={`/patient/intake/${intake.id}`}>
                    <Button variant="secondary">View</Button>
                  </Link>
                  {intake.encounters.some((e) => e.status !== "COMPLETED") && (
                    <Link
                      href={`/visit/${intake.encounters.find((e) => e.status !== "COMPLETED")!.id}`}
                    >
                      <Button>Join visit</Button>
                    </Link>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
