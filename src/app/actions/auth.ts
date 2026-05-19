"use server";

import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { logAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

export type AuthState = { error?: string };

export async function registerAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "").trim();
  const role = String(formData.get("role") ?? "PATIENT") as Role;

  if (!email || password.length < 8) {
    return { error: "Email and password (8+ characters) are required." };
  }
  if (!displayName) {
    return { error: "Display name is required." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: role === Role.CLINICIAN ? Role.CLINICIAN : Role.PATIENT,
      ...(role === Role.CLINICIAN
        ? {
            clinicianProfile: {
              create: {
                displayName,
                licenseNumber: String(formData.get("licenseNumber") ?? "") || null,
              },
            },
          }
        : {
            patientProfile: { create: { displayName } },
          }),
    },
  });

  await logAudit({
    actorId: user.id,
    action: "USER_REGISTER",
    entityType: "User",
    entityId: user.id,
  });

  await signIn("credentials", {
    email,
    password,
    redirect: false,
  });

  redirect(role === Role.CLINICIAN ? "/clinician" : "/patient");
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const callbackUrl = String(formData.get("callbackUrl") ?? "");

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw error;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { error: "Invalid email or password." };

  await logAudit({
    actorId: user.id,
    action: "USER_LOGIN",
    entityType: "User",
    entityId: user.id,
  });

  if (callbackUrl.startsWith("/")) {
    redirect(callbackUrl);
  }
  redirect(user.role === Role.CLINICIAN ? "/clinician" : "/patient");
}
