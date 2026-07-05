import type {
  Student,
  TaskItem,
  ObservationLog,
  NotificationItem,
} from "@/types";

// ─── Demo Students ───────────────────────────────────────────────────────────

export const seedStudents: Student[] = [
  {
    id: "leo-martinez",
    name: "Leo Martinez",
    grade: "4th Grade",
    age: 10,
    classification: ["Specific Learning Disability", "Speech/Language"],
    accommodations: [
      "Extended time on tests (1.5x)",
      "Text-to-speech for reading",
      "Frequent breaks (every 20m)",
    ],
    strengths: ["Creative Thinking", "Visual Memory", "Empathetic", "Strong Vocabulary"],
    preferences: ["Auditory Learning", "Small Groups", "Visual Aids"],
    goals: [
      {
        id: "leo-goal-1",
        area: "Reading Comprehension",
        description:
          "Leo will identify the main idea and 3 supporting details in a 4th-grade text.",
        target: "80%",
        current: 65,
        color: "primary",
      },
      {
        id: "leo-goal-2",
        area: "Math Problem Solving",
        description:
          "Leo will solve multi-step word problems using visual aids.",
        target: "4/5 trials",
        current: 80,
        color: "secondary",
      },
    ],
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCS6MzqHLQOD6E3JEsgr8kmKIDUaW7P5iEDkBbQ5l8oYy69YoKwA2ZUzzTF_YEOSwjioTsxnKyUT-Vhatjf9BfoYcazOqrXfigPdbxmqZgI273nRiTtnfeZujOUopi-TLdYBxkYxlC4CEzgSMA9_J-wy2Y3dVBsKMkKHngwJsOvKWu0PMwC3aD1-NYlhv3IIUxakuzOcHrf-rLX8pE5UELknF4-vDkFRuY2-DD-bv_OUZFU9_XmOCrfhTy728LSLsb2E8eLb_4oo6Oj",
    attentionNeeded: true,
    meetingSoon: false,
    category: ["Speech", "Behavioral"],
    progress: 75,
    todayGoal: "Focus for 15m",
    todayGoalCompleted: true,
  },
  {
    id: "maya-johnson",
    name: "Maya Johnson",
    grade: "4th Grade",
    age: 9,
    classification: ["Specific Learning Disability", "Dyscalculia"],
    accommodations: [
      "Use of calculator on math sheets",
      "Checklists for multi-step tasks",
      "Preferential seating close to teacher",
    ],
    strengths: ["Highly Verbal", "Excellent Collaborator", "Artistic"],
    preferences: ["Visual Charts", "Peer Buddy Support"],
    goals: [
      {
        id: "maya-goal-1",
        area: "Read Aloud fluency",
        description:
          "Maya will read a 4th grade level passage at 95 words per minute.",
        target: "95 WPM",
        current: 40,
        color: "secondary",
      },
    ],
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA8Fy_WqTiMbOis_0UMMkIDgtn25r7WJPCXvXIq6fPvOzSQic0hAXJVEgjuETRGVkXebVGreW-epTYUFkz1yof23eshCCSS9hwxAH4glmXhnqjYoiQUrYeLrgg-gowKdKz9ceieJEbO-MBT4nC1e1FgWLb6YUpkaiG4aHaAeI2rXWtzZh0enk8b2CRfgdX_HqIecKaiPop4Iudi_CMEv4DEbdLhiChE6k5ByAY9DtUsUNuOelo_-syVZOm10wdM560m25g6CoPTBObg",
    attentionNeeded: false,
    meetingSoon: true,
    category: ["Reading", "Math"],
    progress: 40,
    todayGoal: "Read Aloud passage",
    todayGoalCompleted: false,
  },
  {
    id: "samir-patel",
    name: "Samir Patel",
    grade: "5th Grade",
    age: 11,
    classification: ["ADHD", "Executive Functioning Deficits"],
    accommodations: [
      "Visual timers for task durations",
      "Pre-written class outlines",
      "Opportunity for physical movement breaks",
    ],
    strengths: ["Inquisitive", "STEM Interests", "Problem Solving"],
    preferences: ["Hands-on experiments", "Self-monitoring checklists"],
    goals: [
      {
        id: "samir-goal-1",
        area: "Executive Function",
        description:
          "Samir will log his daily class assignments in his planner with independence.",
        target: "9/10 days",
        current: 90,
        color: "primary",
      },
    ],
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCcSpWOQXee9jfE8wOyDlPu8D89vyy403qUOguiJHHkkdE2MBTeABXsGBDpl1Bl3r9IIiV8CHYApw_AsQwVOhwHNrlrlIjc0sOOk0EO7Z_8UXqjaJPiW6M67gSrrpfKLgQ2snlwce4dEl26bXlL3_3UhhP9PL1jvqtudIkvoiUOfPdCIygw3775k276hDoy0clMocesPqZQMaKd15eFJ5LlZcrdIeNRbcNjUaURyln05NIkKXg77HzwnhuwxK2Uu_phkR6RoEnrxs2n",
    attentionNeeded: false,
    meetingSoon: false,
    category: ["Executive Function"],
    progress: 90,
    todayGoal: "Planner Check",
    todayGoalCompleted: true,
  },
];

// ─── Demo Tasks ──────────────────────────────────────────────────────────────

export const seedTasks: TaskItem[] = [
  { id: "task-1", text: "Review Leo's OT report", time: "Due 2:00 PM", completed: false },
  { id: "task-2", text: "Prepare draft for Mia's annual", time: "Due EOD", completed: false },
  { id: "task-3", text: "Update progress data for Maya", time: "Completed", completed: true },
];

// ─── Demo Observations ──────────────────────────────────────────────────────

export const seedObservations: ObservationLog[] = [
  {
    id: "obs-1",
    studentId: "leo-martinez",
    studentName: "Leo Martinez",
    category: "Behavioral",
    text: "Leo successfully requested a sensory break using his communication card instead of becoming dysregulated during transition to reading time.",
    timestamp: "Today, 10:15 AM",
    author: "Demo Teacher",
  },
  {
    id: "obs-2",
    studentId: "maya-johnson",
    studentName: "Maya Johnson",
    category: "Academic",
    text: "Maya completed 4 out of 5 math problems involving double-digit addition using block manipulatives, demonstrating high engagement.",
    timestamp: "Yesterday, 2:30 PM",
    author: "Demo Teacher",
  },
  {
    id: "obs-3",
    studentId: "samir-patel",
    studentName: "Samir Patel",
    category: "Executive Function",
    text: "Samir successfully used his visual timer to stay on-task for 20 continuous minutes during writing session without verbal prompting.",
    timestamp: "2 days ago, 11:00 AM",
    author: "Demo Teacher",
  },
];

// ─── Demo Notifications ─────────────────────────────────────────────────────

export const seedNotifications: NotificationItem[] = [
  {
    id: "notif-1",
    title: "IEP Draft Feedback Ready",
    description:
      "Speech therapist approved the updated language accommodations on Mia T's plan.",
    time: "2 hours ago",
    read: false,
    type: "info",
  },
  {
    id: "notif-2",
    title: "Goal Progress Alert",
    description:
      "Leo M has not had an observation log registered for his reading comprehension goal in 5 days.",
    time: "4 hours ago",
    read: false,
    type: "alert",
  },
  {
    id: "notif-3",
    title: "Upcoming IEP Meeting",
    description:
      "Annual review meeting with Mia T's parents tomorrow at 9:00 AM in Room 104.",
    time: "1 day ago",
    read: true,
    type: "event",
  },
];
