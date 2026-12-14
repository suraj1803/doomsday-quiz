import type {
  AnswerRecord,
  CategoryBreakdown,
  FriendChallenge,
  MissedQuestionBrief,
  QuizCategory,
  QuizQuestion,
  QuizResult,
  ReadinessRank,
  WatchRecommendation,
} from '../types/quiz';

export const READINESS_RANKS: ReadinessRank[] = [
  {
    id: 'dooms-right-hand-menace',
    title: 'Doom’s Right-Hand Menace',
    minPercentage: 100,
    verdict:
      'Okay Kevin Feige, relax. You didn’t just pass—Doctor Doom just offered you free Wi-Fi and a corner office in Latveria.',
    doomQuote:
      '"100%? Suspiciously smart. Either you are a Sorcerer Supreme or you live on Marvel YouTube."',
    accentColor: '#fbbf24',
  },
  {
    id: 'certified-multiverse-nerd',
    title: 'Certified Multiverse Nerd',
    minPercentage: 72,
    verdict:
      '100% theater-ready! Your friends are definitely going to whisper "wait, who is that?" to you every 10 minutes during the movie.',
    doomQuote:
      '"Impressive. You actually paid attention to the post-credits scenes instead of sprinting to the parking lot."',
    accentColor: '#34d399',
  },
  {
    id: 'popcorn-avenger',
    title: 'Popcorn Avenger',
    minPercentage: 51,
    verdict:
      'You know enough to cheer at the big cameos, but one multiverse twist might short-circuit your brain. Knock out that watchlist below!',
    doomQuote:
      '"Not terrible… not Latveria material either. Watch two movies before opening night and we’ll talk."',
    accentColor: '#10b981',
  },
  {
    id: 'lost-in-the-multiverse',
    title: 'Lost in the Multiverse',
    minPercentage: 29,
    verdict:
      'Be honest—did you stop watching after Endgame? Catch up on the list below before your group chat disowns you on opening night.',
    doomQuote:
      '"You probably still think I’m Iron Man in a green hoodie. Study the watchlist immediately."',
    accentColor: '#f59e0b',
  },
  {
    id: 'pruned-by-tva',
    title: 'Pruned by the TVA (RIP)',
    minPercentage: 0,
    verdict:
      'Walking into Doomsday with pure vibes and zero lore. Honestly, respect the confidence—but maybe binge a few movies first.',
    doomQuote:
      '"Doom didn’t even bother fighting you. I just texted you a Wikipedia link and called it a day."',
    accentColor: '#fb7185',
  },
];

const CATEGORY_ORDER: QuizCategory[] = [
  'Endgame & Legacy',
  'Loki & Multiverse',
  'Incursions',
  'New Teams',
  'X-Men & Doom',
];

export function getRankForPercentage(percentage: number): ReadinessRank {
  for (const rank of READINESS_RANKS) {
    if (percentage >= rank.minPercentage) {
      return rank;
    }
  }
  return READINESS_RANKS[READINESS_RANKS.length - 1];
}

export function calculateQuizResult(
  questions: QuizQuestion[],
  answers: AnswerRecord[],
): QuizResult {
  const answerMap = new Map<string, AnswerRecord>();
  for (const ans of answers) {
    answerMap.set(ans.questionId, ans);
  }

  let score = 0;
  let currentStreak = 0;
  let bestStreak = 0;
  const pattern: boolean[] = [];

  const categoryTotals = new Map<QuizCategory, { correct: number; total: number }>();
  const watchMissedMap = new Map<string, number>();
  const missedBriefs: MissedQuestionBrief[] = [];

  for (const q of questions) {
    const rec = answerMap.get(q.id);
    const isCorrect = Boolean(rec?.isCorrect);

    pattern.push(isCorrect);

    const catStats = categoryTotals.get(q.category) ?? { correct: 0, total: 0 };
    catStats.total += 1;

    if (isCorrect) {
      score += 1;
      catStats.correct += 1;
      currentStreak += 1;
      if (currentStreak > bestStreak) {
        bestStreak = currentStreak;
      }
    } else {
      currentStreak = 0;
      watchMissedMap.set(
        q.recommendedWatch,
        (watchMissedMap.get(q.recommendedWatch) ?? 0) + 1,
      );
      const selectedIdx = rec?.selectedIndex ?? -1;
      missedBriefs.push({
        question: q,
        selectedOption: selectedIdx >= 0 ? q.options[selectedIdx] : 'No answer',
        correctOption: q.options[q.correctIndex],
      });
    }

    categoryTotals.set(q.category, catStats);
  }

  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const rank = getRankForPercentage(percentage);

  const categories: CategoryBreakdown[] = CATEGORY_ORDER.filter((cat) =>
    categoryTotals.has(cat),
  ).map((cat) => {
    const stats = categoryTotals.get(cat)!;
    return {
      category: cat,
      correct: stats.correct,
      total: stats.total,
      percentage: Math.round((stats.correct / stats.total) * 100),
    };
  });

  const watchlist: WatchRecommendation[] = Array.from(watchMissedMap.entries())
    .map(([title, missedCount]) => ({ title, missedCount }))
    .sort((a, b) => b.missedCount - a.missedCount || a.title.localeCompare(b.title));

  return {
    score,
    total,
    percentage,
    bestStreak,
    rank,
    categories,
    watchlist,
    missedBriefs,
    pattern,
  };
}

