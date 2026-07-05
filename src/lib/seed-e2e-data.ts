import type { Student, TaskItem, ObservationLog, NotificationItem } from "@/types";

// PERSONAS
export interface SeedUser {
  email: string;
  password: string;
  displayName: string;
  uid: string; // Predefined deterministic UIDs for consistency
}

export const seedUsers: SeedUser[] = [
  {
    email: "teacher.sarah@iepilot-test.com",
    password: "Test1234!",
    displayName: "Sarah Jenkins",
    uid: "sarah-jenkins-e2e-uid",
  },
  {
    email: "teacher.james@iepilot-test.com",
    password: "Test1234!",
    displayName: "James Miller",
    uid: "james-miller-e2e-uid",
  },
  {
    email: "teacher.maria@iepilot-test.com",
    password: "Test1234!",
    displayName: "Maria Rodriguez",
    uid: "maria-rodriguez-e2e-uid",
  },
  {
    email: "teacher.empty@iepilot-test.com",
    password: "Test1234!",
    displayName: "New Teacher",
    uid: "new-teacher-e2e-uid",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 1. SARAH JENKINS (Experienced SpEd - Full caseload, uses current seed data)
// ─────────────────────────────────────────────────────────────────────────────
import {
  seedStudents as sarahStudentsList,
  seedTasks as sarahTasksList,
  seedObservations as sarahObservationsList,
  seedNotifications as sarahNotificationsList,
} from "./seed-data";

export const sarahStudents = sarahStudentsList;
export const sarahTasks = sarahTasksList;
export const sarahObservations = sarahObservationsList;
export const sarahNotifications = sarahNotificationsList;

// ─────────────────────────────────────────────────────────────────────────────
// 2. JAMES MILLER (New teacher - 1 student, Aiden Brooks, autism, visual supports)
// ─────────────────────────────────────────────────────────────────────────────
export const jamesStudents: Student[] = [
  {
    id: "aiden-brooks",
    name: "Aiden Brooks",
    grade: "2nd Grade",
    age: 7,
    classification: ["Autism Spectrum Disorder", "Speech/Language Impairment"],
    accommodations: [
      "Visual schedule at desk",
      "Noise-cancelling headphones during assemblies",
      "Token economy behavior system",
      "Sensory cool-down area access",
    ],
    strengths: ["Puzzles & Building Blocks", "Strong Interest in Dinosaurs", "Visual Memory"],
    preferences: ["Highly Structured Tasks", "Picture Exchange Communication (PECS)"],
    goals: [
      {
        id: "aiden-goal-1",
        area: "Communication",
        description: "Aiden will use PECS or verbal approximation to request items from peers.",
        target: "4/5 opportunities",
        current: 60,
        color: "primary",
      },
      {
        id: "aiden-goal-2",
        area: "Behavioral Transition",
        description: "Aiden will transition between activities within 2 minutes using visual warnings.",
        target: "80% of transitions",
        current: 50,
        color: "secondary",
      },
    ],
    avatar: "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=150",
    attentionNeeded: false,
    meetingSoon: false,
    category: ["Autism", "Speech"],
    progress: 55,
    todayGoal: "Request puzzle piece from peer",
    todayGoalCompleted: false,
  },
];

export const jamesTasks: TaskItem[] = [
  { id: "james-task-1", text: "Create visual token board for Aiden", time: "Due 9:00 AM", completed: false },
  { id: "james-task-2", text: "Consult with Speech Language Pathologist", time: "Due 1:30 PM", completed: false },
];

export const jamesObservations: ObservationLog[] = [
  {
    id: "james-obs-1",
    studentId: "aiden-brooks",
    studentName: "Aiden Brooks",
    category: "Speech",
    text: "Aiden used a 3-picture PECS strip to request dinosaur book from classmate with minimal verbal prompting.",
    timestamp: "Today, 11:30 AM",
    author: "James Miller",
  },
];

export const jamesNotifications: NotificationItem[] = [
  {
    id: "james-notif-1",
    title: "Welcome to IEPilot!",
    description: "Your co-pilot profile is set up. Get started by adding a task or observation.",
    time: "5 minutes ago",
    read: false,
    type: "info",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 3. MARIA RODRIGUEZ (Overwhelmed - 6 students, lots of overdue tasks & goal concerns)
// ─────────────────────────────────────────────────────────────────────────────
export const mariaStudents: Student[] = [
  {
    id: "liam-connor",
    name: "Liam Connor",
    grade: "5th Grade",
    age: 11,
    classification: ["ADHD", "Emotional Disturbance"],
    accommodations: ["Cool-down passes", "Frequent movement breaks", "Double sets of textbooks"],
    strengths: ["Creative Writer", "Empathetic Leader", "Athletic"],
    preferences: ["Movement-based learning", "One-on-one checks"],
    goals: [
      { id: "liam-goal-1", area: "Self-Regulation", description: "Liam will use positive coping strategies during frustration.", target: "90% accuracy", current: 30, color: "error" }
    ],
    avatar: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=150",
    attentionNeeded: true,
    meetingSoon: true,
    category: ["Behavioral"],
    progress: 30,
    todayGoal: "Use coping card",
    todayGoalCompleted: false,
  },
  {
    id: "sophia-taylor",
    name: "Sophia Taylor",
    grade: "3rd Grade",
    age: 8,
    classification: ["Specific Learning Disability", "Dyslexia"],
    accommodations: ["Audio books", "Font magnification", "Oral testing options"],
    strengths: ["Imaginative Illustrator", "Storytelling"],
    preferences: ["Graphic organizers", "Hands-on reading aids"],
    goals: [
      { id: "sophia-goal-1", area: "Reading", description: "Sophia will decode 3-syllable phonetic words in passages.", target: "85% accuracy", current: 55, color: "secondary" }
    ],
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
    attentionNeeded: false,
    meetingSoon: false,
    category: ["Reading"],
    progress: 55,
    todayGoal: "Decode 5 selected words",
    todayGoalCompleted: true,
  },
  {
    id: "jackson-davis",
    name: "Jackson Davis",
    grade: "4th Grade",
    age: 10,
    classification: ["Intellectual Disability"],
    accommodations: ["Modified curriculum", "Simplified directions", "Calculators & visual charts"],
    strengths: ["Warm and Friendly", "Helpful Classroom Helper"],
    preferences: ["Visual routines", "Peer buddy guidance"],
    goals: [
      { id: "jackson-goal-1", area: "Functional Math", description: "Jackson will count currency combinations up to $5.00.", target: "90% of trials", current: 40, color: "tertiary" }
    ],
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    attentionNeeded: true,
    meetingSoon: false,
    category: ["Math"],
    progress: 40,
    todayGoal: "Identify dollar bills",
    todayGoalCompleted: false,
  },
  {
    id: "emma-wilson",
    name: "Emma Wilson",
    grade: "1st Grade",
    age: 6,
    classification: ["Speech or Language Impairment"],
    accommodations: ["Visual prompt boards", "Extra processing time"],
    strengths: ["Singing & Rhythms", "Expressive Drawing"],
    preferences: ["Music prompts", "Small group interaction"],
    goals: [
      { id: "emma-goal-1", area: "Articulation", description: "Emma will articulate the /l/ phoneme in all word positions.", target: "80% accuracy", current: 65, color: "primary" }
    ],
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    attentionNeeded: false,
    meetingSoon: true,
    category: ["Speech"],
    progress: 65,
    todayGoal: "Pronounce /l/ words",
    todayGoalCompleted: true,
  },
  {
    id: "noah-martinez",
    name: "Noah Martinez",
    grade: "2nd Grade",
    age: 7,
    classification: ["Multiple Disabilities"],
    accommodations: ["Adaptive seating", "Assistive tech pointer", "Frequent repositioning"],
    strengths: ["Enthusiastic Responder", "Enjoys Audio Books"],
    preferences: ["Sensory-rich experiences", "Switch-operated tools"],
    goals: [
      { id: "noah-goal-1", area: "Assistive Tech", description: "Noah will select choice icons using a switch interface.", target: "75% of attempts", current: 50, color: "secondary" }
    ],
    avatar: "https://images.unsplash.com/photo-1489980508314-941910ded1f4?w=150",
    attentionNeeded: true,
    meetingSoon: false,
    category: ["Other"],
    progress: 50,
    todayGoal: "Trigger screen switch",
    todayGoalCompleted: false,
  },
  {
    id: "olivia-smith",
    name: "Olivia Smith",
    grade: "5th Grade",
    age: 11,
    classification: ["Other Health Impairment (Epilepsy)"],
    accommodations: ["Seizure action protocol", "Frequent hydration", "Delayed start of testing"],
    strengths: ["Highly Organized", "Excellent Note Taker"],
    preferences: ["Step-by-step checklists", "Quiet working zones"],
    goals: [
      { id: "olivia-goal-1", area: "Task Persistence", description: "Olivia will self-monitor stamina for 25 minutes.", target: "90% of sessions", current: 75, color: "primary" }
    ],
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
    attentionNeeded: false,
    meetingSoon: false,
    category: ["Executive Function"],
    progress: 75,
    todayGoal: "Fill in stamina tracker",
    todayGoalCompleted: true,
  },
];

export const mariaTasks: TaskItem[] = [
  { id: "maria-task-1", text: "Draft Liam's Behavior Intervention Plan (BIP)", time: "OVERDUE", completed: false },
  { id: "maria-task-2", text: "Schedule Emma's Annual IEP meeting", time: "Due today", completed: false },
  { id: "maria-task-3", text: "Coordinate wheelchair tray for Noah", time: "Due tomorrow", completed: false },
  { id: "maria-task-4", text: "Submit quarterly progress updates for Jackson", time: "Due in 2 days", completed: false },
  { id: "maria-task-5", text: "Email Sophia's parents details for next reading intervention", time: "Completed", completed: true },
];

export const mariaObservations: ObservationLog[] = [
  {
    id: "maria-obs-1",
    studentId: "liam-connor",
    studentName: "Liam Connor",
    category: "Behavioral",
    text: "Liam had a verbal outburst during math class, refusing to complete assignment. Used cool-down pass after 3 minutes.",
    timestamp: "Today, 9:30 AM",
    author: "Maria Rodriguez",
  },
  {
    id: "maria-obs-2",
    studentId: "sophia-taylor",
    studentName: "Sophia Taylor",
    category: "Academic",
    text: "Sophia successfully decoded all words ending in '-tion' during a guided reading exercise.",
    timestamp: "Yesterday, 1:45 PM",
    author: "Maria Rodriguez",
  },
];

export const mariaNotifications: NotificationItem[] = [
  {
    id: "maria-notif-1",
    title: "IEP Goal Alert: Liam Connor",
    description: "Liam's self-regulation progress has decreased. Schedule a team check-in.",
    time: "1 hour ago",
    read: false,
    type: "alert",
  },
  {
    id: "maria-notif-2",
    title: "Upcoming IEP Meeting: Emma Wilson",
    description: "Annual IEP review scheduled for Emma on Friday at 10:30 AM in Conference Room B.",
    time: "Yesterday",
    read: false,
    type: "event",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 4. NEW TEACHER (Empty Caseload)
// ─────────────────────────────────────────────────────────────────────────────
export const emptyStudents: Student[] = [];
export const emptyTasks: TaskItem[] = [];
export const emptyObservations: ObservationLog[] = [];
export const emptyNotifications: NotificationItem[] = [
  {
    id: "empty-notif-1",
    title: "Caseload Setup Required",
    description: "Add your first student to get customized insights and progress tools.",
    time: "Just now",
    read: false,
    type: "alert",
  },
];
