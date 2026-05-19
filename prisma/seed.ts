import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 12);

  const patient = await prisma.user.upsert({
    where: { email: "patient@demo.local" },
    update: {},
    create: {
      email: "patient@demo.local",
      passwordHash,
      role: Role.PATIENT,
      patientProfile: {
        create: { displayName: "Alex Patient" },
      },
    },
    include: { patientProfile: true },
  });

  const clinician = await prisma.user.upsert({
    where: { email: "clinician@demo.local" },
    update: {},
    create: {
      email: "clinician@demo.local",
      passwordHash,
      role: Role.CLINICIAN,
      clinicianProfile: {
        create: {
          displayName: "Dr. Sam Clinician",
          licenseNumber: "DEMO-LIC-001",
        },
      },
    },
    include: { clinicianProfile: true },
  });

  console.log("Seeded demo accounts:");
  console.log("  Patient:   patient@demo.local / demo1234");
  console.log("  Clinician: clinician@demo.local / demo1234");
  console.log(`  Patient ID: ${patient.id}`);
  console.log(`  Clinician ID: ${clinician.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
