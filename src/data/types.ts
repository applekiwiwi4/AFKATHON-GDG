// 공용 계약 (docs/TEAM.md 그대로). 변경은 선택 필드 추가만 허용.

export type AppStatus = 'none' | 'interested' | 'planned' | 'applied' | 'excluded';

export interface Job {
  id: string;
  company: string;
  title: string;
  location?: string;
  employmentType?: string;
  experience?: string;
  /** 'YYYY-MM-DD', 못 찾으면 비움("확인 필요"로 표시) */
  deadline?: string;
  requiredSkills: string[];
  /** 선택: "Vue 또는 React"처럼 묶음 중 하나만 있으면 충족되는 필수 요건. 묶음 하나 = 필수 1건 */
  requiredAnyOf?: string[][];
  preferredSkills: string[];
  /** 공고 출처 */
  sourceUrl?: string;
  /** 원문 근거 문장 */
  evidence?: { field: 'required' | 'preferred' | 'deadline'; quote: string }[];
  rawText?: string;
  /** epoch ms */
  collectedAt: number;
  origin: 'sample' | 'agent' | 'paste';
}

export interface Profile {
  role: string;
  conditions: string;
  resumeText: string;
  skills: string[];
}

export interface Match {
  score: number;
  matchedRequired: string[];
  missingRequired: string[];
  matchedPreferred: string[];
  missingPreferred: string[];
}

export interface Plan {
  jobId: string;
  todos: { id: string; text: string; dueInDays?: number; done?: boolean }[];
  coverDraft: string;
  source: 'gemini' | 'rule';
}

export interface AgentStep {
  key: 'parse' | 'search' | 'dedupe' | 'extract' | 'match' | 'plan';
  label: string;
  status: 'pending' | 'running' | 'done' | 'failed';
  detail?: string;
}

export interface AgentRunResult {
  steps: AgentStep[];
  jobs: Job[];
  source: 'gemini' | 'sample';
}
