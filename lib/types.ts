export type SessionPhase =
  | "draft"
  | "ready"
  | "question"
  | "answering"
  | "grading"
  | "reward"
  | "paused"
  | "finished";

export type QuestionType = "single" | "multiple" | "judge" | "fill" | "word";

export type GradeResult = "correct" | "wrong" | "partial" | "timeout";

export type RewardKind = "xp" | "coins" | "badge" | "item";

export interface Student {
  id: string;
  name: string;
  classId: string;
  teamId: string;
  avatarCode: string;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  mascot: string;
  level: number;
  xp: number;
  coins: number;
  energy: number;
  badges: string[];
  streak: number;
}

export interface KnowledgePoint {
  id: string;
  name: string;
  unit: string;
  grade: string;
}

export interface QuestionOption {
  id: string;
  label: string;
  text: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  title: string;
  body: string;
  options: QuestionOption[];
  answer: string[];
  explanation: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedSeconds: number;
  knowledgePointIds: string[];
}

export interface Lesson {
  id: string;
  title: string;
  chapter: string;
  questionIds: string[];
}

export interface ClassroomSession {
  id: string;
  lessonId: string;
  classId: string;
  code: string;
  phase: SessionPhase;
  currentQuestionIndex: number;
  startedAt?: string;
  countdownEndsAt?: string;
  showExplanation: boolean;
  lastRewardMessage?: string;
}

export interface AnswerSubmission {
  id: string;
  sessionId: string;
  questionId: string;
  studentId?: string;
  teamId: string;
  answer: string[];
  submittedAt: string;
  secondsUsed: number;
  result?: GradeResult;
}

export interface RewardTransaction {
  id: string;
  sessionId: string;
  questionId?: string;
  teamId?: string;
  studentId?: string;
  kind: RewardKind;
  amount: number;
  label: string;
  reason: string;
  createdAt: string;
}

export interface ShopItem {
  id: string;
  name: string;
  type: "virtual" | "real";
  cost: number;
  stock: number;
  description: string;
}

export interface RedemptionOrder {
  id: string;
  itemId: string;
  studentId?: string;
  teamId?: string;
  status: "pending" | "fulfilled" | "cancelled";
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
}

export interface ClassroomState {
  className: string;
  teacherName: string;
  students: Student[];
  teams: Team[];
  knowledgePoints: KnowledgePoint[];
  questions: Question[];
  lesson: Lesson;
  session: ClassroomSession;
  submissions: AnswerSubmission[];
  rewards: RewardTransaction[];
  shopItems: ShopItem[];
  orders: RedemptionOrder[];
  auditLogs: AuditLog[];
}

export interface ReportSummary {
  totalQuestions: number;
  totalSubmissions: number;
  accuracy: number;
  averageSeconds: number;
  strongestKnowledgePoint: string;
  weakestKnowledgePoint: string;
}
