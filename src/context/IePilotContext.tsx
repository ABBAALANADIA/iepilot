"use client";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useCallback,
} from "react";
import { db, auth } from "@/lib/firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
  onSnapshot,
} from "firebase/firestore";

import type {
  Student,
  TaskItem,
  ObservationLog,
  NotificationItem,
  ChatMessage,
  CurrentUser,
} from "@/types";

import {
  seedStudents,
  seedTasks,
  seedObservations,
  seedNotifications,
} from "@/lib/seed-data";

// Re-export types so existing imports from "@/context/IePilotContext" still work
export type { Student, TaskItem, ObservationLog, NotificationItem, ChatMessage, CurrentUser };

interface IePilotContextType {
  // Auth
  currentUser: CurrentUser | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  createAccountWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;

  // Data
  students: Student[];
  tasks: TaskItem[];
  observations: ObservationLog[];
  notifications: NotificationItem[];
  chatMessages: ChatMessage[];
  selectedStudentId: string | null;
  setSelectedStudentId: (id: string | null) => void;

  // Actions
  toggleTask: (id: string) => void;
  addObservation: (studentId: string, category: string, text: string) => void;
  addChatMessage: (text: string) => void;
  clearNotifications: () => void;
  markNotificationAsRead: (id: string) => void;

  // Status
  isLoading: boolean;
  authError: string | null;
}

const IePilotContext = createContext<IePilotContextType | undefined>(undefined);

const initialChatMessages: ChatMessage[] = [
  {
    id: "msg-1",
    sender: "pilot",
    text: "Hello! I am your Pilot, your AI Co-pilot for Special Education. How can I assist you with your students or documentation today?",
    timestamp: "10:00 AM",
  },
];

// ─── Helper: build user-scoped Firestore paths ──────────────────────────────
const userCollection = (uid: string, col: string) =>
  collection(db, "users", uid, col);
const userDoc = (uid: string, col: string, docId: string) =>
  doc(db, "users", uid, col, docId);

