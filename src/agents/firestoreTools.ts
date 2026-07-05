import { FunctionTool } from "@google/adk";
import { z } from "zod";
import { adminDb } from "@/lib/firebase-admin";

import type { Student, ObservationLog } from "@/types";

/**
 * Creates Firestore-backed ADK function tools scoped to a specific user.
 *
 * Each tool reads from `/users/{uid}/...` subcollections so the agent
 * always works with the latest persisted data rather than stale client state.
 */
export function createFirestoreTools(uid: string) {
  const userRef = adminDb.collection("users").doc(uid);

  // ─── List All Students ─────────────────────────────────────────────

  const listAllStudentsTool = new FunctionTool({
    name: "listAllStudents",
    description:
      "Lists all students in the teacher's caseload, returning their names, IDs, grades, and overall progress.",
    parameters: z.object({}),
    execute: async () => {
      const snap = await userRef.collection("students").get();
      if (snap.empty) {
        return { message: "No students found in your caseload." };
      }
      const students = snap.docs.map((d) => {
        const s = d.data() as Student;
        return {
          id: s.id,
          name: s.name,
          grade: s.grade,
          progress: s.progress,
          attentionNeeded: s.attentionNeeded,
          category: s.category,
        };
      });
      return { students };
    },
  });

  // ─── Get Student Profile ───────────────────────────────────────────

  const getStudentProfileTool = new FunctionTool({
    name: "getStudentProfile",
    description:
      "Retrieves the complete profile of a student, including accommodations, strengths, preferences, and goals.",
    parameters: z.object({
      studentId: z
        .string()
        .describe(
          "The unique identifier or name of the student (e.g. 'leo-martinez')."
        ),
    }),
    execute: async ({ studentId }) => {
      // Try exact ID match first
      const byId = await userRef.collection("students").doc(studentId).get();
      if (byId.exists) {
        return byId.data() as Student;
      }

      // Fallback: search by partial name match
      const allSnap = await userRef.collection("students").get();
      const match = allSnap.docs.find((d) => {
        const s = d.data() as Student;
        return s.name.toLowerCase().includes(studentId.toLowerCase());
      });

      if (!match) {
        return {
          error: `Student with ID or name resembling "${studentId}" not found in caseload.`,
        };
      }
      return match.data() as Student;
    },
  });

  // ─── Get Student Observations ──────────────────────────────────────

  const getStudentObservationsTool = new FunctionTool({
    name: "getStudentObservations",
    description:
      "Retrieves all recent observation logs recorded for a specific student.",
    parameters: z.object({
      studentId: z
        .string()
        .describe(
          "The unique identifier or name of the student (e.g. 'leo-martinez')."
        ),
    }),
    execute: async ({ studentId }) => {
      // Resolve the student to get their canonical ID
      let resolvedId = studentId;
      const byId = await userRef.collection("students").doc(studentId).get();

      if (!byId.exists) {
        const allSnap = await userRef.collection("students").get();
        const match = allSnap.docs.find((d) => {
          const s = d.data() as Student;
          return s.name.toLowerCase().includes(studentId.toLowerCase());
        });
        if (!match) {
          return { error: `Student "${studentId}" not found.` };
        }
        resolvedId = (match.data() as Student).id;
      }

      const obsSnap = await userRef
        .collection("observations")
        .where("studentId", "==", resolvedId)
        .get();

      if (obsSnap.empty) {
        return {
          message: `No recent observations recorded for this student.`,
        };
      }

      const observations = obsSnap.docs.map((d) => d.data() as ObservationLog);
      return { studentId: resolvedId, observations };
    },
  });

  // ─── Draft IEP Goal ────────────────────────────────────────────────

  const draftIepGoalTool = new FunctionTool({
    name: "draftIepGoal",
    description:
      "Drafts a professional, measurable, and IDEA-compliant IEP goal.",
    parameters: z.object({
      studentName: z.string().describe("The name of the student."),
      area: z
        .string()
        .describe(
          "The goal area (e.g., 'Reading Comprehension', 'Math Problem Solving')."
        ),
      baseline: z
        .string()
        .describe("The student's current baseline performance."),
      target: z
        .string()
        .describe("The target performance threshold."),
    }),
    execute: async ({ studentName, area, baseline, target }) => {
      return {
        success: true,
        studentName,
        area,
        baseline,
        target,
        draftedGoal: `By June 2027, given accommodations and instruction in ${area}, ${studentName} will improve their skill level from a baseline of ${baseline} to a target of ${target} in 4 out of 5 consecutive trials, as measured by teacher-charted observations.`,
      };
    },
  });

  return [
    listAllStudentsTool,
    getStudentProfileTool,
    getStudentObservationsTool,
    draftIepGoalTool,
  ];
}
