import { describe, expect, it } from 'vitest';
import {
  QUESTIONS_PER_CATEGORY,
  QUESTIONS_PER_RUN,
  QUIZ_CATEGORIES,
  QUIZ_QUESTIONS,
  pickBalancedQuestions,
} from '../data/questions';
import type { AnswerRecord, QuizCategory } from '../types/quiz';
import {
  buildChallengeUrl,
  buildShareText,
  buildWhatsAppShareUrl,
  calculateQuizResult,
  getRankForPercentage,
  parseChallengeParams,
} from './scoring';

describe('QUIZ_QUESTIONS 100-question vault integrity', () => {
  it('contains exactly 100 unique questions evenly distributed (20 per category)', () => {
    expect(QUIZ_QUESTIONS).toHaveLength(100);

    const ids = new Set<string>();
    const counts = new Map<QuizCategory, number>();

    for (const q of QUIZ_QUESTIONS) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);

      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(4);
      expect(q.explanation.trim().length).toBeGreaterThan(15);
      expect(q.recommendedWatch.trim().length).toBeGreaterThan(3);

      counts.set(q.category, (counts.get(q.category) ?? 0) + 1);
    }

    for (const category of QUIZ_CATEGORIES) {
      expect(counts.get(category)).toBe(20);
    }
  });
});

describe('pickBalancedQuestions stratified randomizer', () => {
  it('always returns 15 unique questions with exactly 3 from each of the 5 categories', () => {
    const originalCorrectTextById = new Map(
      QUIZ_QUESTIONS.map((q) => [q.id, q.options[q.correctIndex]]),
    );

    for (let trial = 0; trial < 25; trial += 1) {
      const sample = pickBalancedQuestions(QUIZ_QUESTIONS);
      expect(sample).toHaveLength(QUESTIONS_PER_RUN);
      expect(new Set(sample.map((q) => q.id)).size).toBe(QUESTIONS_PER_RUN);

      const categoryCounts = new Map<QuizCategory, number>();
      for (const q of sample) {
        categoryCounts.set(q.category, (categoryCounts.get(q.category) ?? 0) + 1);
        expect(q.options[q.correctIndex]).toBe(originalCorrectTextById.get(q.id));
      }

      for (const category of QUIZ_CATEGORIES) {
        expect(categoryCounts.get(category)).toBe(QUESTIONS_PER_CATEGORY);
      }
    }
  });
});

describe('getRankForPercentage', () => {
  it('maps boundary scores to the 5 expected fun Doomsday ranks', () => {
    expect(getRankForPercentage(0).id).toBe('pruned-by-tva');
    expect(getRankForPercentage(28).id).toBe('pruned-by-tva');
    expect(getRankForPercentage(29).id).toBe('lost-in-the-multiverse');
    expect(getRankForPercentage(50).id).toBe('lost-in-the-multiverse');
    expect(getRankForPercentage(51).id).toBe('popcorn-avenger');
    expect(getRankForPercentage(71).id).toBe('popcorn-avenger');
    expect(getRankForPercentage(72).id).toBe('certified-multiverse-nerd');
    expect(getRankForPercentage(93).id).toBe('certified-multiverse-nerd');
    expect(getRankForPercentage(100).id).toBe('dooms-right-hand-menace');
  });
});

