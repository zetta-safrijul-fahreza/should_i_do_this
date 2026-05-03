export type Verdict = 'Do it' | 'Delegate' | 'Drop' | 'Delay';

export interface MemeData {
  template: string;
  top: string;
  bottom: string;
}

export interface DecisionResult {
  verdict: Verdict;
  reasoning: string;
  meme: MemeData;
  roadmap: string[];
}

export type ColumnId = 'trailhead' | 'hike' | 'summit';

export interface Task {
  id: string;
  title: string;
  column: ColumnId;
  createdAt: number;
  sourceQuery?: string;
}

export type BadgeId = 'firestarter' | 'navigator' | 'deadweight-dropper';

export interface Badge {
  id: BadgeId;
  name: string;
  description: string;
  earnedAt: number;
}

export type AiProvider = 'google-ai-studio' | 'vertex-ai' | 'mock';

export interface AiConfig {
  provider: AiProvider;
  apiKey?: string;
  project?: string;
  location?: string;
  accessToken?: string;
}
