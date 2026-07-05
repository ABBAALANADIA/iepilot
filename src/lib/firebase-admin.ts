import { initializeApp, getApps, cert, type ServiceAccount } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

function initAdmin() {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  // Option 1: Service account JSON stored in env variable
  let serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  
  // Fallback: If env variable is missing or contains "...", try to read raw JSON block from .env.local directly (for local development)
  if (!serviceAccountJson || serviceAccountJson.includes("...")) {
    try {
      const fs = require("fs");
      const path = require("path");
      const envPath = path.resolve(process.cwd(), ".env.local");
      if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, "utf-8");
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
          const parsed = JSON.parse(potentialJson);
          if (parsed.type === "service_account" && parsed.private_key) {
            console.log("firebase-admin: Loaded service account credentials from raw JSON block in .env.local");
            return initializeApp({
              credential: cert(parsed as ServiceAccount),
              projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
            });
          }
        }
      }
    } catch (e) {
      console.warn("firebase-admin: Fallback parsing of .env.local failed:", e);
    }
  }

  if (serviceAccountJson && !serviceAccountJson.includes("...")) {
    try {
      const serviceAccount = JSON.parse(serviceAccountJson) as ServiceAccount;
      return initializeApp({
        credential: cert(serviceAccount),
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      });
    } catch (e) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:", e);
    }
  }

  // Option 2: Application Default Credentials (ADC)
  // Works when running `gcloud auth application-default login` locally
  // or when deployed to GCP (Cloud Run, App Engine, etc.)
  return initializeApp({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  });
}

const adminApp = initAdmin();

export const adminDb = getFirestore(adminApp);
export const adminAuth = getAuth(adminApp);
