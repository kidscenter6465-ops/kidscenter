export type UserRole = 'teacher' | 'student' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export type FormulaType = 'simple' | 'friend5' | 'friend10' | 'normal';

export interface AdditionGroup {
  id: string;
  numQuestions: number;
  digits: number;
  termsCount: number;
  formulaType: FormulaType;
}

export interface AdditionConfig {
  enabled: boolean;
  numQuestions: number;
  groups?: AdditionGroup[];
  // Legacy properties for backward compatibility
  digits?: number;
  termsCount?: number;
  carryEnabled?: boolean;
  minVal?: number;
  maxVal?: number;
}

export interface SubtractionConfig {
  enabled: boolean;
  numQuestions: number;
  digits: number;
  horizontal: boolean;
  borrowEnabled: boolean;
  alwaysPositive: boolean;
}

export interface MultiplicationGroup {
  id: string;
  numQuestions: number;
  digits1: number;
  digits2: number;
}

export interface MultiplicationConfig {
  enabled: boolean;
  numQuestions: number;
  groups?: MultiplicationGroup[];
  // Legacy properties for backward compatibility
  digits1?: number;
  digits2?: number;
}

export interface DivisionGroup {
  id: string;
  numQuestions: number;
  dividendDigits: number;
  divisorDigits: number;
  exactOnly: boolean;
  allowRemainder: boolean;
}

export interface DivisionConfig {
  enabled: boolean;
  numQuestions: number;
  groups?: DivisionGroup[];
  // Legacy properties for backward compatibility
  dividendDigits?: number;
  divisorDigits?: number;
  exactOnly?: boolean;
  allowRemainder?: boolean;
}

export interface GeneralExamConfig {
  totalQuestions: number;
  randomOrder: boolean;
  durationSeconds: number; // total exam duration or per-question duration (let's do total)
  pointsPerQuestion: number;
  autoSubmit: boolean;
  showAnswersAfter: boolean;
  showScoreImmediately: boolean; // immediately or after everyone finishes
}

export interface ExamConfig {
  addition: AdditionConfig;
  subtraction: SubtractionConfig;
  multiplication: MultiplicationConfig;
  division: DivisionConfig;
  general: GeneralExamConfig;
}

export interface MathQuestion {
  id: string;
  expression: string; // e.g. "22 + 11 - 10 + 44 + 55" (displayed appropriately)
  displayExpression: string; // formatting of expression based on specific rules (e.g. spaces, missing signs)
  answer: number;
  remainder?: number;
  points: number;
  category: 'addition' | 'subtraction' | 'multiplication' | 'division';
}

export type RoomStatus = 'lobby' | 'countdown' | 'active' | 'ended';

export interface ExamRoom {
  id: string;
  code: string;
  password?: string;
  maxStudents: number;
  lateJoinEnabled: boolean;
  isLocked: boolean;
  status: RoomStatus;
  teacherId: string;
  teacherName: string;
  createdAt: string;
  config: ExamConfig;
  questions: MathQuestion[];
}

export interface Participant {
  id: string;
  roomId: string;
  userId: string;
  name: string;
  isReady: boolean;
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  progress: number; // percentage (0 to 100)
  currentQuestionIndex: number;
  answers: Record<string, string>; // questionId -> submittedAnswer
  timeSpent: number; // seconds
  disconnected: boolean;
  lastActive: string;
}

export interface AppStatistics {
  totalRooms: number;
  totalTeachers: number;
  totalStudents: number;
  totalExamsCompleted: number;
}
