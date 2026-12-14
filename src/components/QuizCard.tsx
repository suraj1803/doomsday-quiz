import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { QuizQuestion } from '../types/quiz';

interface QuizCardProps {
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  selectedIndex: number | null;
  onSelectOption: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

const DIFFICULTY_LABEL: Record<QuizQuestion['difficulty'], string> = {
  recruit: 'Clearance Level 01 • Recruit',
  avenger: 'Clearance Level 02 • Avenger',
  sorcerer: 'Clearance Level 03 • Sorcerer Supreme',
};

const OPTION_KEYS = ['1', '2', '3', '4'];

export function QuizCard({
  question,
  questionIndex,
  totalQuestions,
  selectedIndex,
  onSelectOption,
  onPrev,
  onNext,
}: QuizCardProps) {
  const hasSelection = selectedIndex !== null;
  const isLastQuestion = questionIndex + 1 === totalQuestions;
  const progressPct = Math.round(
    ((questionIndex + (hasSelection ? 1 : 0)) / totalQuestions) * 100,
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const keyNum = Number(event.key);
      if (keyNum >= 1 && keyNum <= 4) {
        event.preventDefault();
        onSelectOption(keyNum - 1);
      } else if (event.key === 'Enter' && hasSelection) {
        event.preventDefault();
        onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasSelection, onSelectOption, onNext]);

  const paddedNum = String(questionIndex + 1).padStart(2, '0');
  const paddedTotal = String(totalQuestions).padStart(2, '0');

  return (
    <div className="quiz-stage" aria-live="polite">
      <div className="quiz-hud-bar">
        <div className="quiz-hud-top">
          <div className="quiz-counter">
            INCURSION {paddedNum} / {paddedTotal}
          </div>
          <div className="quiz-hud-right">
            <span className="category-tag">{question.category}</span>
          </div>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <section className="doom-card quiz-wrapper">
        <span className="question-difficulty">{DIFFICULTY_LABEL[question.difficulty]}</span>
        <h2 className="question-prompt">{question.prompt}</h2>

        <div className="options-list" role="radiogroup" aria-label="Answer choices">
          {question.options.map((option, idx) => {
            const isSelected = idx === selectedIndex;

            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`option-btn ${isSelected ? 'option-btn--selected' : ''}`}
                onClick={() => onSelectOption(idx)}
              >
                <span className="option-key">{OPTION_KEYS[idx]}</span>
                <span className="option-text">{option}</span>
                {isSelected && <Check size={19} color="#34d399" />}
              </button>
            );
          })}
        </div>

        <div className="quiz-nav-row">
          {questionIndex > 0 ? (
            <button type="button" className="btn-secondary" onClick={onPrev}>
              <ArrowLeft size={16} />
              Back
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            className="btn-primary quiz-next-btn"
            disabled={!hasSelection}
            onClick={onNext}
          >
            {isLastQuestion ? 'Submit & Reveal Verdict' : 'Next Question'}
            <ArrowRight size={17} />
          </button>
        </div>

        <div className="keyboard-hint">
          {hasSelection
            ? 'Press Enter to lock in • Or pick another option before Doom notices'
            : 'No Googling. Doctor Doom is watching. (Keys 1–4 supported)'}
        </div>
      </section>
    </div>
  );
}