export function buildShareText(
  result: QuizResult,
  playerName?: string,
  shareUrl?: string,
): string {
  const cleanName = playerName?.trim();
  const rows: string[] = [];
  const rowSize = 5;
  for (let i = 0; i < result.pattern.length; i += rowSize) {
    rows.push(
      result.pattern
        .slice(i, i + rowSize)
        .map((ok) => (ok ? '🟩' : '🟥'))
        .join(''),
    );
  }

  const headline = cleanName
    ? `💚 *${cleanName}* is *${result.percentage}% READY* for *AVENGERS: DOOMSDAY*!`
    : `💚 I'm *${result.percentage}% READY* for *AVENGERS: DOOMSDAY*!`;

  const lines = [
    headline,
    `🏆 Rank: *${result.rank.title}*`,
    `🎯 Score: *${result.score}/${result.total}* | 🔥 Best Streak: *${result.bestStreak}*`,
    '',
    ...rows,
    '',
    `_${result.rank.doomQuote}_`,
    '',
    `Think you know the Multiverse better? Beat my score before Doomsday 👇`,
  ];

  if (shareUrl) {
    lines.push(shareUrl);
  }

  return lines.join('\n');
}

export function buildChallengeUrl(
  baseUrl: string,
  result: QuizResult,
  playerName?: string,
): string {
  try {
    const url = new URL(baseUrl);
    url.search = '';
    const cleanName = playerName?.trim().slice(0, 24);
    if (cleanName) {
      url.searchParams.set('from', cleanName);
    }
    url.searchParams.set('score', String(result.score));
    url.searchParams.set('total', String(result.total));
    return url.toString();
  } catch {
    return baseUrl;
  }
}

export function parseChallengeParams(search: string): FriendChallenge | null {
  const params = new URLSearchParams(search);
  const rawScore = params.get('score');
  if (rawScore === null) return null;

  const score = Number(rawScore);
  const total = Number(params.get('total') ?? 15);
  if (
    !Number.isInteger(score) ||
    !Number.isInteger(total) ||
    total <= 0 ||
    total > 50 ||
    score < 0 ||
    score > total
  ) {
    return null;
  }

  const rawFrom = params.get('from')?.trim().slice(0, 24);
  return {
    challengerName: rawFrom || 'Your friend',
    score,
    total,
  };
}

export function buildWhatsAppShareUrl(
  result: QuizResult,
  playerName?: string,
  shareUrl?: string,
): string {
  const text = buildShareText(result, playerName, shareUrl);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function downloadResultBadgePng(
  result: QuizResult,
  playerName?: string,
): void {
  const width = 1080;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cleanName = playerName?.trim();

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#040807');
  bgGrad.addColorStop(0.55, '#0b1813');
  bgGrad.addColorStop(1, '#040807');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle emerald rift radial glow
  const glow = ctx.createRadialGradient(width / 2, 175, 20, width / 2, 175, 470);
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
  glow.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Metallic border frame
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, width - 80, height - 80);

  // Eyebrow
  ctx.textAlign = 'center';
  ctx.fillStyle = '#34d399';
  ctx.font = '700 20px "Space Grotesk", sans-serif';
  const eyebrow = cleanName
    ? `AVENGERS: DOOMSDAY  •  DOOM’S VERDICT FOR ${cleanName.toUpperCase()}`
    : 'AVENGERS: DOOMSDAY  •  MULTIVERSE READINESS REPORT';
  ctx.fillText(eyebrow, width / 2, 102, width - 120);

  // Rank Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 50px "Cinzel", Georgia, serif';
  ctx.fillText(result.rank.title.toUpperCase(), width / 2, 188, width - 120);

  // Big Score
  ctx.fillStyle = result.rank.accentColor;
  ctx.font = '700 44px "Space Grotesk", sans-serif';
  ctx.fillText(
    `${result.percentage}% READY  (${result.score}/${result.total})`,
    width / 2,
    264,
  );

  // Answer grid blocks
  const blockSize = 34;
  const gap = 11;
  const totalRowWidth = result.pattern.length * blockSize + (result.pattern.length - 1) * gap;
  let startX = (width - totalRowWidth) / 2;
  const blockY = 315;

  result.pattern.forEach((ok) => {
    ctx.fillStyle = ok ? '#10b981' : '#f43f5e';
    ctx.fillRect(startX, blockY, blockSize, blockSize);
    ctx.strokeStyle = ok ? '#6ee7b7' : '#fda4af';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(startX, blockY, blockSize, blockSize);
    startX += blockSize + gap;
  });

  // Doom Quote
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'italic 22px "Inter", sans-serif';
  ctx.fillText(result.rank.doomQuote, width / 2, 434, width - 150);

  // Footer
  ctx.fillStyle = '#6c8077';
  ctx.font = '600 18px "Space Grotesk", sans-serif';
  ctx.fillText(
    `BEST STREAK: ${result.bestStreak}  •  CAN YOUR GROUP CHAT BEAT THIS?`,
    width / 2,
    552,
  );

  const link = document.createElement('a');
  link.download = `doomsday-readiness-${result.rank.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
