import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { FireworkMode, ThemePreset } from "../types/gift";
import { soundEngine } from "../utils/musicBox";

export interface SkyCanvasHandle {
  launchFireworks: (bursts?: number) => void;
  launchGrandShow: () => void;
  spawnMiniBurst: (x: number, y: number) => void;
  releaseLantern: (wishText?: string) => void;
  releaseBirthdayBalloons: (herName?: string) => void;
  launchConfettiShower: (count?: number) => void;
}

interface SkyCanvasProps {
  theme: ThemePreset;
  fireworkMode: FireworkMode;
  floatingPetals: boolean;
  customAccent?: string;
  customAccent2?: string;
}

type BurstStyle = "chrysanthemum" | "heart" | "willow";

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface Particle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  drag: number;
  gravity: number;
  size: number;
  color: string;
  twinkle: boolean;
  phase: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  rotSpeed: number;
  tiltPhase: number;
  color: string;
  alpha: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  destY: number;
  style: BurstStyle;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Lantern {
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  swayAmp: number;
  scale: number;
  tier: "small" | "middle" | "big";
  message?: string;
}

interface HeliumBalloon {
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  swayAmp: number;
  scale: number;
  tier: "small" | "middle" | "hero";
  colorTop: string;
  colorMid: string;
  colorEdge: string;
  glowColor: string;
  line1?: string;
  line2?: string;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  alpha: number;
}

