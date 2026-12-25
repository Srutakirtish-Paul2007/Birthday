import { useMemo, useState } from "react";
import type { CakeConfig } from "../types/gift";

interface BirthdayCakeSectionProps {
  herName: string;
  cake: CakeConfig;
  onBlowSingleCandle: (x: number, y: number, remaining: number) => void;
  onAllCandlesBlown: () => void;
}

export function BirthdayCakeSection({
  herName,
  cake,
  onBlowSingleCandle,
  onAllCandlesBlown
}: BirthdayCakeSectionProps) {
  const count = Math.max(3, Math.min(7, cake.candleCount || 5));
  const [litCandles, setLitCandles] = useState<boolean[]>(() => Array(count).fill(true));
  const [wished, setWished] = useState(false);

  const remaining = useMemo(() => litCandles.filter(Boolean).length, [litCandles]);
  const allOut = remaining === 0;

  const handleToggleCandle = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (!litCandles[idx]) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + 10;

    const next = [...litCandles];
    next[idx] = false;
    const nextRemaining = next.filter(Boolean).length;
    setLitCandles(next);
    onBlowSingleCandle(cx, cy, nextRemaining);

    if (nextRemaining === 0 && !wished) {
      setWished(true);
      onAllCandlesBlown();
    }
  };

  const handleBlowAll = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (allOut) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onBlowSingleCandle(rect.left + rect.width / 2, rect.top, 0);
    setLitCandles(Array(count).fill(false));
    if (!wished) {
      setWished(true);
      onAllCandlesBlown();
    }
  };

  const handleRelight = () => {
    setLitCandles(Array(count).fill(true));
    setWished(false);
  };

  return (
    <section id="birthday-cake" className="reveal">
      <div className="section-head">
        <div className="section-eyebrow">{cake.eyebrow}</div>
        <h2 className="section-title">{cake.title}</h2>
        <div className="section-divider" />
      </div>

      <div className={`cake-ceremony-card ${allOut ? "wish-granted" : ""}`}>
        <p className="cake-subtitle">{cake.subtitle}</p>

        <div className="cake-stage">
          <div className="cake-ambient-glow" data-lit={remaining > 0} />

          {/* Interactive Candles Row */}
          <div className="candles-row" role="group" aria-label="Birthday candles">
            {litCandles.map((isLit, idx) => (
              <button
                key={idx}
                type="button"
                className={`candle-btn ${isLit ? "lit" : "blown"}`}
                onClick={(e) => handleToggleCandle(idx, e)}
                title={isLit ? "Tap to blow out candle" : "Candle blown out!"}
                aria-label={`Candle ${idx + 1} ${isLit ? "lit" : "blown out"}`}
              >
                <span className="candle-flame-wrap">
                  {isLit ? (
                    <span className="candle-flame">
                      <span className="candle-flame-core" />
                    </span>
                  ) : (
                    <span className="candle-smoke" />
                  )}
                </span>
                <span className="candle-wick" />
                <span className={`candle-stick stripe-${idx % 3}`} />
              </button>
            ))}
          </div>

          {/* Layered Celebration Cake */}
          <div className="cake-body" aria-hidden="true">
            <div className="cake-tier-top">
              <div className="cake-icing-drip">
                <span /><span /><span /><span /><span /><span />
              </div>
              <div className="cake-plate-tag">Happy Birthday {herName}</div>
            </div>
            <div className="cake-tier-bottom">
              <div className="cake-icing-drip lower">
                <span /><span /><span /><span /><span /><span /><span />
              </div>
              <div className="cake-pearls">
                <span /><span /><span /><span /><span /><span /><span /><span />
              </div>
            </div>
            <div className="cake-stand" />
          </div>
        </div>

        <div className="cake-status-line">
          {!allOut ? (
            <span>
              🕯️ {remaining} {remaining === 1 ? "candle" : "candles"} still glowing — tap any flame or blow them all out!
            </span>
          ) : (
            <span className="cake-wish-unlocked">✨ All candles blown out — Happy 28th December, {herName}!</span>
          )}
        </div>

        <div className="cake-actions">
          {!allOut ? (
            <button type="button" className="btn-primary" onClick={handleBlowAll}>
              🌬️ Blow All Candles &amp; Make a Wish
            </button>
          ) : (
            <button type="button" className="btn-secondary" onClick={handleRelight}>
              🕯️ Relight Candles
            </button>
          )}
        </div>

        {allOut && (
          <div className="cake-secret-reveal">
            <h3>{cake.wishSecretTitle}</h3>
            <p>{cake.wishSecretMessage}</p>
          </div>
        )}
      </div>
    </section>
  );
}
