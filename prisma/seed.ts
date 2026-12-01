import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../src/generated/prisma/client";

const url = new URL(process.env.DATABASE_URL ?? "");
if (
  !["localhost", "127.0.0.1", "db"].includes(url.hostname) ||
  process.env.NODE_ENV === "production"
) {
  throw new Error("Demo seed is restricted to local development databases.");
}
const staffPassword = process.env.SEED_STAFF_PASSWORD;
const studentPassword = process.env.SEED_STUDENT_PASSWORD;
if (
  !staffPassword ||
  !studentPassword ||
  [staffPassword, studentPassword].some((value) => value.length < 6 || value.length > 128)
) {
  throw new Error("Set SEED_STAFF_PASSWORD and SEED_STUDENT_PASSWORD to 6–128 characters.");
}
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href }) });

async function seed() {
  const [staffHash, studentHash] = await Promise.all([
    hashPassword(staffPassword!),
    hashPassword(studentPassword!),
  ]);
  await db.$transaction(
    async (tx) => {
      const staff = await tx.user.upsert({
        where: { email: "staff@example.test" },
        update: {},
        create: { email: "staff@example.test", name: "Registry Staff", role: "STAFF" },
      });
      if (staff.role !== "STAFF")
        throw new Error("Demo staff email is already assigned to a different role.");
      await tx.account.upsert({
        where: { providerId_accountId: { providerId: "credential", accountId: staff.id } },
        update: {},
        create: {
          userId: staff.id,
          accountId: staff.id,
          providerId: "credential",
          password: staffHash,
        },
      });
      const year = await tx.academicYear.upsert({
        where: { label: "2026/2027" },
        update: {},
        create: {
          label: "2026/2027",
          startsOn: new Date("2026-09-01"),
          endsOn: new Date("2027-08-31"),
        },
      });
      const programmes = [];
      const assessments = [];
      for (const [index, code, name, fee] of [
        [0, "DEMO-CS", "Computing", "60000.00"],
        [1, "DEMO-BUS", "Business", "50000.00"],
      ] as const) {
        const programme = await tx.programme.upsert({
          where: { code },
          update: {},
          create: { code, name, defaultFee: fee },
        });
        const academicModule = await tx.module.upsert({
          where: { programmeId_code: { programmeId: programme.id, code: "INTRO" } },
          update: {},
          create: { programmeId: programme.id, code: "INTRO", title: `Introduction to ${name}` },
        });
        const assessment = await tx.assessment.upsert({
          where: { id: `00000000-0000-4000-8000-00000000000${index + 1}` },
          update: {},
          create: {
            id: `00000000-0000-4000-8000-00000000000${index + 1}`,
            moduleId: academicModule.id,
            academicYearId: year.id,
            title: "Foundation assignment",
            deadline: new Date("2027-01-15T17:59:59Z"),
            createdById: staff.id,
          },
        });
        programmes.push(programme);
        assessments.push(assessment);
      }
      for (let index = 0; index < 5; index++) {
        const userId = `00000000-0000-4000-8000-00000000010${index + 1}`;
        const email = `seed-student-${index + 1}@student.com`;
        const user = await tx.user.upsert({
          where: { id: userId },
          update: {},
          create: { id: userId, email, name: `Demo Student ${index + 1}`, role: "STUDENT" },
        });
        if (user.role !== "STUDENT")
          throw new Error("Demo student email is already assigned to a different role.");
        await tx.account.upsert({
          where: { providerId_accountId: { providerId: "credential", accountId: user.id } },
          update: {},
          create: {
            userId: user.id,
            accountId: user.id,
            providerId: "credential",
            password: studentHash,
          },
        });
        const programme = programmes[index % 2];
        const student = await tx.student.upsert({
          where: { userId: user.id },
          update: {},
          create: {
            userId: user.id,
            dateOfBirth: new Date(`200${index}-01-15`),
            programmeId: programme.id,
            academicYearId: year.id,
            ...(index === 0
              ? { resultsPublishedAt: new Date(), resultsPublishedById: staff.id }
              : {}),
          },
        });
        await tx.user.update({
          where: { id: user.id },
          data: { email: `${student.studentNumber.toLowerCase()}@student.com` },
        });
        const fee = await tx.studentFee.upsert({
          where: { studentId: student.id },
          update: {},
          create: {
            studentId: student.id,
            amount: programme.defaultFee,
            dueDate: new Date(index % 2 ? "2027-01-01" : "2026-10-01"),
          },
        });
        await tx.payment.upsert({
          where: { reference: `DEMO-PAY-${index + 1}` },
          update: {},
          create: {
            studentFeeId: fee.id,
            amount: "10000.00",
            paidOn: new Date("2026-09-15"),
            reference: `DEMO-PAY-${index + 1}`,
            recordedById: staff.id,
          },
        });
        await tx.grade.upsert({
          where: {
            studentId_assessmentId: {
              studentId: student.id,
              assessmentId: assessments[index % 2].id,
            },
          },
          update: {},
          create: {
            studentId: student.id,
            assessmentId: assessments[index % 2].id,
            mark: [75, 65, 45, 35, 90][index],
            gradedById: staff.id,
          },
        });
      }
    },
    { timeout: 30000 },
  );
}

seed()
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
