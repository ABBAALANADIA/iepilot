import fs from "fs";
import path from "path";

// ─── 1. LOAD ENVIRONMENT VARIABLES ──────────────────────────────────────────
const envPath = path.resolve(process.cwd(), ".env.local");
let serviceAccountKey: any = null;

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  
  // Try to extract raw multi-line JSON block for the service account
  const lines = envContent.split(/\r?\n/);
  let jsonLines: string[] = [];
  let inJson = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === "{") {
      inJson = true;
    }
    if (inJson) {
      jsonLines.push(line);
    }
    if (inJson && trimmed === "}") {
      break;
    }
  }
  
  if (jsonLines.length > 0) {
    const potentialJson = jsonLines.join("\n");
    try {
      const parsed = JSON.parse(potentialJson);
      if (parsed.type === "service_account" && parsed.private_key) {
        serviceAccountKey = parsed;
        console.log("Successfully extracted and parsed service account JSON from .env.local");
      }
    } catch (e) {
      // not a valid JSON block, ignore
    }
  }

  // Parse key-value env variables
  envContent.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, "");
        process.env[key] = val;
      }
    }
  });
  console.log("Loaded environment variables from .env.local");
} else {
  console.warn("Warning: .env.local not found at project root!");
}

// Ensure NEXT_PUBLIC_FIREBASE_PROJECT_ID is present or use default
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "iepilot-ai-copilot";

// ─── 2. INITIALIZE FIREBASE ADMIN SDK ───────────────────────────────────────
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let adminApp;
if (getApps().length === 0) {
  if (serviceAccountKey) {
    adminApp = initializeApp({
      credential: cert(serviceAccountKey),
      projectId: projectId,
    });
  } else {
    adminApp = initializeApp({
      projectId: projectId,
    });
  }
} else {
  adminApp = getApps()[0];
}

const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

// ─── 3. IMPORT SEED DATA (relative path to src/lib/seed-e2e-data) ───────────
import {
  seedUsers,
  sarahStudents,
  sarahTasks,
  sarahObservations,
  sarahNotifications,
  jamesStudents,
  jamesTasks,
  jamesObservations,
  jamesNotifications,
  mariaStudents,
  mariaTasks,
  mariaObservations,
  mariaNotifications,
  emptyStudents,
  emptyTasks,
  emptyObservations,
  emptyNotifications,
} from "../src/lib/seed-e2e-data";

// Helper map to match UID to data
const dataMap: Record<string, { students: any[]; tasks: any[]; observations: any[]; notifications: any[] }> = {
  "sarah-jenkins-e2e-uid": {
    students: sarahStudents,
    tasks: sarahTasks,
    observations: sarahObservations,
    notifications: sarahNotifications,
  },
  "james-miller-e2e-uid": {
    students: jamesStudents,
    tasks: jamesTasks,
    observations: jamesObservations,
    notifications: jamesNotifications,
  },
  "maria-rodriguez-e2e-uid": {
    students: mariaStudents,
    tasks: mariaTasks,
    observations: mariaObservations,
    notifications: mariaNotifications,
  },
  "new-teacher-e2e-uid": {
    students: emptyStudents,
    tasks: emptyTasks,
    observations: emptyObservations,
    notifications: emptyNotifications,
  },
};

async function seedUserAccount(user: typeof seedUsers[0]) {
  console.log(`\n--------------------------------------------------`);
  console.log(`Processing user: ${user.displayName} (${user.email})`);
  
  let firebaseUser;
  try {
    // Try to get user
    firebaseUser = await adminAuth.getUser(user.uid);
    console.log(`User already exists with UID: ${user.uid}. Updating password/name...`);
    await adminAuth.updateUser(user.uid, {
      email: user.email,
      password: user.password,
      displayName: user.displayName,
    });
  } catch (err: any) {
    if (err.code === "auth/user-not-found") {
      console.log(`Creating user with UID: ${user.uid}...`);
      firebaseUser = await adminAuth.createUser({
        uid: user.uid,
        email: user.email,
        password: user.password,
        displayName: user.displayName,
        emailVerified: true,
      });
    } else {
      throw err;
    }
  }

  // Seed Firestore
  const data = dataMap[user.uid];
  if (!data) {
    console.warn(`No seed data found for UID: ${user.uid}`);
    return;
  }

  const userDocRef = adminDb.collection("users").doc(user.uid);
  
  // Set user profile info
  await userDocRef.set({
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    updatedAt: new Date().toISOString(),
  }, { merge: true });

  // Helper code mapping
  const inviteCodes: Record<string, string> = {
    "leo-martinez": "111111",
    "maya-johnson": "222222",
    "samir-patel": "333333",
    "aiden-brooks": "444444",
    "liam-connor": "555551",
    "sophia-taylor": "555552",
    "jackson-davis": "555553",
    "emma-wilson": "555554",
    "noah-martinez": "555555",
    "olivia-smith": "555556"
  };

  // 1. Write Students
  console.log(`Seeding ${data.students.length} students...`);
  for (const s of data.students) {
    await userDocRef.collection("students").doc(s.id).set(s);

    // Seed shared root student profile
    const profileRef = adminDb.collection("studentProfiles").doc(s.id);
    await profileRef.set({
      ...s,
      studentId: s.id,
      teacherUid: user.uid,
      linkedStudentUid: null,
    });

    // Seed student invite document
    const code = inviteCodes[s.id];
    if (code) {
      const inviteRef = adminDb.collection("studentInvites").doc(code);
      await inviteRef.set({
        code,
        studentId: s.id,
        teacherUid: user.uid,
        createdAt: new Date().toISOString(),
      });
      console.log(`  Seeded invite code ${code} for ${s.name}`);
    }
  }

  // 2. Write Tasks
  console.log(`Seeding ${data.tasks.length} tasks...`);
  for (const t of data.tasks) {
    await userDocRef.collection("tasks").doc(t.id).set(t);
  }

  // 3. Write Observations
  console.log(`Seeding ${data.observations.length} observations...`);
  for (const o of data.observations) {
    await userDocRef.collection("observations").doc(o.id).set(o);
  }

  // 4. Write Notifications
  console.log(`Seeding ${data.notifications.length} notifications...`);
  for (const n of data.notifications) {
    await userDocRef.collection("notifications").doc(n.id).set(n);
  }

  console.log(`Successfully seeded all data for ${user.displayName}!`);
}

async function run() {
  try {
    console.log("Starting E2E seed process...");
    for (const user of seedUsers) {
      await seedUserAccount(user);
    }
    console.log("\n==================================================");
    console.log("E2E database seeding completed successfully!");
    console.log("==================================================");
    process.exit(0);
  } catch (error) {
    console.error("Error during E2E seeding:", error);
    process.exit(1);
  }
}

run();
