import Link from "next/link";
import { RegisterForm } from "@/components/register-form";
import { Card, Disclaimer } from "@/components/ui";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-12">
      <Card>
        <h1 className="text-2xl font-bold text-teal-900">Create account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Register as a patient or clinician (demo environment).
        </p>
        <div className="mt-6">
          <RegisterForm />
        </div>
        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-teal-700 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
      <Disclaimer />
    </div>
  );
}
