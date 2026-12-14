import { useMemo, useState } from 'react';
import {
  QUESTIONS_PER_RUN,
  QUIZ_QUESTIONS,
  pickBalancedQuestions,
} from './data/questions';
import type { AnswerRecord, QuizQuestion } from './types/quiz';
import { calculateQuizResult, parseChallengeParams } from './utils/scoring';
import { RiftBackground } from './components/RiftBackground';
import { LandingScreen } from './components/LandingScreen';
import { QuizCard } from './components/QuizCard';
import { ResultsScreen } from './components/ResultsScreen';

type AppPhase = 'landing' | 'quiz' | 'results';

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('landing');
  const [playerName, setPlayerName] = useState('');
  const [challenge] = useState(() =>
    typeof window !== 'undefined'
      ? parseChallengeParams(window.location.search)
      : null,
  );
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>(() =>
    pickBalancedQuestions(QUIZ_QUESTIONS),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(number | null)[]>(() =>
    Array(QUESTIONS_PER_RUN).fill(null),
  );

  const activeQuestion = sessionQuestions[currentIndex];
  const currentSelection = selectedAnswers[currentIndex] ?? null;

  const quizResult = useMemo(() => {
    if (phase !== 'results') return null;
    const records: AnswerRecord[] = sessionQuestions.map((q, idx) => {
      const selectedIndex = selectedAnswers[idx] ?? -1;
      return {
        questionId: q.id,
        selectedIndex,
        isCorrect: selectedIndex === q.correctIndex,
      };
    });
    return calculateQuizResult(sessionQuestions, records);
  }, [phase, sessionQuestions, selectedAnswers]);

  const handleStart = () => {
    const freshSet = pickBalancedQuestions(QUIZ_QUESTIONS);
    setSessionQuestions(freshSet);
    setSelectedAnswers(Array(freshSet.length).fill(null));
    setCurrentIndex(0);
    setPhase('quiz');
  };

  const handleSelectOption = (optionIndex: number) => {
    setSelectedAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIndex;
      return next;
    });
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentSelection === null) return;
    if (currentIndex + 1 >= sessionQuestions.length) {
      setPhase('results');
      return;
    }
    setCurrentIndex((prev) => prev + 1);
  };

  return (
    <>
      <RiftBackground mode={phase} />
      <main className="app-shell">
        <header className="top-protocol-bar">
          <span className="protocol-dot">Latverian Multiverse Protocol</span>
          <span>Dec 2026 // Spoiler-Free Check</span>
        </header>

        <div
          className={`app-container ${phase === 'quiz' ? 'app-container--narrow' : ''}`}
        >
          {phase === 'landing' && (
            <LandingScreen
              questionCount={QUESTIONS_PER_RUN}
              totalVaultCount={QUIZ_QUESTIONS.length}
              playerName={playerName}
              challenge={challenge}
              onPlayerNameChange={setPlayerName}
              onStart={handleStart}
            />
          )}

          {phase === 'quiz' && activeQuestion && (
            <QuizCard
              question={activeQuestion}
              questionIndex={currentIndex}
              totalQuestions={sessionQuestions.length}
              selectedIndex={currentSelection}
              onSelectOption={handleSelectOption}
              onPrev={handlePrev}
              onNext={handleNext}
            />
          )}

          {phase === 'results' && quizResult && (
            <ResultsScreen
              result={quizResult}
              playerName={playerName}
              challenge={challenge}
              onRestart={handleStart}
            />
          )}
        </div>

        <footer className="app-footer">
          <span>Avengers: Doomsday — Readiness Assessment</span>
          <span>
            {QUESTIONS_PER_RUN} Balanced Questions • {QUIZ_QUESTIONS.length}-Question Vault
          </span>
        </footer>
      </main>
    </>
  );
}
