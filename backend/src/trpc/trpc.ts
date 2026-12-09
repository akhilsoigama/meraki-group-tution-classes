import { initTRPC, TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { db } from "../plugins/db.js";
import { studentsTable } from "../db/schemas/index.js";
import { Context } from "./context.js";

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message:
        ctx.authFailureReason === "SESSION_REPLACED"
          ? "Session ended because this student account was signed in on another device."
          : "Authentication required to access this procedure",
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "ADMIN" && ctx.user.role !== "TEACHER") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Insufficient permissions. Requires ADMIN or TEACHER role.",
    });
  }
  return next({
    ctx,
  });
});

export interface StudentScope {
  studentId: number;
  batch: string;
  className: string;
  batchKey: "batchA" | "batchB";
  batchLabel: "Batch A" | "Batch B";
  rollNo: string;
}

/**
 * Resolves a STUDENT user's live studentId, className, batch, and rollNo from PostgreSQL.
 */
export async function resolveStudentScopeForUser(userId: number): Promise<StudentScope | null> {
  const [row] = await db
    .select({
      id: studentsTable.id,
      batch: studentsTable.batch,
      rollNo: studentsTable.rollNo,
    })
    .from(studentsTable)
    .where(eq(studentsTable.userId, userId))
    .limit(1);

  if (!row) return null;
  const batch = row.batch || "";
  const classMatch = batch.match(/(9th|10th|11th|12th)/i);
  const className = classMatch ? classMatch[1].toLowerCase() : "";
  const isBatchB = /(batch\s*b|\bB\b)/i.test(batch);

  return {
    studentId: row.id,
    batch,
    className,
    batchKey: isBatchB ? "batchB" : "batchA",
    batchLabel: isBatchB ? "Batch B" : "Batch A",
    rollNo: row.rollNo || "",
  };
}

/**
 * Checks if a batch/class string (e.g. "10th (Batch A)", "10th", "ALL") belongs to a student's scope.
 */
export function isItemMatchingStudentScope(
  targetBatchOrClass: string | null | undefined,
  scope: StudentScope
): boolean {
  const val = String(targetBatchOrClass || "").trim().toLowerCase();
  if (!val || val === "all" || val.includes("both")) return true;
  if (scope.className) {
    const mentionsAnyClass = /(9th|10th|11th|12th)/i.test(val);
    if (mentionsAnyClass && !val.includes(scope.className)) return false;
  }
  const mentionsA = /\bbatch\s*a\b/i.test(val);
  const mentionsB = /\bbatch\s*b\b/i.test(val);
  if (mentionsA || mentionsB) {
    if (scope.batchKey === "batchA" && !mentionsA) return false;
    if (scope.batchKey === "batchB" && !mentionsB) return false;
  }
  return true;
}

/**
 * Resolves a STUDENT user's primary studentId from their authenticated userId
 * to prevent IDOR via client-supplied studentId parameters.
 */
export async function resolveStudentIdForUser(userId: number): Promise<number | null> {
  const scope = await resolveStudentScopeForUser(userId);
  return scope ? scope.studentId : null;
}
