import type { QuizCategory, QuizQuestion } from '../types/quiz';
import { ENDGAME_LEGACY_QUESTIONS } from './categories/endgameLegacy';
import { INCURSIONS_QUESTIONS } from './categories/incursions';
import { LOKI_MULTIVERSE_QUESTIONS } from './categories/lokiMultiverse';
import { NEW_TEAMS_QUESTIONS } from './categories/newTeams';
import { XMEN_DOOM_QUESTIONS } from './categories/xmenDoom';

export const QUIZ_CATEGORIES: QuizCategory[] = [
  'Endgame & Legacy',
  'Loki & Multiverse',
  'Incursions',
  'New Teams',
  'X-Men & Doom',
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  ...ENDGAME_LEGACY_QUESTIONS,
  ...LOKI_MULTIVERSE_QUESTIONS,
  ...INCURSIONS_QUESTIONS,
  ...NEW_TEAMS_QUESTIONS,
  ...XMEN_DOOM_QUESTIONS,
];

export const QUESTIONS_PER_CATEGORY = 3;
export const QUESTIONS_PER_RUN = QUIZ_CATEGORIES.length * QUESTIONS_PER_CATEGORY;

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestionOptions(question: QuizQuestion): QuizQuestion {
  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);

  return {
    ...question,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: newCorrectIndex,
  };
}

/**
 * Picks `perCategory` random questions from EACH of the 5 categories
 * (default: 3 x 5 = 15 total), shuffles their option order, and shuffles
 * the final 15-question sequence so every run is fresh and evenly balanced.
 */
export function pickBalancedQuestions(
  pool: readonly QuizQuestion[] = QUIZ_QUESTIONS,
  perCategory: number = QUESTIONS_PER_CATEGORY,
): QuizQuestion[] {
  const selected: QuizQuestion[] = [];

  for (const category of QUIZ_CATEGORIES) {
    const categoryPool = pool.filter((q) => q.category === category);
    const picked = shuffleArray(categoryPool)
      .slice(0, perCategory)
      .map(shuffleQuestionOptions);
    selected.push(...picked);
  }

  return shuffleArray(selected);
}
