"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { db, auth } from "@/lib/firebase";
import { 
  signInAnonymously, 
  signInWithEmailAndPassword, 
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User
} from "firebase/auth";
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  updateDoc, 
  setDoc,
  onSnapshot,
  addDoc
} from "firebase/firestore";
import type { Student, Goal } from "@/types";
import type { AccessibilityProfile, StudentProfileDoc, JournalEntry } from "@/types/student-portal";
import { getAccessibilityProfile } from "@/lib/accessibility-engine";

interface StudentPortalContextType {
  studentUser: User | null;
  studentProfile: StudentProfileDoc | null;
  accessibilityProfile: AccessibilityProfile | null;
  todayGoal: string;
  todayGoalCompleted: boolean;
  goals: Goal[];
  journalEntries: JournalEntry[];
  isLoading: boolean;
  error: string | null;
  
  redeemInviteCode: (code: string) => Promise<void>;
  signInWithStudentEmail: (email: string, password: string) => Promise<void>;
  logMood: (mood: JournalEntry['mood']) => Promise<void>;
  addJournalEntry: (text: string, mood: JournalEntry['mood']) => Promise<void>;
  toggleTodayGoal: () => Promise<void>;
  requestTeacherHelp: (message: string) => Promise<void>;
  signOutStudent: () => Promise<void>;
}

const StudentPortalContext = createContext<StudentPortalContextType | undefined>(undefined);

