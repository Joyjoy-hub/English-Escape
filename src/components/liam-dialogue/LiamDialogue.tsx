import { useEffect, useRef, useState } from 'react';
import { dialogue } from './dialogueData';
import background from './assets/airport-background.png';
import liam from './assets/liam-character.png';
import './LiamDialogue.css';

type Props = { onContinue?: () => void; onSettings?: () => void; onHint?: () => void };

export default function LiamDialogue({ onContinue, onSettings, onHint }: Props) {
  const [phase, setPhase] = useState<'intro' | 'retry' | 'correct'>('intro');
  const [hint, setHint] = useState(false);
  const solved = phase === 'correct';
  const continueScheduled = useRef(false);

  function choose(index: number) {
    setPhase(index === dialogue.correctIndex ? 'correct' : 'retry');
    setHint(false);
  }

  useEffect(() => {
    if (phase !== 'correct' || !onContinue || continueScheduled.current) return;
    continueScheduled.current = true;
    const timer = window.setTimeout(onContinue, 1400);
    return () => window.clearTimeout(timer);
  }, [phase, onContinue]);

  return (
    <section className="ld-scene">
      <img className="ld-background" src={background} alt="" />
      <img className="ld-character" src={liam} alt="Airport Officer Liam" />

      {/* 공통 상단 UI (로비 화면과 같은 모양) */}
      <div className="lobby-badge">ENGLISH ESCAPE</div>
      <div className="lobby-hud">
        <button
          type="button"
          className="lobby-chip"
          onClick={() => {
            onHint?.();
            setHint((value) => !value);
          }}
        >
          Hint
        </button>
        <button type="button" className="lobby-chip" disabled={!onSettings} onClick={onSettings}>
          Settings
        </button>
      </div>

      <div className="ld-bubble" aria-live="polite">
        <strong className="ld-name">{dialogue.name}</strong>
        {dialogue[solved ? 'directions' : phase]}
      </div>

      <div className="ld-choices">
        {hint && !solved && <p className="ld-hint">You need to leave the airport.</p>}
        {dialogue.choices.map((choice, i) => (
          <button
            key={choice}
            type="button"
            className={solved ? (i === dialogue.correctIndex ? 'is-correct' : 'is-other') : ''}
            disabled={solved}
            onClick={() => choose(i)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4c5 0 9 3 9 7s-4 7-9 7c-1 0-2-.1-2.900-.4L4 20l1.4-3.700C3.900 15 3 13.100 3 11c0-4 4-7 9-7Z" />
              <path className="ld-dots" d="M8 11h.01M12 11h.01M16 11h.01" />
            </svg>
            {choice}
          </button>
        ))}
      </div>

    </section>
  );
}
