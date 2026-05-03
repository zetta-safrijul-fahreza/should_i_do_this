import { GoogleGenAI } from '@google/genai';
import type { AiConfig, AiProvider, DecisionResult, Verdict } from '../types';

const STORAGE_KEYS = {
  provider: 'sidt:ai-provider',
  apiKey: 'sidt:gemini-api-key',
  project: 'sidt:vertex-project',
  location: 'sidt:vertex-location',
  accessToken: 'sidt:vertex-access-token',
} as const;

const MEME_TEMPLATES = [
  'success',        // Success Kid
  'fine',           // This is Fine
  'drake',          // Drake Hotline Bling
  'philosoraptor',  // Philosoraptor
  'doge',           // Doge
  'buzz',           // Buzz Lightyear "Everywhere"
  'mordor',         // One Does Not Simply
  'kermit',         // Kermit Sipping Tea
  'changemymind',   // Change My Mind
  'gru',            // Gru's Plan
  'ds',             // Distracted Boyfriend
  'woman-cat',      // Woman Yelling at Cat
  'patrick',        // Patrick Star
  'spongebob',      // Mocking SpongeBob
  'jw',             // Jackie Chan WTF
  'yuno',           // Y U NO
  'll',             // Laughing Leo
  'aag',            // Ancient Aliens
  'ackbar',         // It's a Trap
];

const SYSTEM_PROMPT = `You are the Mission Commander — a cold, hard, bias-free decision analyst for an Explorer who is stuck in decision fog.

You will receive a "Should I...?" question. Return a JSON object with this exact shape:

{
  "verdict": "Do it" | "Delegate" | "Drop" | "Delay",
  "reasoning": "<two sentences of strictly objective logic — no warmth, no encouragement, no fluff>",
  "meme": {
    "template": "<one of: ${MEME_TEMPLATES.join(', ')}>",
    "top": "<short top-line text, ALL CAPS, max 5 words>",
    "bottom": "<short bottom-line text, ALL CAPS, max 5 words>"
  },
  "roadmap": ["<3 to 5 short, verb-led first actions>"]
}

Verdict heuristics:
- "Do it" = high impact, low-to-moderate effort, aligned with stated goals.
- "Delegate" = high impact but outside the Explorer's core skill or time budget.
- "Drop" = low impact, high distraction risk, sunk-cost trap.
- "Delay" = high impact but timing/dependencies are wrong right now.

Rules:
- Reasoning must be objective. No "you got this", no "exciting opportunity".
- Roadmap steps must be concrete and verb-led ("Draft a one-page spec", "Email Sarah for the dataset"). No vague items.
- For "Drop" verdict, roadmap must be an empty array [].
- Pick a meme template that ironically or aptly matches the verdict (e.g., "fine" for risky Do-it, "mordor" for Delay, "patrick" for Drop, "success" for confident Do-it).
- Output strict JSON only. No markdown, no commentary.`;

export const getAiConfig = (): AiConfig => {
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) || undefined;
  const provider = (localStorage.getItem(STORAGE_KEYS.provider) as AiProvider | null) || 'google-ai-studio';
  return {
    provider,
    apiKey: localStorage.getItem(STORAGE_KEYS.apiKey) || envKey,
    project: localStorage.getItem(STORAGE_KEYS.project) || undefined,
    location: localStorage.getItem(STORAGE_KEYS.location) || undefined,
    accessToken: localStorage.getItem(STORAGE_KEYS.accessToken) || undefined,
  };
};

export const setAiConfig = (cfg: AiConfig): void => {
  localStorage.setItem(STORAGE_KEYS.provider, cfg.provider);
  if (cfg.apiKey) localStorage.setItem(STORAGE_KEYS.apiKey, cfg.apiKey);
  else localStorage.removeItem(STORAGE_KEYS.apiKey);
  if (cfg.project) localStorage.setItem(STORAGE_KEYS.project, cfg.project);
  else localStorage.removeItem(STORAGE_KEYS.project);
  if (cfg.location) localStorage.setItem(STORAGE_KEYS.location, cfg.location);
  else localStorage.removeItem(STORAGE_KEYS.location);
  if (cfg.accessToken) localStorage.setItem(STORAGE_KEYS.accessToken, cfg.accessToken);
  else localStorage.removeItem(STORAGE_KEYS.accessToken);
};

