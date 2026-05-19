import Link from "next/link";
import { auth } from "@/lib/auth";
import { Disclaimer, Button, Card } from "@/components/ui";

export default async function HomePage() {
  const session = await auth();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12">
      <section className="space-y-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-teal-900">
          AI-assisted triage & telehealth
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-600">
          Guided intake, clinician-reviewed summaries, and secure video visits —
          with clear limits on what automation can conclude.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {session?.user ? (
            <Link
              href={
                session.user.role === "CLINICIAN" ? "/clinician" : "/patient"
              }
            >
              <Button>Go to dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/register">
                <Button>Get started</Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary">Sign in</Button>
              </Link>
            </>
          )}
        </div>
      </section>

      <Disclaimer />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="font-semibold text-teal-800">Patient intake</h2>
          <p className="mt-2 text-sm text-slate-600">
            Structured questionnaires with red-flag screening and optional
            vitals.
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold text-teal-800">AI summaries</h2>
          <p className="mt-2 text-sm text-slate-600">
            OpenAI when configured; rules-based fallback offline. Always
            clinician-reviewed.
          </p>
        </Card>
        <Card>
          <h2 className="font-semibold text-teal-800">Video visits</h2>
          <p className="mt-2 text-sm text-slate-600">
            Jitsi-powered telehealth rooms linked to each encounter.
          </p>
        </Card>
      </div>
    </div>
  );
}
