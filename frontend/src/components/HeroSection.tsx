import { useEffect, useRef, useState } from "react";
import type { DotPalette, GiftConfig, PortraitMode } from "../types/gift";
import { compressImageFile } from "../utils/imageUtils";
import { DottedPortraitCanvas } from "./DottedPortraitCanvas";

interface HeroSectionProps {
  config: GiftConfig;
  gateOpened: boolean;
  photoCount: number;
  activePhotoIndex: number;
  hasCustomPortraitReset: boolean;
  testTargetMs: number | null;
  testNonce: number;
  onSetTestSeconds: (seconds: number) => void;
  onSetTestDateIso: (isoLocal: string) => void;
  onResetTestTime: () => void;
  onCelebrateFireworks: () => void;
  onPortraitModeChange: (mode: PortraitMode) => void;
  onPortraitPaletteChange: (palette: DotPalette) => void;
  onDotLevelChange: (nextLevel: number) => void;
  onNextPhoto: () => void;
  onAddAlternatePhotos: (dataUrls: string[]) => void;
  onHerPhotoReset: () => void;
  onMidnightReached: () => void;
}

function computeRemaining(targetIso: string, overrideMs: number | null = null) {
  const target =
    overrideMs !== null ? overrideMs : new Date(targetIso || "2026-12-28T00:00").getTime();
  const diff = target - Date.now();
  if (Number.isNaN(target) || diff <= 0) {
    return { done: true, days: 0, hours: 0, mins: 0, secs: 0 };
  }
  return {
    done: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    mins: Math.floor((diff / (1000 * 60)) % 60),
    secs: Math.floor((diff / 1000) % 60)
  };
}

function toLocalDateTimeInputValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function HeroSection({
  config,
  gateOpened,
  photoCount,
  activePhotoIndex,
  hasCustomPortraitReset,
  testTargetMs,
  testNonce,
  onSetTestSeconds,
  onSetTestDateIso,
  onResetTestTime,
  onCelebrateFireworks,
  onPortraitModeChange,
  onPortraitPaletteChange,
  onDotLevelChange,
  onNextPhoto,
  onAddAlternatePhotos,
  onHerPhotoReset,
  onMidnightReached
}: HeroSectionProps) {
  const [timeLeft, setTimeLeft] = useState(() => computeRemaining(config.targetDate, testTargetMs));
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const firedForKeyRef = useRef<string | null>(null);
  const [scatterNonce, setScatterNonce] = useState(0);
  const [customTimeInput, setCustomTimeInput] = useState(() =>
    toLocalDateTimeInputValue(Date.now() + 60_000)
  );

  const handleLocalFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/"));
    e.target.value = "";
    if (files.length === 0) return;
    const urls: string[] = [];
    for (const file of files.slice(0, 6)) {
      urls.push(await compressImageFile(file, 1100, 0.86));
    }
    if (urls.length > 0) {
      onAddAlternatePhotos(urls);
    }
  };

  const dotLevel = config.dotted.dotLevel ?? 5;
  const dotLabel =
    dotLevel === 5
      ? "Ultra"
      : dotLevel === 4
      ? "Crisp"
      : dotLevel === 3
      ? "Fine"
      : dotLevel === 2
      ? "Soft"
      : "Dreamy";

  useEffect(() => {
    const currentKey = `${config.targetDate}|${testTargetMs ?? "live"}|${testNonce}`;
    const tick = () => {
      const next = computeRemaining(config.targetDate, testTargetMs);
      setTimeLeft(next);
      if (next.done && gateOpened && firedForKeyRef.current !== currentKey) {
        firedForKeyRef.current = currentKey;
        onMidnightReached();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => clearInterval(id);
  }, [config.targetDate, testTargetMs, testNonce, gateOpened, onMidnightReached]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -y * 9, ry: x * 9 });
  };

  const her = config.herName.trim() || "Nidhu";

  return (
    <section className="hero reveal visible">
      <div className="hero-content">
        <div className="hero-eyebrow">{config.heroEyebrow}</div>
        <h1 className="hero-title">
          {config.heroTitlePrefix}
          <span className="her-name-highlight">{her}</span>
        </h1>
        <p className="hero-subtitle">{config.heroSubtitle}</p>

        {config.design.sections.countdown && (
          <div id="countdown-container">
            {!timeLeft.done ? (
              <div className="countdown-wrap">
                <div className="time-box">
                  <span className="time-val">{String(timeLeft.days).padStart(2, "0")}</span>
                  <span className="time-lbl">Days</span>
                </div>
                <div className="time-box">
                  <span className="time-val">{String(timeLeft.hours).padStart(2, "0")}</span>
                  <span className="time-lbl">Hours</span>
                </div>
                <div className="time-box">
                  <span className="time-val">{String(timeLeft.mins).padStart(2, "0")}</span>
                  <span className="time-lbl">Minutes</span>
                </div>
                <div className="time-box">
                  <span className="time-val">{String(timeLeft.secs).padStart(2, "0")}</span>
                  <span className="time-lbl">Seconds</span>
                </div>
              </div>
            ) : (
              <div className="celebrate-banner">
                🎂 Happy Birthday {her}! — {config.birthdayDateLabel} ✨
              </div>
            )}

            <div className="countdown-test-bar" aria-label="Countdown trial test controls">
              <button
                type="button"
                className="test-pill-btn"
                onClick={() => onSetTestSeconds(5)}
                title="Preview the birthday midnight celebration in 5 seconds"
              >
                ⏱️ Test 5s
              </button>
              <input
                type="datetime-local"
                className="test-datetime-input"
                value={customTimeInput}
                onChange={(e) => setCustomTimeInput(e.target.value)}
                aria-label="Test target date and time"
              />
              <button
                type="button"
                className="test-pill-btn"
                onClick={() => {
                  if (customTimeInput) onSetTestDateIso(customTimeInput);
                }}
                title="Apply custom test time"
              >
                Set Time
              </button>
              <button
                type="button"
                className={`test-pill-btn ${testTargetMs !== null ? "active" : ""}`}
                onClick={() => {
                  setCustomTimeInput(toLocalDateTimeInputValue(Date.now() + 60_000));
                  onResetTestTime();
                }}
                title="Reset back to real 28 Dec 2026 birthday countdown"
              >
                ↺ Reset
              </button>
            </div>
          </div>
        )}

        <div className="hero-cta-row">
          {config.design.sections.cake && (
            <a href="#birthday-cake" className="btn-primary">
              🕯️ Blow Birthday Candles
            </a>
          )}
          {config.design.sections.letter && (
            <a href="#love-letter" className="btn-secondary">
              💌 Read Birthday Note
            </a>
          )}
          <button type="button" className="btn-secondary" onClick={onCelebrateFireworks}>
            🎆 Celebrate
          </button>
        </div>
      </div>

      {/* Featured Starlight Dotted Portrait Projection */}
      <div className="portrait-stage">
        <div className="portrait-halo" />
        <div
          className="portrait-frame frame-arch"
          style={{ transform: `rotateY(${tilt.ry}deg) rotateX(${tilt.rx}deg)` }}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        >
          <div className="portrait-birthday-crown" aria-hidden="true">
            ✨ {config.birthdayDateLabel} ✨
          </div>
          <div className="portrait-inner">
            <DottedPortraitCanvas
              imageSrc={config.heroPhoto}
              herName={her}
              photoFocus={config.photoFocus}
              dotted={config.dotted}
              scatterNonce={scatterNonce}
            />
          </div>
          <div className="portrait-mode-bar">
            <button
              type="button"
              className={config.dotted.mode === "dotted" ? "active" : ""}
              onClick={() => onPortraitModeChange("dotted")}
              title="Pure Starlight Dot Projection"
            >
              ✨ Dots
            </button>
            <button
              type="button"
              className={config.dotted.mode === "blend" ? "active" : ""}
              onClick={() => onPortraitModeChange("blend")}
              title="Dreamy Photo + Starlight Blend"
            >
              🌓 Blend
            </button>
            <button
              type="button"
              className={config.dotted.mode === "photo" ? "active" : ""}
              onClick={() => onPortraitModeChange("photo")}
              title="Original Photo"
            >
              📸 Photo
            </button>
            <button
              type="button"
              className={config.dotted.mode === "moon" ? "active" : ""}
              onClick={() => onPortraitModeChange("moon")}
              title="Moon of My Heart"
            >
              🌙 Moon
            </button>
          </div>
        </div>
        <div className="portrait-caption">{config.portraitCaption}</div>

        <div className="portrait-her-bar" aria-label="Customize Portrait Look">
          <div className="her-bar-group">
            <button
              type="button"
              className={`her-pill ${config.dotted.palette === "starlight-gold" ? "active" : ""}`}
              onClick={() => onPortraitPaletteChange("starlight-gold")}
            >
              🌟 Gold
            </button>
            <button
              type="button"
              className={`her-pill ${config.dotted.palette === "rose-constellation" ? "active" : ""}`}
              onClick={() => onPortraitPaletteChange("rose-constellation")}
            >
              🌸 Rose
            </button>
            <button
              type="button"
              className={`her-pill ${config.dotted.palette === "true-color-glow" ? "active" : ""}`}
              onClick={() => onPortraitPaletteChange("true-color-glow")}
            >
              🎨 True Color
            </button>
          </div>
          <div className="her-bar-group">
            <div className="her-dot-stepper" title="Adjust number of dots">
              <button
                type="button"
                className="her-step-btn"
                disabled={dotLevel <= 1}
                onClick={() => onDotLevelChange(Math.max(1, dotLevel - 1))}
                aria-label="Decrease dots"
              >
                −
              </button>
              <span className="her-step-label">Dots: {dotLabel}</span>
              <button
                type="button"
                className="her-step-btn"
                disabled={dotLevel >= 5}
                onClick={() => onDotLevelChange(Math.min(5, dotLevel + 1))}
                aria-label="Increase dots"
              >
                +
              </button>
            </div>
            <button type="button" className="her-pill" onClick={() => setScatterNonce((n) => n + 1)}>
              💫 Sparkle
            </button>
          </div>
          <div className="her-bar-group">
            {photoCount > 1 && (
              <button
                type="button"
                className="her-pill active"
                onClick={onNextPhoto}
                title="Switch between alternate photos"
              >
                🔄 Switch Pic ({activePhotoIndex + 1}/{photoCount})
              </button>
            )}
            <label className="her-pill her-upload-pill" title="Add alternate photos to switch between">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void handleLocalFilesChange(e)}
              />
              ➕ Add Alt Photos
            </label>
            {hasCustomPortraitReset && (
              <button
                type="button"
                className="her-pill"
                onClick={onHerPhotoReset}
                title="Restore original photo"
              >
                ↺ Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
