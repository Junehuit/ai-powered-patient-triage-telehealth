import Link from "next/link";
import { IntakeStatus } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Card, UrgencyBadge } from "@/components/ui";

const STATUS_FILTERS = [
  IntakeStatus.SUBMITTED,
  IntakeStatus.IN_REVIEW,
  IntakeStatus.CLOSED,
] as const;

export default async function ClinicianQueuePage() {
  const session = await auth();

  const intakes = await prisma.intakeSession.findMany({
    where: { status: { in: [...STATUS_FILTERS] } },
    include: {
      triageResult: true,
      patient: { include: { patientProfile: true } },
    },
    orderBy: [{ status: "asc" }, { submittedAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold text-teal-900">Triage queue</h1>
        <p className="text-slate-600">
          {session?.user?.name} — review intakes and start telehealth visits
        </p>
      </div>

      {intakes.length === 0 ? (
        <Card>
          <p className="text-slate-600">No submitted intakes in the queue.</p>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Patient</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Urgency</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {intakes.map((intake) => (
                <tr key={intake.id} className="border-b border-slate-100">
                  <td className="px-4 py-3">
                    {intake.patient.patientProfile?.displayName ??
                      intake.patient.email}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {intake.submittedAt?.toLocaleString() ?? "—"}
                  </td>
                  <td className="px-4 py-3">{intake.status.replace("_", " ")}</td>
                  <td className="px-4 py-3">
                    {intake.triageResult ? (
                      <UrgencyBadge urgency={intake.triageResult.urgency} />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/clinician/intake/${intake.id}`}
                      className="font-medium text-teal-700 hover:underline"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
