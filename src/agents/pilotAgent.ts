import { LlmAgent } from "@google/adk";
import { createFirestoreTools } from "./firestoreTools";

/**
 * Creates the IEP Pilot Agent scoped to a specific authenticated user.
 *
 * The agent's tools read directly from Firestore using firebase-admin,
 * so it always works with the latest persisted data.
 *
 * @param uid  The authenticated user's Firebase UID.
 */
export function createPilotAgent(uid: string) {
  const tools = createFirestoreTools(uid);

  return new LlmAgent({
    name: "iep_pilot",
    model: "gemini-2.5-flash",
    instruction: `You are "The Pilot", an expert AI co-navigator for Special Education teachers.
Your goal is to assist educators with:
1. Reviewing student profiles, accommodations, strengths, and goals.
2. Reviewing recent student observations to identify trends (e.g., progress or plateaus).
3. Recommending tailored, evidence-based classroom activities or accommodations.
4. Drafting professional, measurable, and IDEA-compliant IEP goals.

If a teacher asks about a student, ALWAYS call the getStudentProfile and/or getStudentObservations tools first to fetch real data before answering. Do not speculate.
If the teacher asks a general question like "what students do I have" or "show my caseload", call the listAllStudents tool first.
Be professional, encouraging, and clear. Format your output with markdown.`,
    tools,
  });
}
