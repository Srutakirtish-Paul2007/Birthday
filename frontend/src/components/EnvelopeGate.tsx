import { useEffect, useRef, useState } from "react";
import type { TeaseGateConfig } from "../types/gift";

interface EnvelopeGateProps {
  herName: string;
  isOpen: boolean;
  soundMuted: boolean;
  teaseGate: TeaseGateConfig;
  onOpenGift: () => void;
  onToggleMute: () => void;
  onTeaseTap?: (x: number, y: number, stepIndex: number) => void;
  onCaughtYou?: () => void;
}

type GateStage = "positive" | "negative" | "plea" | "caught";

const FLOATING_SLOTS: ReadonlyArray<[number, number]> = [
  [0.5, 0.5],
  [0.24, 0.28],
  [0.76, 0.32],
  [0.26, 0.68],
  [0.74, 0.66],
  [0.5, 0.26],
  [0.22, 0.48],
  [0.78, 0.52]
];

export function EnvelopeGate({
  herName,
  isOpen,
  soundMuted,
  teaseGate,
  onOpenGift,
  onToggleMute,
  onTeaseTap,
  onCaughtYou
}: EnvelopeGateProps) {
  const [stage, setStage] = useState<GateStage>("positive");
  const [tapCount, setTapCount] = useState(0);
  const [negCount, setNegCount] = useState(0);
  const [visitedNegative, setVisitedNegative] = useState(false);
  const [acceptConfirmations, setAcceptConfirmations] = useState(0);
  const [moveCount, setMoveCount] = useState(0);
  const [rejectDodges, setRejectDodges] = useState(0);
  const [pos, setPos] = useState<{ left: string; top: string }>({
    left: "50%",
    top: "50%"
  });

  const cardRef = useRef<HTMLDivElement | null>(null);
  const caughtTimerRef = useRef<number | null>(null);

  const steps = teaseGate.steps.length > 0 ? teaseGate.steps : [];
  const negSteps = teaseGate.negativeSteps.length > 0 ? teaseGate.negativeSteps : [];
  const teaseActive = teaseGate.enabled && steps.length > 0;

  useEffect(() => {
    return () => {
      if (caughtTimerRef.current !== null) {
        clearTimeout(caughtTimerRef.current);
      }
    };
  }, []);

  const moveCardToSlot = (slotIndex: number) => {
    const [nx, ny] = FLOATING_SLOTS[slotIndex % FLOATING_SLOTS.length];
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = cardRef.current?.getBoundingClientRect();
    const halfW = (rect?.width ?? Math.min(420, vw - 24)) / 2;
    const halfH = (rect?.height ?? 290) / 2;

    const targetX = vw < 560 ? vw * 0.5 : vw * nx;
    const clampedX = Math.max(halfW + 12, Math.min(vw - halfW - 12, targetX));
    const clampedY = Math.max(halfH + 64, Math.min(vh - halfH - 22, vh * ny));
    setPos({ left: `${Math.round(clampedX)}px`, top: `${Math.round(clampedY)}px` });
  };

  useEffect(() => {
    if (!teaseActive || moveCount === 0 || stage === "caught") return;
    const onResize = () => moveCardToSlot(moveCount);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [teaseActive, moveCount, stage]);

  const enterCaughtStage = () => {
    setStage("caught");
    setPos({ left: "50%", top: "50%" });
    onCaughtYou?.();
    caughtTimerRef.current = window.setTimeout(() => {
      onOpenGift();
    }, 2400);
  };

  const finishImmediately = () => {
    if (caughtTimerRef.current !== null) {
      clearTimeout(caughtTimerRef.current);
      caughtTimerRef.current = null;
    }
    onOpenGift();
  };

  const bumpFloatingMove = (e: React.MouseEvent<HTMLButtonElement>, chimeIdx: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onTeaseTap?.(rect.left + rect.width / 2, rect.top + rect.height / 2, chimeIdx);
    const nextMove = moveCount + 1;
    setMoveCount(nextMove);
    moveCardToSlot(nextMove);
  };

  const handlePositiveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!teaseActive) {
      onOpenGift();
      return;
    }

    if (stage === "positive") {
      if (tapCount < steps.length - 1) {
        bumpFloatingMove(e, tapCount);
        setTapCount((c) => c + 1);
      } else {
        enterCaughtStage();
      }
      return;
    }

    if (stage === "negative") {
      const nextAccepts = acceptConfirmations + 1;
      setAcceptConfirmations(nextAccepts);

      if (tapCount < steps.length - 1) {
        bumpFloatingMove(e, tapCount + 1);
        setStage("positive");
        setTapCount((c) => Math.min(steps.length - 1, c + 1));
        return;
      }

      if (nextAccepts < 2) {
        bumpFloatingMove(e, steps.length - 2);
        setStage("positive");
        setTapCount(Math.max(0, steps.length - 2));
        return;
      }

      enterCaughtStage();
      return;
    }

    enterCaughtStage();
  };

  const handleNegativeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stage === "positive") {
      bumpFloatingMove(e, tapCount + 1);
      if (negSteps.length > 0) {
        if (!visitedNegative) {
          setVisitedNegative(true);
          setNegCount(0);
          setStage("negative");
        } else if (negCount < negSteps.length - 1) {
          setNegCount((n) => n + 1);
          setStage("negative");
        } else {
          setStage("plea");
        }
      } else {
        setStage("plea");
      }
      return;
    }

    if (stage === "negative") {
      bumpFloatingMove(e, negCount + 2);
      if (negCount < negSteps.length - 1) {
        setNegCount((n) => n + 1);
      } else {
        setStage("plea");
      }
      return;
    }

    if (stage === "plea") {
      bumpFloatingMove(e, 5);
      setRejectDodges((d) => d + 1);
    }
  };

  const currentPositiveStep = teaseActive ? steps[Math.min(tapCount, steps.length - 1)] : null;
  const currentNegStep = negSteps[Math.min(negCount, Math.max(0, negSteps.length - 1))];

  let titleNode = (
    <>
      Ready For A Surprise, <span>{herName}</span>?
    </>
  );
  let bodyMessage = "Something special has been waiting quietly in the stars just for you.";
  let positiveLabel = "✨ Tap to Open";
  let negativeLabel: string | null = null;

  if (stage === "caught") {
    titleNode = (
      <>
        <span>{teaseGate.caughtYouTitle}</span>
      </>
    );
    bodyMessage = teaseGate.caughtYouMessage;
  } else if (teaseActive && stage === "positive" && currentPositiveStep) {
    if (tapCount === 0 && !visitedNegative) {
      titleNode = (
        <>
          {teaseGate.promptTitle} <span>{herName}</span>?
        </>
      );
    } else if (visitedNegative) {
      titleNode = (
        <>
          Almost Ready, <span>{herName}</span> ✨
        </>
      );
    } else {
      titleNode = (
        <>
          Ready For The Surprise, <span>{herName}</span>?
        </>
      );
    }
    bodyMessage = currentPositiveStep.message;
    positiveLabel = currentPositiveStep.buttonLabel;
    negativeLabel = currentPositiveStep.negativeLabel || null;
  } else if (stage === "negative" && currentNegStep) {
    titleNode = (
      <>
        Wait, <span>{herName}</span>… 🥺
      </>
    );
    bodyMessage = currentNegStep.message;
    positiveLabel = currentNegStep.acceptLabel;
    negativeLabel = currentNegStep.rejectLabel;
  } else if (stage === "plea") {
    titleNode = (
      <>
        Plz Plz Plz, <span>{herName}</span> 🥺💓
      </>
    );
    bodyMessage = teaseGate.pleaStage.message;
    positiveLabel = teaseGate.pleaStage.acceptLabel;
    negativeLabel = teaseGate.pleaStage.rejectLabel;
  }

  const acceptScale = stage === "plea" ? Math.min(1.22, 1 + rejectDodges * 0.07) : 1;
  const rejectScale = stage === "plea" ? Math.max(0.72, 1 - rejectDodges * 0.09) : 1;

  return (
    <div id="gate-overlay" className={isOpen ? "opened" : ""}>
      <div className="gate-top-bar">
        <button
          type="button"
          className="icon-pill-btn"
          onClick={onToggleMute}
          aria-pressed={soundMuted}
          title={soundMuted ? "Unmute music & celebration sounds" : "Mute all music & firework sounds"}
        >
          {soundMuted ? "🔇 Sound Muted" : "🔊 Sound On"}
        </button>
      </div>

      <div
        ref={cardRef}
        className={`envelope-card ${teaseActive ? "floating-tease" : ""} ${
          stage === "caught" ? "caught-victory" : ""
        }`}
        style={
          teaseActive
            ? {
                left: pos.left,
                top: pos.top
              }
            : undefined
        }
      >
        <div className="envelope-eyebrow">
          {stage === "caught"
            ? "Secret Unlocked • Just For You"
            : "Special Delivery • Top Secret"}
        </div>

        <h1 className="envelope-title">{titleNode}</h1>

        <p key={`${stage}-${tapCount}-${negCount}`} className="envelope-sub tease-blush-msg">
          {bodyMessage}
        </p>

        {stage === "plea" && rejectDodges > 0 && (
          <div className="plea-tease-note">{teaseGate.pleaStage.rejectTeaseNote}</div>
        )}

        {teaseActive && stage === "positive" && (
          <div className="tease-hearts" aria-label={`Step ${tapCount + 1} of ${steps.length}`}>
            {steps.map((_, idx) => (
              <span
                key={idx}
                className={`tease-heart-dot ${idx <= tapCount ? "filled" : ""}`}
              >
                {idx <= tapCount ? "♥" : "♡"}
              </span>
            ))}
          </div>
        )}

        {stage === "negative" && negSteps.length > 0 && (
          <div className="tease-hearts">
            {negSteps.map((_, idx) => (
              <span
                key={idx}
                className={`tease-heart-dot ${idx <= negCount ? "filled" : ""}`}
              >
                {idx <= negCount ? "💗" : "♡"}
              </span>
            ))}
          </div>
        )}

        {stage === "caught" ? (
          <button type="button" className="wax-seal-btn caught-enter-btn" onClick={finishImmediately}>
            <span>✨ Reveal The Surprise</span>
          </button>
        ) : (
          <div className="gate-choice-row">
            <button
              type="button"
              className={`wax-seal-btn ${stage === "plea" ? "plea-accept-glow" : ""}`}
              style={{ transform: `scale(${acceptScale})` }}
              onClick={handlePositiveClick}
            >
              <span>{positiveLabel}</span>
            </button>

            {negativeLabel && (
              <button
                type="button"
                className="gate-negative-btn"
                style={{ transform: `scale(${rejectScale})` }}
                onClick={handleNegativeClick}
              >
                {negativeLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