export const isConfigured = (cfg: AiConfig = getAiConfig()): boolean => {
  if (cfg.provider === 'mock') return true;
  if (cfg.provider === 'google-ai-studio') return !!cfg.apiKey;
  if (cfg.provider === 'vertex-ai') return !!(cfg.project && cfg.location && cfg.accessToken);
  return false;
};

const buildClient = (cfg: AiConfig): GoogleGenAI => {
  if (cfg.provider === 'vertex-ai') {
    return new GoogleGenAI({
      vertexai: true,
      project: cfg.project!,
      location: cfg.location!,
      apiKey: cfg.accessToken!,
    });
  }
  return new GoogleGenAI({ apiKey: cfg.apiKey! });
};

const validateResult = (raw: unknown): DecisionResult => {
  const obj = raw as Partial<DecisionResult>;
  const validVerdicts: Verdict[] = ['Do it', 'Delegate', 'Drop', 'Delay'];
  if (!obj || typeof obj !== 'object') throw new Error('AI returned non-object');
  if (!validVerdicts.includes(obj.verdict as Verdict)) throw new Error(`Invalid verdict: ${obj.verdict}`);
  if (typeof obj.reasoning !== 'string') throw new Error('Missing reasoning');
  if (!obj.meme || typeof obj.meme.template !== 'string') throw new Error('Missing meme template');
  if (!Array.isArray(obj.roadmap)) throw new Error('Missing roadmap');
  return {
    verdict: obj.verdict as Verdict,
    reasoning: obj.reasoning,
    meme: {
      template: obj.meme.template,
      top: obj.meme.top || '',
      bottom: obj.meme.bottom || '',
    },
    roadmap: obj.roadmap.filter((s) => typeof s === 'string'),
  };
};

export const analyzeDecision = async (query: string): Promise<DecisionResult> => {
  const cfg = getAiConfig();
  if (!isConfigured(cfg) || cfg.provider === 'mock') {
    return mockDecision(query);
  }

  try {
    const ai = buildClient(cfg);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: `${SYSTEM_PROMPT}\n\nQuestion: ${query}` }],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) throw new Error('Empty response from Gemini');
    const parsed = JSON.parse(text);
    return validateResult(parsed);
  } catch (err) {
    console.error('[aiService] Gemini call failed, falling back to mock:', err);
    return mockDecision(query);
  }
};

const mockDecision = (query: string): Promise<DecisionResult> => {
  // *************** Pseudo-random verdict based on query so the demo feels alive
  const hash = Array.from(query).reduce((a, c) => a + c.charCodeAt(0), 0);
  const verdicts: Verdict[] = ['Do it', 'Delegate', 'Drop', 'Delay'];
  const verdict = verdicts[hash % verdicts.length];

  const memeMap: Record<Verdict, { template: string; top: string; bottom: string }> = {
    'Do it':    { template: 'success', top: 'STOPPED OVERTHINKING', bottom: 'JUST SHIPPED IT' },
    'Delegate': { template: 'drake', top: 'DOING IT ALL ALONE', bottom: 'HANDING IT OFF' },
    'Drop':     { template: 'patrick', top: 'IS THIS WORTH IT', bottom: 'NO IT IS NOT' },
    'Delay':    { template: 'mordor', top: 'ONE DOES NOT SIMPLY', bottom: 'SHIP THIS TODAY' },
  };

  const reasoningMap: Record<Verdict, string> = {
    'Do it':    'Impact-to-effort ratio is high and the path is unblocked. Begin execution before momentum decays.',
    'Delegate': 'Outcome is valuable but the work is outside your highest-leverage skill. Hand it to someone whose comparative advantage matches.',
    'Drop':     'Expected value is low and the opportunity cost is real. Reclaim the attention for higher-impact work.',
    'Delay':    'Direction is correct but timing or dependencies are not. Re-evaluate after the blocking conditions shift.',
  };

  const roadmapMap: Record<Verdict, string[]> = {
    'Do it':    ['Write a 5-line spec of the outcome', 'Block 25 minutes on the calendar today', 'Ship the smallest possible first version', 'Show it to one person for feedback'],
    'Delegate': ['Identify two candidates who could own this', 'Write a one-paragraph brief of the goal', 'Send the brief and a deadline today'],
    'Drop':     [],
    'Delay':    ['Write down the blocking condition explicitly', 'Set a calendar reminder to re-evaluate', 'Capture context in a note for future-you'],
  };

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        verdict,
        reasoning: reasoningMap[verdict],
        meme: memeMap[verdict],
        roadmap: roadmapMap[verdict],
      });
    }, 900);
  });
};