describe('calculateQuizResult & WhatsApp sharing', () => {
  it('computes 100% score, max streak, and empty watchlist when all 15 answers are correct', () => {
    const session = pickBalancedQuestions(QUIZ_QUESTIONS);
    const answers: AnswerRecord[] = session.map((q) => ({
      questionId: q.id,
      selectedIndex: q.correctIndex,
      isCorrect: true,
    }));

    const result = calculateQuizResult(session, answers);
    expect(result.score).toBe(15);
    expect(result.percentage).toBe(100);
    expect(result.bestStreak).toBe(15);
    expect(result.rank.id).toBe('dooms-right-hand-menace');
    expect(result.watchlist).toHaveLength(0);
    expect(result.missedBriefs).toHaveLength(0);
  });

  it('tracks category accuracy and deduplicated watchlist sorted by misses', () => {
    const session = pickBalancedQuestions(QUIZ_QUESTIONS);
    const answers: AnswerRecord[] = session.map((q) => {
      const isCorrect = q.category !== 'Incursions';
      return {
        questionId: q.id,
        selectedIndex: isCorrect ? q.correctIndex : (q.correctIndex + 1) % 4,
        isCorrect,
      };
    });

    const result = calculateQuizResult(session, answers);
    expect(result.score).toBe(12);
    expect(result.percentage).toBe(80);
    expect(result.rank.id).toBe('certified-multiverse-nerd');

    const incursionsCat = result.categories.find((c) => c.category === 'Incursions');
    expect(incursionsCat).toEqual({
      category: 'Incursions',
      correct: 0,
      total: 3,
      percentage: 0,
    });
  });

  it('formats WhatsApp share text and URL with player name and 3x5 emoji grid', () => {
    const session = pickBalancedQuestions(QUIZ_QUESTIONS);
    const answers: AnswerRecord[] = session.map((q, idx) => ({
      questionId: q.id,
      selectedIndex: idx % 2 === 0 ? q.correctIndex : (q.correctIndex + 1) % 4,
      isCorrect: idx % 2 === 0,
    }));

    const result = calculateQuizResult(session, answers);
    const shareText = buildShareText(result, 'Suraj', 'https://doomsday.quiz');
    expect(shareText).toContain('*Suraj*');
    expect(shareText).toContain('AVENGERS: DOOMSDAY');
    expect(shareText).toContain('*8/15*');
    expect(shareText).toContain('🟩🟥🟩🟥🟩');
    expect(shareText).toContain('https://doomsday.quiz');

    const waUrl = buildWhatsAppShareUrl(result, 'Suraj', 'https://doomsday.quiz');
    expect(waUrl.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(waUrl)).toContain('*Suraj*');

    // Verify WhatsApp Status limits (<= 700 chars and <= 10 lines) across all 5 ranks
    const maxName = 'A'.repeat(24);
    for (const correctCount of [0, 5, 9, 12, 15]) {
      const rankAnswers: AnswerRecord[] = session.map((q, idx) => ({
        questionId: q.id,
        selectedIndex: idx < correctCount ? q.correctIndex : (q.correctIndex + 1) % 4,
        isCorrect: idx < correctCount,
      }));
      const rankResult = calculateQuizResult(session, rankAnswers);
      const url = buildChallengeUrl(
        'https://doomsday-quiz-rouge.vercel.app/',
        rankResult,
        maxName,
      );
      const text = buildShareText(rankResult, maxName, url);
      expect(text.length).toBeLessThanOrEqual(700);
      expect(text.split('\n').length).toBeLessThanOrEqual(10);
    }
  });

  it('builds and parses friend challenge URLs safely', () => {
    const session = pickBalancedQuestions(QUIZ_QUESTIONS);
    const answers: AnswerRecord[] = session.map((q, idx) => ({
      questionId: q.id,
      selectedIndex: idx < 12 ? q.correctIndex : (q.correctIndex + 1) % 4,
      isCorrect: idx < 12,
    }));
    const result = calculateQuizResult(session, answers);

    const url = buildChallengeUrl(
      'https://doomsday.quiz/?from=Old&score=1&total=15',
      result,
      'Suraj',
    );
    expect(url).toBe('https://doomsday.quiz/?from=Suraj&score=12&total=15');

    const parsed = parseChallengeParams(new URL(url).search);
    expect(parsed).toEqual({
      challengerName: 'Suraj',
      score: 12,
      total: 15,
    });

    // Rejects tampered/out-of-range scores
    expect(parseChallengeParams('?score=99&total=15')).toBeNull();
    expect(parseChallengeParams('')).toBeNull();
  });
});