export const StudentPortalProvider = ({ children }: { children: ReactNode }) => {
  const [studentUser, setStudentUser] = useState<User | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileDoc | null>(null);
  const [accessibilityProfile, setAccessibilityProfile] = useState<AccessibilityProfile | null>(null);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Computed / shortcut states
  const [todayGoal, setTodayGoal] = useState("");
  const [todayGoalCompleted, setTodayGoalCompleted] = useState(false);
  const [goals, setGoals] = useState<Goal[]>([]);

  // 1. Log in with Invite Code (Anonymously + Link Profile)
  const redeemInviteCode = async (code: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const trimmedCode = code.trim();
      const inviteDocRef = doc(db, "studentInvites", trimmedCode);
      const inviteSnap = await getDoc(inviteDocRef);

      if (!inviteSnap.exists()) {
        throw new Error("Invalid invite code. Please check with your teacher.");
      }

      const inviteData = inviteSnap.data();
      const { studentId, teacherUid } = inviteData;

      // Sign out any existing session first
      await firebaseSignOut(auth);

      // Authenticate student anonymously
      const userCredential = await signInAnonymously(auth);
      const studentUid = userCredential.user.uid;

      // Update the student profile to link this user uid
      const profileRef = doc(db, "studentProfiles", studentId);
      await updateDoc(profileRef, {
        linkedStudentUid: studentUid
      });

      // Fetch the newly updated profile directly to prevent the auth listener race condition
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        const profileData = profileSnap.data() as StudentProfileDoc;
        setStudentProfile(profileData);
        
        const dummyStudent: Student = {
          ...profileData,
          id: profileData.studentId || profileData.id,
        };
        const accProfile = getAccessibilityProfile(dummyStudent);
        setAccessibilityProfile(accProfile);
      }
    } catch (err: any) {
      console.error("Failed to redeem invite code:", err);
      setError(err.message || "Something went wrong.");
      setIsLoading(false);
    }
  };

  // 2. Log in with Email & Password
  const signInWithStudentEmail = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      // Sign out any existing session first
      await firebaseSignOut(auth);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.error("Student email sign-in failed:", err);
      setError("Invalid email or password.");
      setIsLoading(false);
    }
  };

  // 3. Mood Quick check-in
  const logMood = async (mood: JournalEntry['mood']) => {
    if (!studentUser || !studentProfile) return;
    try {
      const entryId = `journal-${Date.now()}`;
      const newEntry: JournalEntry = {
        id: entryId,
        studentId: studentProfile.studentId,
        studentUid: studentUser.uid,
        teacherUid: studentProfile.teacherUid,
        mood,
        text: `Checked in feeling ${mood}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hasAudio: false
      };
      
      await setDoc(doc(db, "studentJournals", entryId), newEntry);
      
      // Also add an observation log for the teacher so they see the check-in!
      const obsId = `obs-mood-${Date.now()}`;
      const observation = {
        id: obsId,
        studentId: studentProfile.studentId,
        studentName: studentProfile.name,
        category: "Emotional/Behavioral",
        text: `${studentProfile.name} checked in feeling "${mood}" on the Student Portal.`,
        timestamp: "Just now",
        author: "Student Portal"
      };

      await setDoc(doc(db, "users", studentProfile.teacherUid, "observations", obsId), observation);
    } catch (err) {
      console.error("Failed to log mood:", err);
    }
  };

  // 4. Add reflection journal entry
  const addJournalEntry = async (text: string, mood: JournalEntry['mood']) => {
    if (!studentUser || !studentProfile) return;
    try {
      const entryId = `journal-${Date.now()}`;
      const newEntry: JournalEntry = {
        id: entryId,
        studentId: studentProfile.studentId,
        studentUid: studentUser.uid,
        teacherUid: studentProfile.teacherUid,
        mood,
        text,
        timestamp: new Date().toLocaleDateString() + ", " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        hasAudio: false
      };

      await setDoc(doc(db, "studentJournals", entryId), newEntry);

      // Log observation for teacher
      const obsId = `obs-journal-${Date.now()}`;
      const observation = {
        id: obsId,
        studentId: studentProfile.studentId,
        studentName: studentProfile.name,
        category: "Emotional/Behavioral",
        text: `${studentProfile.name} wrote a journal entry: "${text}" (Mood: ${mood})`,
        timestamp: "Just now",
        author: "Student Portal"
      };

      await setDoc(doc(db, "users", studentProfile.teacherUid, "observations", obsId), observation);
    } catch (err) {
      console.error("Failed to add journal entry:", err);
    }
  };

  // 5. Complete today's goal
  const toggleTodayGoal = async () => {
    if (!studentProfile) return;
    try {
      const newStatus = !todayGoalCompleted;
      setTodayGoalCompleted(newStatus);
      
      // Update both the shared student profile and the teacher-scoped student document
      const profileRef = doc(db, "studentProfiles", studentProfile.studentId);
      await updateDoc(profileRef, {
        todayGoalCompleted: newStatus
      });

      const teacherStudentRef = doc(db, "users", studentProfile.teacherUid, "students", studentProfile.studentId);
      await updateDoc(teacherStudentRef, {
        todayGoalCompleted: newStatus
      });

      // Log observation for teacher if completed
      if (newStatus) {
        const obsId = `obs-goal-${Date.now()}`;
        const observation = {
          id: obsId,
          studentId: studentProfile.studentId,
          studentName: studentProfile.name,
          category: "Academic/Goal Progress",
          text: `${studentProfile.name} marked today's goal ("${todayGoal}") as COMPLETED!`,
          timestamp: "Just now",
          author: "Student Portal"
        };
        await setDoc(doc(db, "users", studentProfile.teacherUid, "observations", obsId), observation);
      }
    } catch (err) {
      console.error("Failed to toggle today's goal:", err);
    }
  };

  // 6. Request assistance from teacher
  const requestTeacherHelp = async (message: string) => {
    if (!studentProfile) return;
    try {
      // Add a notification alert for the teacher
      const notifId = `notif-help-${Date.now()}`;
      const newNotification = {
        id: notifId,
        title: `🚨 Help Requested: ${studentProfile.name}`,
        description: `Student requested help from the portal: "${message}"`,
        time: "Just now",
        read: false,
        type: "alert",
        studentId: studentProfile.studentId
      };

      await setDoc(doc(db, "users", studentProfile.teacherUid, "notifications", notifId), newNotification);
    } catch (err) {
      console.error("Failed to request help:", err);
    }
  };

  // 7. Sign out
  const signOutStudent = async () => {
    try {
      await firebaseSignOut(auth);
      setStudentUser(null);
      setStudentProfile(null);
      setAccessibilityProfile(null);
      setJournalEntries([]);
    } catch (err) {
      console.error("Student sign out failed:", err);
    }
  };

  // 8. Auth state listener and database subscription
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubJournals: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubProfile) unsubProfile();
      if (unsubJournals) unsubJournals();

      if (user) {
        setStudentUser(user);
        
        // Find the student profile document where linkedStudentUid matches the authenticated user ID
        const profilesRef = collection(db, "studentProfiles");
        const q = query(profilesRef, where("linkedStudentUid", "==", user.uid));
        
        try {
          const querySnapshot = await getDocs(q);
          
          if (!querySnapshot.empty) {
            const profileDoc = querySnapshot.docs[0];
            const profileData = profileDoc.data() as StudentProfileDoc;
            setStudentProfile(profileData);
            
            // Generate accessibility profile
            // We temporarily map the StudentProfileDoc back to the Student type for the accessibility engine
            const dummyStudent: Student = {
              ...profileData,
              id: profileData.studentId || profileData.id,
            };
            
            // Build the dynamic engine config
            const accProfile = getAccessibilityProfile(dummyStudent);
            setAccessibilityProfile(accProfile);

            // Subscribe to real-time updates for student profile (to watch today's goals etc.)
            unsubProfile = onSnapshot(doc(db, "studentProfiles", profileData.studentId), (snap) => {
              if (snap.exists()) {
                const updatedProfile = snap.data() as StudentProfileDoc;
                setStudentProfile(updatedProfile);
                
                // Fetch direct fields
                const casted = updatedProfile as any;
                setTodayGoal(casted.todayGoal || "Do your best today!");
                setTodayGoalCompleted(casted.todayGoalCompleted || false);
                setGoals(casted.goals || []);
              }
            });

            // Subscribe to student journal logs
            const journalsRef = collection(db, "studentJournals");
            const jq = query(journalsRef, where("studentId", "==", profileData.studentId));
            unsubJournals = onSnapshot(jq, (snap) => {
              const list: JournalEntry[] = [];
              snap.forEach((d) => list.push(d.data() as JournalEntry));
              setJournalEntries(list.sort((a, b) => b.id.localeCompare(a.id)));
            });
            
            setIsLoading(false);
          } else {
            // No student profile linked yet. Could be a teacher logged in.
            // Do not fail immediately, but mark as done loading so they see redemption screen
            setIsLoading(false);
          }
        } catch (e) {
          console.error("Error setting up student profile listener:", e);
          setIsLoading(false);
        }
      } else {
        setStudentUser(null);
        setStudentProfile(null);
        setAccessibilityProfile(null);
        setJournalEntries([]);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubProfile) unsubProfile();
      if (unsubJournals) unsubJournals();
    };
  }, []);

  return (
    <StudentPortalContext.Provider
      value={{
        studentUser,
        studentProfile,
        accessibilityProfile,
        todayGoal,
        todayGoalCompleted,
        goals,
        journalEntries,
        isLoading,
        error,
        redeemInviteCode,
        signInWithStudentEmail,
        logMood,
        addJournalEntry,
        toggleTodayGoal,
        requestTeacherHelp,
        signOutStudent
      }}
    >
      {children}
    </StudentPortalContext.Provider>
  );
};

export const useStudentPortal = () => {
  const context = useContext(StudentPortalContext);
  if (context === undefined) {
    throw new Error("useStudentPortal must be used within a StudentPortalProvider");
  }
  return context;
};
