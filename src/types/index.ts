// Shared type definitions for the IEPilot application.
// All client and server modules should import from this file.

export interface Goal {
  id: string;
  area: string;
  description: string;
  target: string;
  current: number;
  color: "primary" | "secondary" | "tertiary" | "error";
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  age: number;
  classification: string[];
  accommodations: string[];
  strengths: string[];
  preferences: string[];
  goals: Goal[];
  avatar: string;
  attentionNeeded: boolean;
  meetingSoon: boolean;
  category: string[];
  progress: number;
  todayGoal: string;
  todayGoalCompleted: boolean;
}

export interface TaskItem {
  id: string;
  text: string;
  time: string;
  completed: boolean;
}

export interface ObservationLog {
  id: string;
  studentId: string;
  studentName: string;
  category: string;
  text: string;
  timestamp: string;
  author: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: "alert" | "event" | "info";
}

export interface ChatMessage {
  id: string;
  sender: "user" | "pilot";
  text: string;
  timestamp: string;
}

export interface CurrentUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
}
