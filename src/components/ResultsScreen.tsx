import { useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  Film,
  MessageCircle,
  RotateCcw,
  Swords,
} from 'lucide-react';
import type { FriendChallenge, QuizResult } from '../types/quiz';
import {
  buildChallengeUrl,
  buildShareText,
  buildWhatsAppShareUrl,
  downloadResultBadgePng,
} from '../utils/scoring';

interface ResultsScreenProps {
  result: QuizResult;
  playerName: string;
  challenge: FriendChallenge | null;
  onRestart: () => void;
}

export function ResultsScreen({
  result,
  playerName,
  challenge,
  onRestart,
}: ResultsScreenProps) {
  const [copied, setCopied] = useState(false);

  const cleanName = playerName.trim();
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (result.percentage / 100) * circumference;

  const shareUrl =
    typeof window !== 'undefined'
      ? buildChallengeUrl(window.location.href, result, cleanName)
      : undefined;

  const handleWhatsAppShare = () => {
    const waUrl = buildWhatsAppShareUrl(result, cleanName, shareUrl);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    const shareText = buildShareText(result, cleanName, shareUrl);
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <section className="doom-card" aria-label="Doomsday Readiness Results">
      <div className="results-hero">
        <div>
          <div className="rank-eyebrow">
            {cleanName
              ? `Doctor Doom’s Verdict for ${cleanName}`
              : 'Doctor Doom’s Official Verdict'}
          </div>
          <h2 className="rank-title" style={{ color: result.rank.accentColor }}>
            {result.rank.title}
          </h2>
          <p className="rank-quote">{result.rank.doomQuote}</p>
          <p className="rank-verdict-copy">{result.rank.verdict}</p>
          {challenge && (
            <div className="challenge-verdict-pill">
              <Swords size={15} />
              {result.score > challenge.score
                ? `You crushed ${challenge.challengerName}’s ${challenge.score}/${challenge.total}!`
                : result.score === challenge.score
                  ? `Dead heat! You tied ${challenge.challengerName} (${challenge.score}/${challenge.total}).`
                  : `${challenge.challengerName} still holds the crown (${challenge.score}/${challenge.total})!`}
            </div>
          )}
        </div>

        <div className="gauge-wrap">
          <div className="gauge-ring" aria-label={`${result.percentage}% readiness`}>
            <svg width="142" height="142" viewBox="0 0 142 142">
              <circle
                cx="71"
                cy="71"
                r={radius}
                fill="rgba(4, 8, 7, 0.55)"
                stroke="rgba(148, 163, 184, 0.22)"
                strokeWidth="9"
              />
              <circle
                cx="71"
                cy="71"
                r={radius}
                fill="none"
                stroke={result.rank.accentColor}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 0.8s ease' }}
              />
            </svg>
            <div className="gauge-center">
              <span className="gauge-pct">{result.percentage}%</span>
              <span className="gauge-sub">Ready</span>
            </div>
          </div>
          <div className="gauge-meta">
            <span>
              Score: <strong>{result.score}/{result.total}</strong>
            </span>
            <span>•</span>
            <span>
              Streak: <strong>{result.bestStreak}</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="results-body">
        <div className="results-grid-two">
          <div>
            <h3 className="section-heading">
              <Award size={17} />
              Multiverse Pillar Breakdown
            </h3>
            <div className="category-bars">
              {result.categories.map((cat) => {
                const fillVariant =
                  cat.percentage >= 75
                    ? 'bar-fill--high'
                    : cat.percentage >= 45
                      ? 'bar-fill--mid'
                      : 'bar-fill--low';

                return (
                  <div key={cat.category} className="category-bar-row">
                    <div className="category-bar-top">
                      <span className="category-bar-name">{cat.category}</span>
                      <span className="category-bar-score">
                        {cat.correct}/{cat.total} ({cat.percentage}%)
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${fillVariant}`}
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            {result.missedBriefs.length === 0 ? (
              <div className="perfect-banner">
                <h4>Certified Latverian VIP — 100%</h4>
                <p>
                  Zero homework needed. Drop this in the group chat immediately and flex on your
                  friends.
                </p>
              </div>
            ) : (
              <>
                <h3 className="section-heading">
                  <Film size={17} />
                  Your Homework Before Opening Night
                </h3>
                <div className="watchlist-chips">
                  {result.watchlist.map((item) => (
                    <div key={item.title} className="watchlist-chip">
                      {item.title}
                      <span>{item.missedCount} missed</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="share-cta-panel">
          <button
            type="button"
            className="btn-whatsapp"
            onClick={handleWhatsAppShare}
          >
            <MessageCircle size={19} />
            Share Result on WhatsApp
          </button>

          <div className="actions-row">
            <button type="button" className="btn-secondary" onClick={handleCopy}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied for Chat!' : 'Copy for Group Chat'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => downloadResultBadgePng(result, cleanName)}
            >
              <Download size={16} />
              Save PNG Badge
            </button>
            <button type="button" className="btn-primary" onClick={onRestart}>
              <RotateCcw size={16} />
              New 15 Questions
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
