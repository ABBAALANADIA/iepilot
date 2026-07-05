export interface AccessibilityProfile {
  fontScale: 'normal' | 'large' | 'x-large';
  highContrast: boolean;
  reducedMotion: boolean;
  simplifiedLayout: boolean;
  visualSupports: boolean;
  audioSupport: boolean;
  colorScheme: 'default' | 'warm' | 'cool' | 'muted';
  interactionStyle: 'touch-standard' | 'touch-large' | 'switch';
  visualMode: 'playful' | 'structured';
}

export interface StudentSession {
  studentId: string;
  teacherUid: string;
  displayName: string;
  avatar: string;
  accessibilityProfile: AccessibilityProfile;
  linkedStudentUid?: string;
}

import type { Student } from ".";

export interface StudentProfileDoc extends Student {
  studentId: string;
  teacherUid: string;
  linkedStudentUid: string | null;
  accessibilityProfile: AccessibilityProfile;
}

export interface JournalEntry {
  id: string;
  studentId: string;
  studentUid: string;
  teacherUid: string;
  mood: 'great' | 'good' | 'okay' | 'hard' | 'tough';
  text: string;
  timestamp: string; // ISO or human readable
  hasAudio: boolean;
}