export const SkyCanvas = forwardRef<SkyCanvasHandle, SkyCanvasProps>(function SkyCanvas(
  { theme, fireworkMode, floatingPetals, customAccent, customAccent2 },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ theme, fireworkMode, floatingPetals, customAccent, customAccent2 });
  propsRef.current = { theme, fireworkMode, floatingPetals, customAccent, customAccent2 };

  const rocketsRef = useRef<Rocket[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const confettiRef = useRef<ConfettiPiece[]>([]);
  const lanternsRef = useRef<Lantern[]>([]);
  const balloonsRef = useRef<HeliumBalloon[]>([]);

  const getPalette = () => {
    const { theme: t, fireworkMode: fm, customAccent: a1, customAccent2: a2 } = propsRef.current;
    if (fm === "gold") return ["#ffe8a3", "#f4d08b", "#ffd166", "#fff6db"];
    if (a1 || a2) return [a1 || "#f4d08b", a2 || "#f2a7b8", "#fff0d6", "#ffffff"];
    if (t === "candlelight") return ["#ffd17a", "#ff88a8", "#ffeab8", "#ff6b8b"];
    if (t === "rose") return ["#ffb8cc", "#f7d794", "#ff85a9", "#fff2f6"];
    if (t === "aurora") return ["#9ef0d0", "#f5d38c", "#74e8ff", "#f4fffb"];
    if (t === "velvet") return ["#f7d092", "#ff8fa8", "#ff6699", "#fff5f7"];
    if (t === "lavender") return ["#e5c8ff", "#f7d6a0", "#c3a6ff", "#faf5ff"];
    return ["#f4d08b", "#f2a7b8", "#ffe8b3", "#fff8eb"];
  };

  const queueRocket = (xRatio: number, yRatio: number, forcedStyle?: BurstStyle) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const colors = getPalette();
    const fm = propsRef.current.fireworkMode;

    let style: BurstStyle = forcedStyle ?? "chrysanthemum";
    if (!forcedStyle) {
      if (fm === "hearts") style = "heart";
      else if (fm === "gold") style = Math.random() > 0.45 ? "willow" : "chrysanthemum";
      else {
        const roll = Math.random();
        style = roll < 0.34 ? "heart" : roll < 0.66 ? "willow" : "chrysanthemum";
      }
    }

    rocketsRef.current.push({
      x: w * xRatio,
      y: h + 12,
      vx: (0.5 - xRatio) * 1.4 + (Math.random() - 0.5) * 0.9,
      vy: -(9.2 + Math.random() * 2.8),
      destY: h * yRatio,
      style,
      color: colors[Math.floor(Math.random() * colors.length)],
      trail: []
    });
    soundEngine.playFireworkLaunch();
  };

  useImperativeHandle(ref, () => ({
    launchFireworks(bursts = 5) {
      for (let i = 0; i < bursts; i++) {
        window.setTimeout(() => {
          queueRocket(0.18 + Math.random() * 0.64, 0.14 + Math.random() * 0.28);
        }, i * 290);
      }
    },
    launchGrandShow() {
      const choreography: Array<{ delay: number; x: number; y: number; style?: BurstStyle }> = [
        { delay: 0, x: 0.24, y: 0.24, style: "chrysanthemum" },
        { delay: 90, x: 0.5, y: 0.18, style: "heart" },
        { delay: 160, x: 0.76, y: 0.25, style: "chrysanthemum" },
        { delay: 650, x: 0.35, y: 0.22, style: "willow" },
        { delay: 820, x: 0.65, y: 0.2, style: "willow" },
        { delay: 1350, x: 0.3, y: 0.28, style: "heart" },
        { delay: 1550, x: 0.7, y: 0.26, style: "heart" },
        { delay: 2100, x: 0.2, y: 0.22, style: "chrysanthemum" },
        { delay: 2250, x: 0.5, y: 0.16, style: "willow" },
        { delay: 2420, x: 0.8, y: 0.22, style: "chrysanthemum" },
        { delay: 3050, x: 0.42, y: 0.22, style: "willow" },
        { delay: 3200, x: 0.54, y: 0.17, style: "heart" }
      ];
      for (const shot of choreography) {
        window.setTimeout(() => {
          const fm = propsRef.current.fireworkMode;
          const resolvedStyle =
            fm === "hearts" ? "heart" : fm === "gold" ? "willow" : shot.style;
          queueRocket(shot.x, shot.y, resolvedStyle);
        }, shot.delay);
      }
    },
    spawnMiniBurst(x: number, y: number) {
      const colors = getPalette();
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3.6 + 0.9;
        particlesRef.current.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.022,
          drag: 0.96,
          gravity: 0.03,
          size: 1.8 + Math.random() * 1.1,
          color: colors[i % colors.length],
          twinkle: true,
          phase: Math.random() * Math.PI * 2
        });
      }
    },
    launchConfettiShower(count = 75) {
      const w = window.innerWidth;
      const colors = [...getPalette(), "#fff7e8", "#ff9ec4"];
      for (let i = 0; i < count; i++) {
        confettiRef.current.push({
          x: Math.random() * w,
          y: -20 - Math.random() * 220,
          vx: (Math.random() - 0.5) * 2.4,
          vy: 2.1 + Math.random() * 2.6,
          w: 6 + Math.random() * 5,
          h: 10 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.14,
          tiltPhase: Math.random() * Math.PI * 2,
          color: colors[i % colors.length],
          alpha: 0.95
        });
      }
    },
    releaseLantern(wishText?: string) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const displayMsg = (wishText || "").trim() || "Happy Birthday Nidhu ♥";

      for (let i = 0; i < 4; i++) {
        window.setTimeout(() => {
          lanternsRef.current.push({
            x: w * (0.12 + Math.random() * 0.76),
            y: h + 24 + Math.random() * 35,
            vy: -(0.46 + Math.random() * 0.22),
            swayPhase: Math.random() * Math.PI * 2,
            swayAmp: 7,
            scale: 0.36 + Math.random() * 0.16,
            tier: "small"
          });
        }, i * 160);
      }

      lanternsRef.current.push({
        x: w * 0.5,
        y: h + 70,
        vy: -0.78,
        swayPhase: 0,
        swayAmp: 10,
        scale: w < 520 ? 1.25 : 1.55,
        tier: "middle",
        message: displayMsg
      });

      const bigPositions = [0.18 + Math.random() * 0.08, 0.74 + Math.random() * 0.08];
      bigPositions.forEach((xr, idx) => {
        window.setTimeout(() => {
          lanternsRef.current.push({
            x: w * xr,
            y: h + 110,
            vy: -(1.08 + Math.random() * 0.22),
            swayPhase: Math.random() * Math.PI * 2,
            swayAmp: 16,
            scale: w < 520 ? 1.65 : 2.1,
            tier: "big"
          });
        }, idx * 240);
      });
    },
    releaseBirthdayBalloons(herName = "Nidhu") {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const balloonThemes = [
        {
          colorTop: "rgba(255, 244, 210, 0.96)",
          colorMid: "rgba(244, 200, 112, 0.92)",
          colorEdge: "rgba(186, 128, 38, 0.95)",
          glowColor: "rgba(244, 208, 139, 0.45)"
        },
        {
          colorTop: "rgba(255, 232, 242, 0.96)",
          colorMid: "rgba(255, 132, 168, 0.92)",
          colorEdge: "rgba(184, 58, 102, 0.95)",
          glowColor: "rgba(255, 140, 178, 0.45)"
        },
        {
          colorTop: "rgba(242, 235, 255, 0.96)",
          colorMid: "rgba(190, 162, 248, 0.92)",
          colorEdge: "rgba(118, 86, 186, 0.95)",
          glowColor: "rgba(195, 166, 255, 0.42)"
        }
      ];

      for (let i = 0; i < 6; i++) {
        const pal = balloonThemes[i % balloonThemes.length];
        window.setTimeout(() => {
          balloonsRef.current.push({
            x: w * (0.1 + Math.random() * 0.8),
            y: h + 30 + Math.random() * 40,
            vy: -(0.58 + Math.random() * 0.24),
            swayPhase: Math.random() * Math.PI * 2,
            swayAmp: 9,
            scale: 0.48 + Math.random() * 0.16,
            tier: "small",
            ...pal
          });
        }, i * 170);
      }

      balloonsRef.current.push({
        x: w * 0.5,
        y: h + 85,
        vy: -0.82,
        swayPhase: 0,
        swayAmp: 12,
        scale: w < 520 ? 1.25 : 1.58,
        tier: "hero",
        colorTop: "rgba(255, 247, 224, 0.98)",
        colorMid: "rgba(246, 198, 118, 0.94)",
        colorEdge: "rgba(182, 118, 38, 0.96)",
        glowColor: "rgba(255, 226, 155, 0.58)",
        line1: "Happy Birthday",
        line2: `${herName} ♥`
      });

      const flankers: Array<{ xr: number; delay: number; line1?: string; line2?: string }> = [
        { xr: 0.2, delay: 220, line1: "28 Dec", line2: "🎂" },
        { xr: 0.8, delay: 360, line1: "2026", line2: "✨" },
        { xr: 0.34, delay: 620 },
        { xr: 0.66, delay: 760 }
      ];
      flankers.forEach((f, idx) => {
        const pal = balloonThemes[(idx + 1) % balloonThemes.length];
        window.setTimeout(() => {
          balloonsRef.current.push({
            x: w * f.xr,
            y: h + 95,
            vy: -(0.96 + Math.random() * 0.22),
            swayPhase: Math.random() * Math.PI * 2,
            swayAmp: 15,
            scale: w < 520 ? 0.92 : 1.15,
            tier: f.line1 ? "hero" : "middle",
            ...pal,
            line1: f.line1,
            line2: f.line2
          });
        }, f.delay);
      });
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let stars: Star[] = [];
    let petals: Petal[] = [];

    const initAmbient = () => {
      const starCount = Math.min(165, Math.floor((width * height) / 9200));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008
      }));
      petals = Array.from({ length: 24 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -(0.22 + Math.random() * 0.38),
        size: 3 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        alpha: 0.16 + Math.random() * 0.28
      }));
    };

    initAmbient();
    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initAmbient();
    };
    window.addEventListener("resize", onResize);

    const explode = (x: number, y: number, primaryColor: string, style: BurstStyle) => {
      const colors = getPalette();
      const secondaryColor =
        colors[(colors.indexOf(primaryColor) + 1) % colors.length] || "#ffffff";

      if (style === "heart") {
        const count = 64;
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const scale = 0.23 + Math.random() * 0.04;
          particlesRef.current.push({
            x,
            y,
            prevX: x,
            prevY: y,
            vx: hx * scale,
            vy: hy * scale,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.007,
            drag: 0.975,
            gravity: 0.032,
            size: 2.0 + Math.random() * 1.3,
            color: i % 3 === 0 ? secondaryColor : primaryColor,
            twinkle: true,
            phase: Math.random() * Math.PI * 2
          });
        }
        for (let i = 0; i < 22; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 2.2 + 0.4;
          particlesRef.current.push({
            x,
            y,
            prevX: x,
            prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.016,
            drag: 0.96,
            gravity: 0.025,
            size: 1.5,
            color: "#ffffff",
            twinkle: true,
            phase: Math.random() * Math.PI * 2
          });
        }
        return;
      }

      if (style === "willow") {
        const count = 84;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = 2.4 + Math.random() * 3.8;
          particlesRef.current.push({
            x,
            y,
            prevX: x,
            prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.0075 + Math.random() * 0.006,
            drag: 0.962,
            gravity: 0.055,
            size: 1.7 + Math.random() * 1.2,
            color: i % 4 === 0 ? "#ffffff" : "#f4d08b",
            twinkle: true,
            phase: Math.random() * Math.PI * 2
          });
        }
        return;
      }

      const outerCount = 68;
      for (let i = 0; i < outerCount; i++) {
        const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.1;
        const speed = 4.2 + Math.random() * 2.1;
        particlesRef.current.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.008,
          drag: 0.972,
          gravity: 0.042,
          size: 1.9 + Math.random() * 1.2,
          color: i % 2 === 0 ? primaryColor : secondaryColor,
          twinkle: true,
          phase: Math.random() * Math.PI * 2
        });
      }
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 1.7;
        particlesRef.current.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.015,
          drag: 0.96,
          gravity: 0.03,
          size: 1.6,
          color: "#ffffff",
          twinkle: false,
          phase: 0
        });
      }
    };

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.25 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.7;
        ctx.fillStyle = `rgba(255, 246, 232, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (propsRef.current.floatingPetals) {
        const colors = getPalette();
        for (let i = 0; i < petals.length; i++) {
          const pt = petals[i];
          pt.x += pt.vx + Math.sin(pt.rot) * 0.2;
          pt.y += pt.vy;
          pt.rot += pt.rotSpeed;
          if (pt.y < -20) {
            pt.y = height + 20;
            pt.x = Math.random() * width;
          }
          ctx.save();
          ctx.globalAlpha = pt.alpha;
          ctx.fillStyle = colors[i % 2];
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.beginPath();
          ctx.arc(0, 0, pt.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Birthday Confetti Shower
      const confetti = confettiRef.current;
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.tiltPhase += 0.09;
        c.x += c.vx + Math.sin(c.tiltPhase) * 0.7;
        c.y += c.vy;
        c.rot += c.rotSpeed;
        if (c.y > height * 0.8) {
          c.alpha -= 0.025;
        }
        if (c.y > height + 30 || c.alpha <= 0) {
          confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(1, Math.cos(c.tiltPhase));
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // Sky Lanterns
      const lanterns = lanternsRef.current;
      lanterns.sort((a, b) => a.scale - b.scale);
      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i];
        l.y += l.vy;
        l.swayPhase += 0.022;
        const drawX = l.x + Math.sin(l.swayPhase) * l.swayAmp;

        ctx.save();
        ctx.translate(drawX, l.y);
        ctx.scale(l.scale, l.scale);

        const topFade = l.y < 140 ? Math.max(0, (l.y + 40) / 180) : 1;
        const baseOpacity = (l.tier === "small" ? 0.68 : 0.96) * topFade;
        ctx.globalAlpha = baseOpacity;

        const isMsgLantern = l.tier === "middle" && Boolean(l.message);
        const halfW = isMsgLantern ? 56 : 22;
        const halfH = isMsgLantern ? 46 : 29;

        const haloR = isMsgLantern ? 115 : 58;
        const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, haloR);
        grad.addColorStop(0, "rgba(255, 240, 185, 0.72)");
        grad.addColorStop(0.45, "rgba(244, 172, 95, 0.34)");
        grad.addColorStop(1, "rgba(244, 172, 95, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, haloR, 0, Math.PI * 2);
        ctx.fill();

        const bodyGrad = ctx.createLinearGradient(0, -halfH, 0, halfH);
        bodyGrad.addColorStop(0, "rgba(255, 205, 130, 0.96)");
        bodyGrad.addColorStop(0.55, "rgba(255, 224, 160, 0.96)");
        bodyGrad.addColorStop(1, "rgba(255, 245, 205, 0.98)");
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = "rgba(180, 95, 45, 0.45)";
        ctx.lineWidth = 1.1;

        ctx.beginPath();
        ctx.moveTo(-halfW * 0.72, -halfH);
        ctx.quadraticCurveTo(0, -halfH - 12, halfW * 0.72, -halfH);
        ctx.quadraticCurveTo(halfW * 1.1, -halfH * 0.15, halfW * 0.76, halfH);
        ctx.lineTo(-halfW * 0.76, halfH);
        ctx.quadraticCurveTo(-halfW * 1.1, -halfH * 0.15, -halfW * 0.72, -halfH);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "rgba(195, 108, 48, 0.24)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-halfW * 0.35, -halfH - 2);
        ctx.quadraticCurveTo(-halfW * 0.45, 0, -halfW * 0.32, halfH);
        ctx.moveTo(halfW * 0.35, -halfH - 2);
        ctx.quadraticCurveTo(halfW * 0.45, 0, halfW * 0.32, halfH);
        ctx.stroke();

        const flameGrad = ctx.createRadialGradient(0, halfH - 5, 1, 0, halfH - 5, 14);
        flameGrad.addColorStop(0, "rgba(255, 255, 245, 1)");
        flameGrad.addColorStop(0.5, "rgba(255, 196, 85, 0.85)");
        flameGrad.addColorStop(1, "rgba(255, 150, 50, 0)");
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.arc(0, halfH - 5, 14, 0, Math.PI * 2);
        ctx.fill();

        if (isMsgLantern && l.message) {
          ctx.fillStyle = "#4b1c06";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = 'italic 600 13px "Cormorant Garamond", Georgia, serif';

          const words = l.message.split(/\s+/);
          const lines: string[] = [];
          let current = "";
          const maxLineW = halfW * 1.48;
          for (const wItem of words) {
            const candidate = current ? `${current} ${wItem}` : wItem;
            if (ctx.measureText(candidate).width > maxLineW && current) {
              lines.push(current);
              current = wItem;
            } else {
              current = candidate;
            }
          }
          if (current) lines.push(current);
          const shownLines = lines.slice(0, 3);
          const lineH = 15;
          const startY = -((shownLines.length - 1) * lineH) / 2 - 4;
          shownLines.forEach((line, li) => {
            ctx.fillText(line, 0, startY + li * lineH);
          });
        }

        ctx.restore();

        if (l.y < -50) lanterns.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      // Helium Birthday Balloons
      const balloons = balloonsRef.current;
      balloons.sort((a, b) => a.scale - b.scale);
      for (let i = balloons.length - 1; i >= 0; i--) {
        const b = balloons[i];
        b.y += b.vy;
        b.swayPhase += 0.024;
        const drawX = b.x + Math.sin(b.swayPhase) * b.swayAmp;

        ctx.save();
        ctx.translate(drawX, b.y);
        ctx.scale(b.scale, b.scale);

        const topFade = b.y < 150 ? Math.max(0, (b.y + 40) / 190) : 1;
        const baseAlpha = (b.tier === "small" ? 0.74 : 0.97) * topFade;
        ctx.globalAlpha = baseAlpha;

        const isLabeled = Boolean(b.line1);
        const rx = isLabeled ? 46 : 26;
        const ry = isLabeled ? 54 : 32;

        const auraR = isLabeled ? 92 : 52;
        const auraGrad = ctx.createRadialGradient(0, -4, 4, 0, -4, auraR);
        auraGrad.addColorStop(0, b.glowColor);
        auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, -4, auraR, 0, Math.PI * 2);
        ctx.fill();

        const swayOffset = Math.sin(b.swayPhase * 1.3) * 11;
        ctx.strokeStyle = "rgba(255, 240, 210, 0.7)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(0, ry + 5);
        ctx.bezierCurveTo(
          swayOffset,
          ry + 24,
          -swayOffset * 0.85,
          ry + 44,
          swayOffset * 0.45,
          ry + 68
        );
        ctx.stroke();

        const bodyGrad = ctx.createRadialGradient(-rx * 0.34, -ry * 0.36, 3, 0, 0, ry * 1.15);
        bodyGrad.addColorStop(0, b.colorTop);
        bodyGrad.addColorStop(0.5, b.colorMid);
        bodyGrad.addColorStop(1, b.colorEdge);
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = "rgba(255, 250, 235, 0.42)";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(0, -ry);
        ctx.bezierCurveTo(rx * 1.12, -ry, rx * 1.1, ry * 0.25, 0, ry);
        ctx.bezierCurveTo(-rx * 1.1, ry * 0.25, -rx * 1.12, -ry, 0, -ry);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
        ctx.lineWidth = isLabeled ? 3.2 : 2.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(-rx * 0.32, -ry * 0.24, rx * 0.46, Math.PI * 1.08, Math.PI * 1.46);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = b.colorEdge;
        ctx.beginPath();
        ctx.moveTo(-4, ry + 5);
        ctx.lineTo(4, ry + 5);
        ctx.lineTo(0, ry - 1);
        ctx.closePath();
        ctx.fill();

        if (b.line1) {
          ctx.fillStyle = "#3f1706";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = 'italic 700 11.5px "Cormorant Garamond", Georgia, serif';
          if (b.line2) {
            ctx.fillText(b.line1, 0, -11);
            ctx.font = '700 15px "Playfair Display", Georgia, serif';
            ctx.fillText(b.line2, 0, 9);
          } else {
            ctx.fillText(b.line1, 0, -2);
          }
        }

        ctx.restore();

        if (b.y < -140) balloons.splice(i, 1);
      }
      ctx.globalAlpha = 1;

      // Fireworks
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.085;

        for (let t = 0; t < r.trail.length - 1; t++) {
          const p0 = r.trail[t];
          const p1 = r.trail[t + 1];
          const frac = (t + 1) / r.trail.length;
          ctx.strokeStyle = r.color;
          ctx.globalAlpha = frac * 0.65;
          ctx.lineWidth = frac * 2.6;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }

        ctx.globalAlpha = 0.95;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.destY || r.vy >= 0) {
          explode(r.x, r.y, r.color, r.style);
          soundEngine.playFireworkBurst(r.style === "heart");
          rockets.splice(i, 1);
        }
      }

      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.alpha -= p.decay;
        p.phase += 0.25;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const shimmer = p.twinkle && p.alpha < 0.5 ? 0.55 + Math.sin(p.phase) * 0.45 : 1;
        const effectiveAlpha = Math.max(0, Math.min(1, p.alpha * shimmer));

        ctx.globalAlpha = effectiveAlpha * 0.72;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.95;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.globalAlpha = effectiveAlpha * 0.26;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = effectiveAlpha;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} id="sky-canvas" />;
});
