import { adminDb } from "../../../lib/firebase-admin";

async function main() {
  console.log("=== INSPECTING studentProfiles ===");
  try {
    const snap = await adminDb.collection("studentProfiles").get();
    if (snap.empty) {
      console.log("No studentProfiles found!");
    } else {
      snap.forEach((doc) => {
        console.log(`Document ID: ${doc.id}`);
        console.log("Data:", JSON.stringify(doc.data(), null, 2));
      });
    }

    console.log("=== INSPECTING studentInvites ===");
    const inviteSnap = await adminDb.collection("studentInvites").get();
    if (inviteSnap.empty) {
      console.log("No studentInvites found!");
    } else {
      inviteSnap.forEach((doc) => {
        console.log(`Document ID: ${doc.id}`);
        console.log("Data:", JSON.stringify(doc.data(), null, 2));
      });
    }
  } catch (err) {
    console.error("Error inspecting database:", err);
  }
}

main();
