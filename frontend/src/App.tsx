import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SITE_CONFIG } from "../INFO CHANGE/customize";
import { BirthdayCakeSection } from "./components/BirthdayCakeSection";
import { EnvelopeGate } from "./components/EnvelopeGate";
import { HeroSection } from "./components/HeroSection";
import { SkyCanvas, type SkyCanvasHandle } from "./components/SkyCanvas";
import {
  BirthdayTributeSection,
  LoveLetterSection,
  ReasonsSection,
  WishLanternSection
} from "./components/StorySections";
import type {
  DotPalette,
  GiftConfig,
  PortraitMode,
  SongId
} from "./types/gift";
import { hexToRgbString } from "./utils/imageUtils";
import { soundEngine } from "./utils/musicBox";

interface HerPortraitOverrides {
  extraPhotos: string[];
  activePhotoIndex: number;
  mode?: PortraitMode;
  palette?: DotPalette;
  dotLevel?: number;
}

export default function App() {
  const [herOverrides, setHerOverrides] = useState<HerPortraitOverrides>({
    extraPhotos: [],
    activePhotoIndex: 0
  });

  const allHeroPhotos = useMemo(() => {
    const baseList = [SITE_CONFIG.heroPhoto, ...(SITE_CONFIG.alternatePhotos || [])].filter(
      Boolean
    );
    return [...baseList, ...herOverrides.extraPhotos];
  }, [herOverrides.extraPhotos]);

  const safePhotoIndex =
    allHeroPhotos.length > 0 ? herOverrides.activePhotoIndex % allHeroPhotos.length : 0;

  const config: GiftConfig = useMemo(
    () => ({
      ...SITE_CONFIG,
      heroPhoto: allHeroPhotos[safePhotoIndex] ?? SITE_CONFIG.heroPhoto,
      frameStyle: "arch",
      dotted: {
        ...SITE_CONFIG.dotted,
        mode: herOverrides.mode ?? SITE_CONFIG.dotted.mode,
        palette: herOverrides.palette ?? SITE_CONFIG.dotted.palette,
        dotLevel: herOverrides.dotLevel ?? SITE_CONFIG.dotted.dotLevel
      }
    }),
    [allHeroPhotos, safePhotoIndex, herOverrides]
  );

  const mainSong = SITE_CONFIG.music?.defaultSong ?? "birthday";
  const [gateOpened, setGateOpened] = useState<boolean>(!config.design.showEnvelope);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [activeSong, setActiveSong] = useState<SongId>(
    config.design.showEnvelope ? "suspense" : mainSong
  );
  const [flickering, setFlickering] = useState<boolean>(false);
  const [testTargetMs, setTestTargetMs] = useState<number | null>(null);
  const [testNonce, setTestNonce] = useState<number>(0);

  const skyRef = useRef<SkyCanvasHandle | null>(null);
  const flickerTimerRef = useRef<number | null>(null);
  const userPausedRef = useRef(false);

  useEffect(() => {
    const initialSong: SongId = config.design.showEnvelope ? "suspense" : mainSong;
    soundEngine.configure({
      songId: initialSong,
      customAudioUrl: SITE_CONFIG.music?.customAudioUrl,
      customAudioTitle: SITE_CONFIG.music?.customAudioTitle
    });
    if (soundEngine.startMusic()) {
      queueMicrotask(() => setMusicPlaying(true));
    }

    const handleFirstInteraction = () => {
      if (userPausedRef.current) return;
      void soundEngine.unlockAndResumeMusic();
      if (!soundEngine.isMusicPlaying && soundEngine.startMusic()) {
        setMusicPlaying(true);
      }
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { passive: true });
    window.addEventListener("touchstart", handleFirstInteraction, { passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      soundEngine.stopMusic();
    };
  }, [config.design.showEnvelope, mainSong]);

  useEffect(() => {
    const root = document.documentElement;
    const b = document.body;
    root.setAttribute("data-theme", config.design.theme);
    b.setAttribute("data-theme", config.design.theme);
    b.setAttribute("data-font", config.design.fontStyle);
    b.setAttribute("data-layout", config.design.heroLayout);
    b.setAttribute("data-surface", config.design.surfaceStyle);

    const a1 = config.design.customAccent;
    const a2 = config.design.customAccent2;
    const rgb1 = a1 ? hexToRgbString(a1) : null;
    const rgb2 = a2 ? hexToRgbString(a2) : null;

    if (rgb1) {
      b.style.setProperty("--accent", a1);
      b.style.setProperty("--accent-rgb", rgb1);
      b.style.setProperty("--border-soft", `rgba(${rgb1}, 0.24)`);
      b.style.setProperty("--border-strong", `rgba(${rgb1}, 0.5)`);
      b.style.setProperty("--bg-glow", `rgba(${rgb1}, 0.16)`);
    } else {
      b.style.removeProperty("--accent");
      b.style.removeProperty("--accent-rgb");
      b.style.removeProperty("--border-soft");
      b.style.removeProperty("--border-strong");
      b.style.removeProperty("--bg-glow");
    }

    if (rgb2) {
      b.style.setProperty("--accent-2", a2);
      b.style.setProperty("--accent2-rgb", rgb2);
    } else {
      b.style.removeProperty("--accent-2");
      b.style.removeProperty("--accent2-rgb");
    }

    const her = config.herName.trim() || "Nidhu";
    document.title = gateOpened
      ? `Happy Birthday ${her} — ${config.birthdayDateLabel}`
      : `A Special Surprise For ${her} ✨`;
  }, [config.design, config.herName, config.birthdayDateLabel, gateOpened]);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [config.design.sections]);

  const handleOpenGift = () => {
    setGateOpened(true);
    soundEngine.setSong(mainSong);
    setActiveSong(mainSong);
    if (!soundMuted) {
      soundEngine.unlock();
      soundEngine.playGrandCelebration();
      if (!userPausedRef.current && soundEngine.startMusic()) setMusicPlaying(true);
    }
    skyRef.current?.launchGrandShow();
    skyRef.current?.launchConfettiShower(55);
  };

  const handleToggleMusic = () => {
    const playing = soundEngine.toggleMusic();
    userPausedRef.current = !playing;
    setMusicPlaying(playing);
    if (playing) setSoundMuted(soundEngine.isMuted);
  };

  const handleSwitchSong = () => {
    const nextSong: SongId = activeSong === "birthday" ? "khat" : "birthday";
    soundEngine.unlock();
    soundEngine.setSong(nextSong);
    setActiveSong(nextSong);
    if (!musicPlaying && !soundMuted && soundEngine.startMusic()) {
      userPausedRef.current = false;
      setMusicPlaying(true);
    }
  };

  const handleToggleMute = () => {
    soundEngine.unlock();
    const muted = soundEngine.toggleMute();
    setSoundMuted(muted);
  };

  const triggerMidnightFlicker = useCallback(() => {
    if (flickerTimerRef.current !== null) {
      clearTimeout(flickerTimerRef.current);
    }
    setFlickering(false);
    window.requestAnimationFrame(() => {
      setFlickering(true);
      flickerTimerRef.current = window.setTimeout(() => {
        setFlickering(false);
        flickerTimerRef.current = null;
      }, 3900);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (flickerTimerRef.current !== null) {
        clearTimeout(flickerTimerRef.current);
      }
    };
  }, []);

  const her = config.herName.trim() || "Nidhu";
  const yours = config.yourName.trim() || "With All My Love";

  const handleMidnightReached = useCallback(() => {
    if (gateOpened) {
      triggerMidnightFlicker();
      if (!soundMuted) soundEngine.playGrandCelebration();
      skyRef.current?.launchGrandShow();
      skyRef.current?.launchConfettiShower(85);
      skyRef.current?.releaseBirthdayBalloons(her);
    }
  }, [gateOpened, soundMuted, triggerMidnightFlicker, her]);

  return (
    <>
      <div className="sky-backdrop" aria-hidden="true">
        <div className="ambient-orb orb-1" />
        <div className="ambient-orb orb-2" />
      </div>
      <SkyCanvas
        ref={skyRef}
        theme={config.design.theme}
        fireworkMode={config.design.fireworkMode}
        floatingPetals={config.design.floatingPetals}
        customAccent={config.design.customAccent}
        customAccent2={config.design.customAccent2}
      />
      <div className={`midnight-flicker-overlay ${flickering ? "active" : ""}`} aria-hidden="true" />

      <header className="top-bar">
        <div className="brand-pill">
          🎂 {config.birthdayDateLabel} <span className="hide-xs">• For {her}</span>
        </div>
        <div className="top-actions">
          <button
            type="button"
            className="icon-pill-btn"
            onClick={() => {
              soundEngine.unlock();
              skyRef.current?.launchFireworks(5);
              skyRef.current?.launchConfettiShower(45);
            }}
            title="Launch Birthday Fireworks & Confetti"
          >
            🎆 <span className="hide-xs">Celebrate</span>
          </button>
          {!SITE_CONFIG.music?.customAudioUrl && (
            <button
              type="button"
              className="icon-pill-btn"
              onClick={handleSwitchSong}
              title="Switch background melody"
            >
              🎶{" "}
              <span className="hide-xs">
                {activeSong === "birthday" ? "Birthday" : activeSong === "khat" ? "Khat" : "Mystery"}
              </span>
            </button>
          )}
          <button type="button" className="icon-pill-btn" onClick={handleToggleMusic}>
            🎵 <span>{musicPlaying ? "Pause" : "Play"}</span>
            <span className="hide-xs">Music</span>
          </button>
          <button
            type="button"
            className="icon-pill-btn"
            onClick={handleToggleMute}
            aria-pressed={soundMuted}
            title={soundMuted ? "Unmute All Sound" : "Mute All Sound"}
          >
            {soundMuted ? "🔇" : "🔊"}
            <span className="hide-xs">{soundMuted ? "Muted" : "Sound"}</span>
          </button>
        </div>
      </header>

      {config.design.showEnvelope && (
        <EnvelopeGate
          herName={her}
          isOpen={gateOpened}
          soundMuted={soundMuted}
          teaseGate={config.teaseGate}
          onOpenGift={handleOpenGift}
          onToggleMute={handleToggleMute}
          onCaughtYou={() => {
            if (!soundMuted) {
              soundEngine.unlock();
              soundEngine.playGrandCelebration();
            }
            skyRef.current?.launchFireworks(4);
          }}
          onTeaseTap={(x, y, stepIdx) => {
            soundEngine.playBlushTap(stepIdx);
            if (!musicPlaying && !soundMuted && soundEngine.startMusic()) {
              setMusicPlaying(true);
            }
            skyRef.current?.spawnMiniBurst(x, y);
          }}
        />
      )}

      <main className={flickering ? "midnight-flickering" : ""}>
        <HeroSection
          config={config}
          gateOpened={gateOpened}
          photoCount={allHeroPhotos.length}
          activePhotoIndex={safePhotoIndex}
          hasCustomPortraitReset={
            herOverrides.extraPhotos.length > 0 ||
            safePhotoIndex !== 0 ||
            herOverrides.dotLevel !== undefined
          }
          testTargetMs={testTargetMs}
          testNonce={testNonce}
          onSetTestSeconds={(secs) => {
            setTestTargetMs(Date.now() + secs * 1000 + 400);
            setTestNonce((n) => n + 1);
          }}
          onSetTestDateIso={(isoLocal) => {
            const parsed = new Date(isoLocal).getTime();
            if (!Number.isNaN(parsed)) {
              setTestTargetMs(parsed);
              setTestNonce((n) => n + 1);
            }
          }}
          onResetTestTime={() => {
            setFlickering(false);
            setTestTargetMs(null);
            setTestNonce((n) => n + 1);
          }}
          onCelebrateFireworks={() => {
            soundEngine.unlock();
            skyRef.current?.launchGrandShow();
            skyRef.current?.launchConfettiShower(65);
            skyRef.current?.releaseBirthdayBalloons(her);
          }}
          onPortraitModeChange={(mode) => setHerOverrides((prev) => ({ ...prev, mode }))}
          onPortraitPaletteChange={(palette) => setHerOverrides((prev) => ({ ...prev, palette }))}
          onDotLevelChange={(dotLevel) => setHerOverrides((prev) => ({ ...prev, dotLevel }))}
          onNextPhoto={() =>
            setHerOverrides((prev) => ({
              ...prev,
              activePhotoIndex:
                allHeroPhotos.length > 0 ? (safePhotoIndex + 1) % allHeroPhotos.length : 0
            }))
          }
          onAddAlternatePhotos={(newUrls) =>
            setHerOverrides((prev) => {
              const baseCount = [
                SITE_CONFIG.heroPhoto,
                ...(SITE_CONFIG.alternatePhotos || [])
              ].filter(Boolean).length;
              const nextExtras = [...prev.extraPhotos, ...newUrls];
              return {
                ...prev,
                extraPhotos: nextExtras,
                activePhotoIndex: baseCount + prev.extraPhotos.length
              };
            })
          }
          onHerPhotoReset={() =>
            setHerOverrides((prev) => ({
              ...prev,
              extraPhotos: [],
              activePhotoIndex: 0,
              dotLevel: undefined
            }))
          }
          onMidnightReached={handleMidnightReached}
        />

        {config.design.sections.cake && (
          <BirthdayCakeSection
            herName={her}
            cake={config.cake}
            onBlowSingleCandle={(x, y, remaining) => {
              soundEngine.unlock();
              soundEngine.playCandleBlowChime(remaining);
              skyRef.current?.spawnMiniBurst(x, y);
            }}
            onAllCandlesBlown={() => {
              if (!soundMuted) {
                soundEngine.unlock();
                soundEngine.playCakeCelebration();
              }
              skyRef.current?.launchGrandShow();
              skyRef.current?.launchConfettiShower(90);
              skyRef.current?.releaseBirthdayBalloons(her);
            }}
          />
        )}

        {config.design.sections.letter && (
          <LoveLetterSection
            herName={her}
            yourName={yours}
            senderName={config.senderName}
            heading={config.letterHeading}
            body={config.letterBody}
            closing={config.letterClosing}
          />
        )}

        {config.design.sections.reasons && (
          <ReasonsSection
            herName={her}
            reasons={config.reasons}
            onCardReveal={(x, y) => {
              soundEngine.playKeepsakeChime();
              skyRef.current?.spawnMiniBurst(x, y);
            }}
          />
        )}

        {config.design.sections.tributes && (
          <BirthdayTributeSection
            tributes={config.tributes}
            onTributeTap={(x, y) => {
              soundEngine.unlock();
              soundEngine.playKeepsakeChime();
              skyRef.current?.spawnMiniBurst(x, y);
            }}
          />
        )}

        {config.design.sections.wish && (
          <WishLanternSection
            herName={her}
            onSendLantern={(wish) => {
              soundEngine.playLanternRelease();
              skyRef.current?.releaseLantern(wish);
              skyRef.current?.launchFireworks(4);
            }}
          />
        )}
      </main>

      <footer>
        Made with love for <span>{her}</span> •{" "}
        <span
          className="footer-heart"
          onClick={() => {
            soundEngine.unlock();
            skyRef.current?.launchFireworks(3);
            skyRef.current?.launchConfettiShower(35);
          }}
          title="Tap for extra birthday sparkles!"
        >
          ♥
        </span>{" "}
        {config.birthdayDateLabel}
      </footer>
    </>
  );
}
