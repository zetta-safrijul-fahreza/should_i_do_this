# Implementation Plan: "Should I Do This?" (The Scout's Field Guide)

This document outlines the step-by-step technical implementation plan for building the "Should I Do This?" application based on the provided PRD.

## Tech Stack & Architecture
- **Frontend Framework:** React (via Vite for speed and modern tooling)
- **Styling:** Tailwind CSS (for rapid, aesthetic, and responsive UI design)
- **Icons:** `lucide-react`
- **State Management & Persistence:** React hooks (`useState`, `useEffect`) syncing with `localStorage`
- **AI Integration:** A provider-agnostic, modular service layer designed to be compatible with multiple AI providers (e.g., Anthropic, OpenAI, Google AI Studio). It will be initially mocked for UI development before wiring it up to a unified real API.

---

## Phase 1: Foundation & Scaffold
1. **Initialize Project:**
   - Create a Vite React project.
   - Install and configure Tailwind CSS.
   - Install necessary dependencies (`lucide-react`, `uuid`, etc.).
2. **Directory Structure:**
   - `src/components/`: Core UI blocks (Input, Kanban, Timer, Badges).
   - `src/hooks/`: Custom hooks for state and `localStorage` persistence.
   - `src/services/`: AI engine integration.
3. **Design System:**
   - Set up a "Scout/Field Guide" themed color palette in Tailwind (earthy tones, dark mode friendly, clean typography).

## Phase 2: The Decision Engine (Briefing & Permission Gate)
1. **Input Interface:**
   - Create a prominent, clean input field for the user to ask their "Should I...?" question.
2. **AI Service Integration:**
   - Implement the `analyzeDecision` function that prompts the AI to return a JSON response containing: `verdict`, `reasoning`, `memeContext`, and `roadmap` (3-5 steps).
3. **The Briefing Card:**
   - Design the UI to display the Verdict (Do it/Delegate/Drop/Delay), the objective "Why", and a contextual meme (can use a meme API or placeholder images based on the verdict).
4. **The Permission Gate:**
   - Display the 3-5 step tactical roadmap.
   - Add the "Initiate Launch / Start the Trail" button to convert roadmap steps into Kanban tasks.

## Phase 3: The Field Map (Kanban Board)
1. **Board Layout:**
   - Implement three columns: "The Trailhead" (To-Do), "On the Hike" (Doing), and "The Summit" (Done).
2. **Task Management:**
   - Create a global or context-based state for tasks.
   - Allow drag-and-drop or simple click-to-move functionality to transition tasks between columns.
3. **Visuals:**
   - Style the task cards to look like scout notes or field tickets.

## Phase 4: Fueling & Merit Badges (Gamification)
1. **Pomodoro Timer ("Fuel Burn"):**
   - Build a 25-minute countdown timer component.
   - Include Start, Pause, and Reset controls.
   - Track completed sessions.
2. **The Scout Sash:**
   - Implement a component to display earned badges.
3. **Badge Logic Implementation:**
   - *The Firestarter:* Awarded when the first 25m session completes.
   - *The Navigator:* Awarded when 5 tasks reach "The Summit".
   - *The Deadweight Dropper:* Awarded when the user clicks a "Drop this idea" button after receiving a "Drop" verdict from the AI.

## Phase 5: Persistence & Polish
1. **LocalStorage Syncing:**
   - Ensure all tasks, completed pomodoros, and earned badges are saved to `localStorage` so the user doesn't lose progress on reload.
2. **Animations & Micro-interactions:**
   - Add smooth transitions for the Briefing Card appearance.
   - Add celebratory animations when a task hits "The Summit" or a badge is earned.
3. **Final Review:**
   - Verify the "Time to Action" is under 10 seconds.
   - Ensure the UI feels "weightless" and reduces decision gravity.

---
**Next Steps:** With your approval, I will run the setup commands to initialize the React+Vite app and begin Phase 1 & 2!
