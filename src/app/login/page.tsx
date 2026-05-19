import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { Card, Disclaimer } from "@/components/ui";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-12">
      <Card>
        <h1 className="text-2xl font-bold text-teal-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-600">
          Demo: patient@demo.local or clinician@demo.local / demo1234
        </p>
        <div className="mt-6">
          <LoginForm callbackUrl={callbackUrl} />
        </div>
        <p className="mt-4 text-center text-sm text-slate-600">
          No account?{" "}
          <Link href="/register" className="font-medium text-teal-700 hover:underline">
            Register
          </Link>
        </p>
      </Card>
      <Disclaimer />
    </div>
  );
}
