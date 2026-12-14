export type QuizCategory =
  | 'Endgame & Legacy'
  | 'Loki & Multiverse'
  | 'Incursions'
  | 'New Teams'
  | 'X-Men & Doom';

export type QuestionDifficulty = 'recruit' | 'avenger' | 'sorcerer';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: QuestionDifficulty;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  recommendedWatch: string;
}

export interface AnswerRecord {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface ReadinessRank {
  id: string;
  title: string;
  minPercentage: number;
  verdict: string;
  doomQuote: string;
  accentColor: string;
}

export interface CategoryBreakdown {
  category: QuizCategory;
  correct: number;
  total: number;
  percentage: number;
}

export interface WatchRecommendation {
  title: string;
  missedCount: number;
}

export interface MissedQuestionBrief {
  question: QuizQuestion;
  selectedOption: string;
  correctOption: string;
}

export interface FriendChallenge {
  challengerName: string;
  score: number;
  total: number;
}

export interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  bestStreak: number;
  rank: ReadinessRank;
  categories: CategoryBreakdown[];
  watchlist: WatchRecommendation[];
  missedBriefs: MissedQuestionBrief[];
  pattern: boolean[];
}
