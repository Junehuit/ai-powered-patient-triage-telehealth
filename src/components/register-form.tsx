"use client";

import { useActionState, useState } from "react";
import { registerAction, type AuthState } from "@/app/actions/auth";
import { Button, Input } from "@/components/ui";

export function RegisterForm() {
  const [role, setRole] = useState<"PATIENT" | "CLINICIAN">("PATIENT");
  const [state, action, pending] = useActionState<AuthState, FormData>(
    registerAction,
    {},
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="role" value={role} />
      <div className="flex gap-2 rounded-lg bg-slate-100 p-1">
        {(["PATIENT", "CLINICIAN"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium ${
              role === r ? "bg-white text-teal-800 shadow" : "text-slate-600"
            }`}
          >
            {r === "PATIENT" ? "Patient" : "Clinician"}
          </button>
        ))}
      </div>
      <Input label="Display name" name="displayName" required />
      {role === "CLINICIAN" && (
        <Input label="License number (optional)" name="licenseNumber" />
      )}
      <Input label="Email" name="email" type="email" required />
      <Input
        label="Password"
        name="password"
        type="password"
        required
        minLength={8}
      />
      {state.error && (
        <p className="text-sm text-red-600" role="alert">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
