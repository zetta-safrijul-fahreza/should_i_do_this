# PRD: Project "Should I Do This?" (The Scout's Field Guide)

## 1. Vision & Story
**The Problem:** Human decision-making is "heavy" and riddled with bias. When we seek advice, we often get emotional opinions rather than objective analysis. Furthermore, even after deciding to "do it," we get stuck at the "how"—the first step feels like an unscalable mountain.

**The Solution:** A digital **Field Guide** for the modern explorer. Built using the **Antigravity Framework**, this tool strips away the "weight" of overthinking. The AI acts as your **Mission Commander**, providing a cold, hard, bias-free analysis and a tactical roadmap, while you remain the **Scout** in charge of the journey.

---

## 2. User Roles & Personas
### **The Explorer (User)**
* **Context:** Overwhelmed, facing decision paralysis, and seeking clarity.
* **Goal:** To clear the "Decision Fog" and take action without the mental load of planning.
* **Action:** Inputs the query, reviews AI logic, and provides the "Permission Gate" to commit.

### **The Mission Commander (AI)**
* **Context:** Objective, analytical, and data-driven (powered by the Antigravity engine).
* **Goal:** To provide a non-emotional "Go/No-Go" verdict and a tactical breakdown.
* **Action:** Evaluates Priority/Effort, justifies the decision, and drafts sub-tasks.

---

## 3. Core Feature Flow

### **Phase 1: The Briefing (Bias-Free Analysis)**
* **Input:** The Explorer types a "Should I?" question (e.g., "Should I build a mobile app version of this?").
* **The Engine:** Using the Antigravity framework, the AI evaluates the task.
* **Output:**
    * **Verdict:** Do it / Delegate / Drop / Delay.
    * **The "Why":** Two sentences of strictly objective logic.
    * **The Meme:** A contextual meme to add personality (e.g., "Success Kid" for a smart "Do it" or "This is Fine" for a risky one).

### **Phase 2: The Permission Gate (Task Breakdown)**
* **Strategic Preview:** Before the task hits the board, the AI displays a **3-5 step tactical roadmap**.
* **The Permission Lever:** A button labeled **"Initiate Launch / Start the Trail"**.
* **Gate Logic:** No tasks are created automatically. The user must review the "How" and give explicit permission to commit resources.

### **Phase 3: The Field Map (Kanban Board)**
Visualizes the journey across scout-themed columns:
1. **The Trailhead (To-Do):** AI-generated sub-tasks waiting for action.
2. **On the Hike (Doing):** Tasks being actively worked on.
3. **The Summit (Done):** Completed missions that have been conquered.

### **Phase 4: Fueling & Merit Badges (Gamification)**
* **Mechanic:** A 25-minute "Fuel Burn" (Pomodoro) timer.
* **The Scout Sash:** A UI section showing earned badges.
* **Badge Logic:** * *The Firestarter:* For completing the first 25m session.
    * *The Navigator:* For moving 5 tasks to "The Summit."
    * *The Deadweight Dropper:* For choosing to "Drop" a low-priority distraction based on AI advice.

---

## 4. Technical Stack
* **Framework:** **Antigravity** (Internal logic for state, task injection, and weightless UI).
* **Intelligence:** Anthropic Claude (Haiku) for ultra-fast reasoning and task generation.
* **Frontend:** React + Tailwind CSS (Single-file preferred for speed).
* **Persistence:** LocalStorage (to keep your Scout Sash and Field Map saved locally).

---

## 5. Success Metrics
1. **Time to Action:** Less than 10 seconds from "Input" to "Task Creation."
2. **Mental Relief:** User feels a reduction in "Decision Gravity" after the AI briefing.
3. **Completion Rate:** High conversion of "Trailhead" tasks to "The Summit."
