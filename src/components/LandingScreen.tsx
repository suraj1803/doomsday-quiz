import { ArrowRight, Clock, Flame, ShieldCheck, Sparkles, User } from 'lucide-react';
import type { FriendChallenge } from '../types/quiz';

interface LandingScreenProps {
  questionCount: number;
  totalVaultCount: number;
  playerName: string;
  challenge: FriendChallenge | null;
  onPlayerNameChange: (name: string) => void;
  onStart: () => void;
}

const PILLARS = [
  { code: '01', name: 'Endgame & Legacy', desc: 'Steve, Sam & the altered timeline' },
  { code: '02', name: 'Loki & Multiverse', desc: 'The TVA & Throne at the End of Time' },
  { code: '03', name: 'Incursions', desc: 'Rules of colliding realities' },
  { code: '04', name: 'New Teams', desc: 'Fantastic Four & the New Avengers' },
  { code: '05', name: 'X-Men & Doom', desc: 'Legacy mutants & Latveria’s ruler' },
];

export function LandingScreen({
  questionCount,
  totalVaultCount,
  playerName,
  challenge,
  onPlayerNameChange,
  onStart,
}: LandingScreenProps) {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onStart();
  };

  return (
    <section className="landing-hero" aria-label="Avengers: Doomsday Readiness Quiz Introduction">
      {challenge && (
        <div className="challenge-banner" role="status">
          <Flame size={16} />
          <span>
            <strong>{challenge.challengerName}</strong> scored{' '}
            <strong>
              {challenge.score}/{challenge.total}
            </strong>{' '}
            — think you can beat them?
          </span>
        </div>
      )}

      <div className="title-lockup">
        <h1 className="hero-headline">
          Are You Actually Ready <span>For</span>
        </h1>
        <div className="logo-stage">
          <img
            src="/assets/doomsday-logo.png"
            alt="Marvel Studios Avengers: Doomsday"
            className="logo-masked"
          />
        </div>
      </div>

      <p className="hero-lead">
        {questionCount} balanced MCU &amp; Multiverse questions pulled fresh from a{' '}
        {totalVaultCount}-question vault. Find out if you’re actually ready for opening night—then
        drop your verdict in the WhatsApp group chat.
      </p>

      <form className="hero-cta-row" onSubmit={handleSubmit}>
        <div className="name-input-wrap">
          <User size={16} className="name-input-icon" />
          <input
            type="text"
            className="name-input"
            value={playerName}
            maxLength={24}
            onChange={(e) => onPlayerNameChange(e.target.value)}
            placeholder="Your name for Doom’s verdict (optional)"
            aria-label="Your name (optional)"
          />
        </div>

        <button type="submit" className="btn-primary">
          Enter the Incursion
          <ArrowRight size={18} />
        </button>

        <div className="meta-strip">
          <span className="meta-pill">
            <Sparkles size={13} />
            {questionCount} Questions
          </span>
          <span className="meta-pill">
            <Clock size={13} />
            ~2 Min
          </span>
          <span className="meta-pill">
            <ShieldCheck size={13} />
            Spoiler-Free
          </span>
        </div>
      </form>

      <div className="pillars-dock" aria-label="Topics covered">
        {PILLARS.map((pillar) => (
          <div key={pillar.code} className="pillar-card">
            <div className="pillar-index">{pillar.code}</div>
            <strong>{pillar.name}</strong>
            <span>{pillar.desc}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
