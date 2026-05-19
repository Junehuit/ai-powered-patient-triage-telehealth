import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { Button } from "@/components/ui";

export async function Header() {
  const session = await auth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-teal-800">
          Bayo Triage & Telehealth
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {session?.user ? (
            <>
              {session.user.role === "PATIENT" && (
                <Link href="/patient" className="text-slate-600 hover:text-teal-700">
                  My care
                </Link>
              )}
              {(session.user.role === "CLINICIAN" ||
                session.user.role === "ADMIN") && (
                <Link
                  href="/clinician"
                  className="text-slate-600 hover:text-teal-700"
                >
                  Triage queue
                </Link>
              )}
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <Button type="submit" variant="secondary">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-slate-600 hover:text-teal-700">
                Sign in
              </Link>
              <Link href="/register">
                <Button>Register</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