export const IePilotProvider = ({ children }: { children: ReactNode }) => {
  // ── Auth state ──────────────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  // ── Data state ──────────────────────────────────────────────────────
  const [students, setStudents] = useState<Student[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [observations, setObservations] = useState<ObservationLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(initialChatMessages);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // ── Status ──────────────────────────────────────────────────────────
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // ─── Google sign-in ─────────────────────────────────────────────────
  const signInWithGoogle = useCallback(async () => {
    try {
      setAuthError(null);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      // onAuthStateChanged will handle the rest
    } catch (err: any) {
      console.error("Google sign-in failed:", err);
      setAuthError(err.message);
    }
  }, []);

  // ─── Email sign-in ──────────────────────────────────────────────────
  const signInWithEmail = useCallback(async (email: string, password: string) => {
    try {
      setAuthError(null);
      setIsLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.error("Email sign-in failed:", err);
      let message = err.message;
      if (err.code === "auth/invalid-credential" || err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        message = "Invalid email or password.";
      } else if (err.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      }
      setAuthError(message);
      setIsLoading(false);
      throw err;
    }
  }, []);

  // ─── Email sign-up ──────────────────────────────────────────────────
  const createAccountWithEmail = useCallback(async (email: string, password: string, displayName: string) => {
    try {
      setAuthError(null);
      setIsLoading(true);
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, { displayName });
        setFirebaseUser(userCredential.user);
        setCurrentUser({
          uid: userCredential.user.uid,
          displayName: displayName,
          email: userCredential.user.email || "",
          photoURL: null,
        });
      }
    } catch (err: any) {
      console.error("Account creation failed:", err);
      let message = err.message;
      if (err.code === "auth/email-already-in-use") {
        message = "This email is already registered.";
      } else if (err.code === "auth/weak-password") {
        message = "Password should be at least 6 characters.";
      } else if (err.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      }
      setAuthError(message);
      setIsLoading(false);
      throw err;
    }
  }, []);

  // ─── Sign out ───────────────────────────────────────────────────────
  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      setCurrentUser(null);
      setFirebaseUser(null);
      setStudents([]);
      setTasks([]);
      setObservations([]);
      setNotifications([]);
      setChatMessages(initialChatMessages);
    } catch (err: any) {
      console.error("Sign-out error:", err);
    }
  }, []);

  // ─── Seed user-scoped Firestore if empty ────────────────────────────
  const seedDatabaseIfEmpty = useCallback(async (uid: string) => {
    try {
      const mockCodes: Record<string, string> = {
        "leo-martinez": "111111",
        "maya-johnson": "222222",
        "samir-patel": "333333"
      };

      const batch = writeBatch(db);
      let needsCommit = false;

      // Seed students, profiles, and invites individually if missing
      for (const student of seedStudents) {
        const studentRef = userDoc(uid, "students", student.id);
        const studentSnap = await getDoc(studentRef);
        if (!studentSnap.exists()) {
          batch.set(studentRef, student);
          needsCommit = true;
        }

        const profileDocRef = doc(db, "studentProfiles", student.id);
        const profileSnap = await getDoc(profileDocRef);
        if (!profileSnap.exists()) {
          batch.set(profileDocRef, {
            ...student,
            studentId: student.id,
            teacherUid: uid,
            linkedStudentUid: null,
          });
          needsCommit = true;
        }

        const code = mockCodes[student.id];
        if (code) {
          const inviteDocRef = doc(db, "studentInvites", code);
          const inviteSnap = await getDoc(inviteDocRef);
          if (!inviteSnap.exists()) {
            batch.set(inviteDocRef, {
              code,
              studentId: student.id,
              teacherUid: uid,
              createdAt: new Date().toISOString(),
            });
            needsCommit = true;
          }
        }
      }

      // Seed tasks, observations, and notifications if students snap is empty
      const snap = await getDocs(userCollection(uid, "students"));
      if (snap.empty) {
        seedTasks.forEach((task) => {
          batch.set(userDoc(uid, "tasks", task.id), task);
        });
        seedObservations.forEach((obs) => {
          batch.set(userDoc(uid, "observations", obs.id), obs);
        });
        seedNotifications.forEach((notif) => {
          batch.set(userDoc(uid, "notifications", notif.id), notif);
        });
        needsCommit = true;
      }

      if (needsCommit) {
        console.log("Seeding missing demo data...");
        await batch.commit();
        console.log("Database seeded successfully!");
      }
    } catch (e: any) {
      console.error("Database seeding failed:", e);
    }
  }, []);

  // ─── Auth state listener & real-time Firestore subscriptions ────────
  useEffect(() => {
    let unsubStudents: (() => void) | null = null;
    let unsubTasks: (() => void) | null = null;
    let unsubObs: (() => void) | null = null;
    let unsubNotifs: (() => void) | null = null;

    const cleanupSubscriptions = () => {
      if (unsubStudents) { unsubStudents(); unsubStudents = null; }
      if (unsubTasks) { unsubTasks(); unsubTasks = null; }
      if (unsubObs) { unsubObs(); unsubObs = null; }
      if (unsubNotifs) { unsubNotifs(); unsubNotifs = null; }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      // Clean up any existing listeners first
      cleanupSubscriptions();

      if (user) {
        // Map Firebase user to our CurrentUser shape
        setFirebaseUser(user);
        setCurrentUser({
          uid: user.uid,
          displayName: user.displayName || "Teacher",
          email: user.email || "",
          photoURL: user.photoURL,
        });
        setAuthError(null);

        const uid = user.uid;
        await seedDatabaseIfEmpty(uid);

        // Subscribe to user-scoped collections
        unsubStudents = onSnapshot(userCollection(uid, "students"), (snapshot) => {
          const list: Student[] = [];
          snapshot.forEach((d) => list.push(d.data() as Student));
          setStudents(list);
        });

        unsubTasks = onSnapshot(userCollection(uid, "tasks"), (snapshot) => {
          const list: TaskItem[] = [];
          snapshot.forEach((d) => list.push(d.data() as TaskItem));
          setTasks(
            list.sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1))
          );
        });

        unsubObs = onSnapshot(userCollection(uid, "observations"), (snapshot) => {
          const list: ObservationLog[] = [];
          snapshot.forEach((d) => list.push(d.data() as ObservationLog));
          setObservations(list.sort((a, b) => b.id.localeCompare(a.id)));
        });

        unsubNotifs = onSnapshot(userCollection(uid, "notifications"), (snapshot) => {
          const list: NotificationItem[] = [];
          snapshot.forEach((d) => list.push(d.data() as NotificationItem));
          setNotifications(list);
          setIsLoading(false);
        });
      } else {
        // No user — not signed in
        setCurrentUser(null);
        setFirebaseUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      cleanupSubscriptions();
    };
  }, [seedDatabaseIfEmpty]);

  // ─── Actions ────────────────────────────────────────────────────────

  const toggleTask = async (id: string) => {
    if (!currentUser) return;
    try {
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      await updateDoc(userDoc(currentUser.uid, "tasks", id), {
        completed: !task.completed,
        time: task.completed ? "Due soon" : "Completed",
      });
    } catch (e) {
      console.error("Error toggling task:", e);
    }
  };

  const addObservation = async (studentId: string, category: string, text: string) => {
    if (!currentUser) return;
    try {
      const student = students.find((s) => s.id === studentId);
      if (!student) return;

      const newId = `obs-${Date.now()}`;
      const newLog: ObservationLog = {
        id: newId,
        studentId,
        studentName: student.name,
        category,
        text,
        timestamp: "Just now",
        author: currentUser.displayName,
      };

      await setDoc(userDoc(currentUser.uid, "observations", newId), newLog);

      // Demonstrative goal progression check
      if (studentId === "leo-martinez" && category === "Speech") {
        const updatedProgress = Math.min(student.progress + 5, 100);
        const updatedGoals = student.goals.map((g) =>
          g.id === "leo-goal-1" ? { ...g, current: Math.min(g.current + 5, 80) } : g
        );
        await updateDoc(userDoc(currentUser.uid, "students", studentId), {
          progress: updatedProgress,
          goals: updatedGoals,
        });
      }
    } catch (e) {
      console.error("Error adding observation:", e);
    }
  };

  const addChatMessage = async (text: string) => {
    if (!firebaseUser) return;

    const userMsgId = `msg-user-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setChatMessages((prev) => [...prev, newMsg]);

    const pilotMsgId = `msg-pilot-${Date.now()}`;
    setChatMessages((prev) => [
      ...prev,
      {
        id: pilotMsgId,
        sender: "pilot",
        text: "Thinking...",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);

    try {
      // Get the current user's ID token for server-side authentication
      const idToken = await firebaseUser.getIdToken();

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          message: text,
          chatHistory: chatMessages,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.message || errorData.error || "An error occurred";
        setChatMessages((prev) =>
          prev.map((msg) =>
            msg.id === pilotMsgId
              ? { ...msg, text: `⚠️ **System Message:** ${errorMessage}` }
              : msg
          )
        );
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Unable to obtain stream reader");
      }

      const decoder = new TextDecoder();
      let pilotReply = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        if (pilotReply === "") {
          pilotReply = chunk;
        } else {
          pilotReply += chunk;
        }

        setChatMessages((prev) =>
          prev.map((msg) =>
            msg.id === pilotMsgId ? { ...msg, text: pilotReply } : msg
          )
        );
      }
    } catch (err: any) {
      console.error("Error communicating with AI Pilot:", err);
      setChatMessages((prev) =>
        prev.map((msg) =>
          msg.id === pilotMsgId
            ? { ...msg, text: `⚠️ Could not reach Copilot Agent: ${err.message}` }
            : msg
        )
      );
    }
  };

  const clearNotifications = async () => {
    if (!currentUser) return;
    try {
      const batch = writeBatch(db);
      notifications.forEach((n) => {
        batch.update(userDoc(currentUser.uid, "notifications", n.id), { read: true });
      });
      await batch.commit();
    } catch (e) {
      console.error("Error clearing notifications:", e);
    }
  };

  const markNotificationAsRead = async (id: string) => {
    if (!currentUser) return;
    try {
      await updateDoc(userDoc(currentUser.uid, "notifications", id), { read: true });
    } catch (e) {
      console.error("Error marking notification read:", e);
    }
  };

  return (
    <IePilotContext.Provider
      value={{
        currentUser,
        signInWithGoogle,
        signInWithEmail,
        createAccountWithEmail,
        signOut,
        students,
        tasks,
        observations,
        notifications,
        chatMessages,
        selectedStudentId,
        setSelectedStudentId,
        toggleTask,
        addObservation,
        addChatMessage,
        clearNotifications,
        markNotificationAsRead,
        isLoading,
        authError,
      }}
    >
      {children}
    </IePilotContext.Provider>
  );
};

export const useIePilot = () => {
  const context = useContext(IePilotContext);
  if (context === undefined) {
    throw new Error("useIePilot must be used within an IePilotProvider");
  }
  return context;
};
