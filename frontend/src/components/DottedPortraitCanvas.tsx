import { useEffect, useRef, useState } from "react";
import {
  generateHeartMoonCradleDots,
  projectPhotoToDots,
  type DotParticle,
  type DottedProjectionResult
} from "../ml/dottedPortraitModel";
import type { DottedProjectionSettings } from "../types/gift";

interface DottedPortraitCanvasProps {
  imageSrc: string;
  herName: string;
  photoFocus: string;
  dotted: DottedProjectionSettings;
  scatterNonce?: number;
}

export function DottedPortraitCanvas({
  imageSrc,
  herName,
  photoFocus,
  dotted,
  scatterNonce = 0
}: DottedPortraitCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<DotParticle[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false
  });

  const [engineTag, setEngineTag] = useState<DottedProjectionResult["engine"]>("celestial-demo");
  const [faceDetected, setFaceDetected] = useState(false);
  const [resolvedProjectionKey, setResolvedProjectionKey] = useState("");
  const [boxSize, setBoxSize] = useState<{ w: number; h: number }>({ w: 340, h: 420 });

  const activeMode = dotted.mode;
  const projectionKey = `${imageSrc}|${activeMode}|${boxSize.w}x${boxSize.h}|${dotted.density}|${dotted.dotLevel}|${dotted.palette}|${dotted.useMlModel}|${photoFocus}`;
  const loadingMl =
    activeMode !== "photo" &&
    activeMode !== "moon" &&
    Boolean(imageSrc && dotted.useMlModel) &&
    resolvedProjectionKey !== projectionKey;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let timer = 0;
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const nw = Math.max(200, Math.round(rect.width || 340));
      const nh = Math.max(200, Math.round(rect.height || 420));
      setBoxSize((prev) => (prev.w !== nw || prev.h !== nh ? { w: nw, h: nh } : prev));
    };
    updateSize();

    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(updateSize, 50);
      });
      ro.observe(container);
      return () => {
        window.clearTimeout(timer);
        ro.disconnect();
      };
    }

    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    if (scatterNonce === 0) return;
    const particles = particlesRef.current;
    for (let i = 0; i < particles.length; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 8 + Math.random() * 14;
      particles[i].vx += Math.cos(a) * spd;
      particles[i].vy += Math.sin(a) * spd;
    }
  }, [scatterNonce]);

  useEffect(() => {
    if (activeMode === "photo") return;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const { w, h } = boxSize;

    if (activeMode === "moon") {
      const result = generateHeartMoonCradleDots(w, h, dotted.palette, Boolean(imageSrc));
      particlesRef.current = result.particles;
      Promise.resolve().then(() => {
        if (cancelled) return;
        setEngineTag(result.engine);
        setFaceDetected(result.faceDetected);
        setResolvedProjectionKey(projectionKey);
      });
      return () => {
        cancelled = true;
      };
    }

    projectPhotoToDots(imageSrc, w, h, {
      density: dotted.density,
      dotLevel: dotted.dotLevel,
      palette: dotted.palette,
      photoFocus,
      useMlModel: dotted.useMlModel,
      blendHighlightOnly: activeMode === "blend"
    })
      .then((result) => {
        if (cancelled) return;
        particlesRef.current = result.particles;
        setEngineTag(result.engine);
        setFaceDetected(result.faceDetected);
      })
      .finally(() => {
        if (!cancelled) setResolvedProjectionKey(projectionKey);
      });

    return () => {
      cancelled = true;
    };
  }, [
    imageSrc,
    activeMode,
    boxSize,
    dotted.density,
    dotted.dotLevel,
    dotted.palette,
    dotted.useMlModel,
    photoFocus,
    projectionKey
  ]);

  useEffect(() => {
    if (activeMode === "photo") return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(200, Math.round(rect.width || boxSize.w || 340));
      const h = Math.max(200, Math.round(rect.height || boxSize.h || 420));
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize);

    const render = () => {
      syncCanvasSize();
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      const pointer = pointerRef.current;
      const particles = particlesRef.current;

      ctx.save();
      if (activeMode === "moon") {
        ctx.globalCompositeOperation = "lighter";
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.twinklePhase += p.twinkleSpeed;

        const dxHome = p.targetX - p.x;
        const dyHome = p.targetY - p.y;
        p.vx += dxHome * 0.085;
        p.vy += dyHome * 0.085;

        if (dotted.interactiveRipple && pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const maxDist = 68;
          if (dist > 0.5 && dist < maxDist) {
            const force = ((maxDist - dist) / maxDist) * 3.4;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        p.vx *= 0.8;
        p.vy *= 0.8;
        p.x += p.vx;
        p.y += p.vy;

        const twinkle = 0.78 + Math.sin(p.twinklePhase) * 0.22;
        ctx.globalAlpha = Math.max(0.14, Math.min(1, p.alpha * twinkle));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [activeMode, dotted.interactiveRipple, boxSize]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const badgeLabel = (() => {
    if (loadingMl) return "✨ Projecting Starlight...";
    if (activeMode === "moon") return imageSrc ? "🌙 Birthday Moon" : "🌙 Starlight Moon";
    if (activeMode === "blend") return "🌓 Starlight Blend";
    if (engineTag === "mediapipe-ml") {
      return faceDetected ? "✨ Starlight Portrait" : "✨ Starlight Silhouette";
    }
    if (engineTag === "edge-saliency") return "✨ Starlight Dots";
    return "🌙 Starlight Demo";
  })();

  return (
    <div
      ref={containerRef}
      className={`dotted-portrait-wrap mode-${activeMode}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {imageSrc && (activeMode === "photo" || activeMode === "blend") && (
        <img
          src={imageSrc}
          alt={herName}
          className={`portrait-underlay-img ${activeMode === "blend" ? "blend-glow" : ""}`}
          style={{
            objectPosition: photoFocus,
            opacity: activeMode === "photo" ? 1 : dotted.photoOpacityInBlend
          }}
        />
      )}

      {activeMode === "blend" && <div className="portrait-blend-vignette" />}

      {activeMode === "moon" && imageSrc && (
        <div className="portrait-moon-medallion">
          <img src={imageSrc} alt={herName} style={{ objectPosition: photoFocus }} />
          <div className="portrait-moon-sheen" />
        </div>
      )}

      {!imageSrc && activeMode === "photo" && (
        <div className="portrait-empty-note">
          <span>✨</span>
          <p>Birthday Star &amp; {herName}</p>
          <small>Tap &ldquo;Add Alt Photos&rdquo; below to project any photo</small>
        </div>
      )}

      {activeMode !== "photo" && <canvas ref={canvasRef} className="dotted-portrait-canvas" />}

      {activeMode !== "photo" && <div className="portrait-ml-badge">{badgeLabel}</div>}
    </div>
  );
}
