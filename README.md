# IEPilot — AI Special Education Co-Navigator (Teacher & Student Workspace)

**IEPilot** is an AI-powered assistant designed specifically for Special Education (SpEd) teachers, students, and parents. It is designed to act as an overlay integrating directly with a school's Learning Management System (LMS) like **Moodle** via a custom **Moodle MCP (Model Context Protocol) Server**.

![IEPilot Header](/Users/abbaalanadia/.gemini/antigravity-ide/brain/ea0c1780-dad0-4664-9535-61809d5b465e/iepilot_card_illustration_1783178756718.png)

---

## 🏆 Kaggle Capstone Project Showcase

This project is submitted for the **AI Agents: Intensive Vibe Coding Capstone Project (July 2026)**. It implements and demonstrates the core concepts taught in the course:

### 1. 🤖 Agent Development Kit (ADK)
*   **Orchestration**: Built using the official `@google/adk` to construct and manage the life cycle of responsive AI agents.
*   **State & Session Management**: Utilizes the ADK's `Runner`, `InMemorySessionService`, and `createEvent` to stream chat events and maintain conversation memory (see [route.ts](file:///Users/abbaalanadia/Development/stitch_iepilot_ai_copilot/src/app/api/chat/route.ts)).

### 2. 🛠️ Agent Skills (Function Calling)
*   **Dynamic Data Tools**: The agent uses custom schema-validated tools built with `FunctionTool` and Zod (see [firestoreTools.ts](file:///Users/abbaalanadia/Development/stitch_iepilot_ai_copilot/src/agents/firestoreTools.ts)) to interact with live Firestore collections.
*   **Capabilities**:
    *   `listAllStudents`: Fetches active student lists.
    *   `getStudentProfile`: Inspects live classifications, strengths, and accommodations.
    *   `getStudentObservations`: Reads recent classroom behavioral logs.
    *   `draftIepGoal`: Automatically crafts measurable, IDEA-compliant IEP goals.

### 3. 🔐 Security & Access Control Features
*   **Server-Side Auth**: Next.js API endpoints inspect incoming request headers and enforce token authentication via Firebase Admin SDK (`adminAuth.verifyIdToken()`).
*   **Granular Firestore Security Rules**: Fully configured and tested [firestore.rules](file:///Users/abbaalanadia/Development/stitch_iepilot_ai_copilot/firestore.rules) ensure multi-tenant safety:
    *   Teachers can only read/write documents scoped under their own `/users/{uid}` path.
    *   Students can only access their linked profiles using unique, server-validated invite codes (`linkedStudentUid` match).

### 4. 🔌 Model Context Protocol (MCP) Overlay
*   **LMS Overlay Concept**: Designed to run as an overlay on standard Moodle installations. The agent requests live data (e.g. gradebooks, forum posts, profiles) from a custom Moodle MCP server instead of requiring duplicate entry.

---

## 📐 System Architecture

```
                    ┌──────────────────────────────┐
                    │      Next.js Frontend        │
                    │  (Teacher Dashboard, Student │
                    │   Portal, & Chat Overlay)    │
                    └──────────────┬───────────────┘
                                   │
                     JSON Requests │ (with Firebase ID Token)
                                   ▼
                    ┌──────────────────────────────┐
                    │      Next.js API Route       │
                    │  • Auth Token Verification   │
                    │  • ADK Runner Orchestration  │
                    └──────────────┬───────────────┘
                                   │
               Invokes Tools & API │ (Powered by Gemini 2.5 Flash)
                                   ▼
   ┌────────────────────────────────────────────────────────────────┐
   │                        Data & Integrations                     │
   │  ┌──────────────────────┐            ┌──────────────────────┐  │
   │  │   Cloud Firestore    │            │  Moodle MCP Server   │  │
   │  │ (Caseload, Logs,     │            │ (Live LMS Grades,    │  │
   │  │  Profiles, Rules)    │            │  Accommodations)     │  │
   │  └──────────────────────┘            └──────────────────────┘  │
   └────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Key Capabilities

*   **Teacher Copilot ("The Pilot")**: Accessible via the chat overlay. Acts as a co-navigator to review caseloads, check goal trends, generate activities, and draft goals.
*   **Specialized Personas**: Supports specialized prompts targeting specific teacher duties (e.g., Compliance Auditor, Behavioral Specialist, Curriculum Adaptor, and Parent Liaison).
*   **Student Portal**: Provides an accessible, focused UI for students to check their daily goals, reflect in a personal learning journal, and request teacher assistance with a single click.
*   **Parent Portal**: Dedicated portal for parents/guardians to securely view progress reports and accommodations.

---

## 🛠️ Tech Stack

*   **Frontend**: Next.js 16 (Turbopack) & React 19.
*   **Styling**: Modern Vanilla CSS for clean, high-performance layouts.
*   **AI Orchestration**: `@google/adk` (Gemini 2.5 Flash) with Custom Function Tools.
*   **Database & Auth**: Cloud Firestore & Firebase Auth (Google sign-in and email authentication).
*   **Security Auditor**: Custom Firestore security rules ensuring secure tenant and role isolation.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create a `.env.local` file in the root directory:
```env
# Gemini API Key (Required for AI Copilot Chat)
GEMINI_API_KEY=your-api-key-here

# Firebase Web Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-app.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id

# Firebase Admin SDK Credentials (JSON format for API routes)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"..."}
```

### 3. Seed Database & E2E Testing
Populate your Firestore instance with sample teacher caseloads, tasks, and observations:
```bash
npm run seed:e2e
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎭 AI Copilot: Specialized Personas & Skills (Moodle MCP Powered)

The IEPilot Copilot supports specialized personas that teachers can toggle depending on their current task. Each persona utilizes tools that leverage the **Moodle MCP Server** to read live student data directly from the LMS database, eliminating duplicate entry and ensuring compliance.

### 👥 Specialized Personas
*   **⚖️ The Compliance Auditor (IEP Writer)**
    *   **Focus**: Drafting SMART, legally compliant IEP goals and mapping them to state standards.
    *   **Moodle Integration**: Queries student classification tags and historical accommodations from Moodle course profiles to verify that new goals align with the student's documented needs.
*   **🧠 The Behavioral Specialist (BIP Router)**
    *   **Focus**: Analyzing student classroom behavior and drafting positive intervention strategies.
    *   **Moodle Integration**: Analyzes student activity completion logs, Moodle forum interactions, and assignment submission timestamps to identify engagement patterns or stress triggers.
*   **🎨 The Curriculum Adaptor (Lesson Planner)**
    *   **Focus**: Scaffolding and adjusting standard curriculum materials for diverse learners.
    *   **Moodle Integration**: Inspects upcoming Moodle lesson tasks and assignments to automatically generate tailored, accessible adaptations (e.g. text-to-speech cues, dysgraphia aids) for specific students.
*   **🤝 The Parent Liaison (Family Communicator)**
    *   **Focus**: Translating complex academic jargon into warm, clear progress updates for families.
    *   **Moodle Integration**: Fetches recent Moodle grades, teacher feedback, and attendance logs to draft progress reports and reassuring emails for parents.

### 🛠️ Copilot Skills (MCP Function Tools)
*   **`listAllStudents`**: Lists the teacher's active SpEd caseload mapped from Moodle enrollments.
*   **`getStudentProfile`**: Retrieves live accommodations, strengths, and classifications from Moodle student profile meta-fields.
*   **`getStudentObservations` / `analyzeBehavioralLogs`**: Fetches recent observation notes and correlates them with Moodle activity logs to identify behavioral triggers.
*   **`modifyLessonActivity`**: Pulls a specific Moodle assignment details and generates modified materials/accommodations.
*   **`validateGoalCompliance` / `draftIepGoal`**: Drafts measurable IEP goals matching the student's eligibility criteria retrieved via the Moodle MCP.
*   **`draftParentReport`**: Automatically compiles gradebook and behavioral data from Moodle into an encouraging parent newsletter update.
