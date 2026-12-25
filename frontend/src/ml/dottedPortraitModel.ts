import {
  FaceDetector,
  FilesetResolver,
  ImageSegmenter,
  type Detection
} from "@mediapipe/tasks-vision";
import type { DotDensity, DotPalette } from "../types/gift";

export interface DotParticle {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  isFace: boolean;
}

export interface DottedProjectionResult {
  particles: DotParticle[];
  engine: "mediapipe-ml" | "edge-saliency" | "celestial-demo" | "moon-of-heart";
  faceDetected: boolean;
}

const WASM_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm";
const SEGMENTER_MODEL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite";
const FACE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";

let visionPromise: Promise<{
  segmenter: ImageSegmenter | null;
  faceDetector: FaceDetector | null;
}> | null = null;

async function getVisionModels() {
  if (!visionPromise) {
    visionPromise = (async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_CDN);
        const [segmenter, faceDetector] = await Promise.all([
          ImageSegmenter.createFromOptions(vision, {
            baseOptions: { modelAssetPath: SEGMENTER_MODEL, delegate: "CPU" },
            runningMode: "IMAGE",
            outputConfidenceMasks: true,
            outputCategoryMask: false
          }).catch(() => null),
          FaceDetector.createFromOptions(vision, {
            baseOptions: { modelAssetPath: FACE_MODEL, delegate: "CPU" },
            runningMode: "IMAGE",
            minDetectionConfidence: 0.4
          }).catch(() => null)
        ]);
        return { segmenter, faceDetector };
      } catch {
        return { segmenter: null, faceDetector: null };
      }
    })();
  }
  return visionPromise;
}

function parseFocusRatio(photoFocus: string): { fx: number; fy: number } {
  const tokens = photoFocus.toLowerCase().trim().split(/\s+/);
  const parseToken = (tok: string | undefined, fallback: number): number => {
    if (!tok) return fallback;
    if (tok === "left" || tok === "top") return 0.12;
    if (tok === "right" || tok === "bottom") return 0.85;
    if (tok === "center") return 0.5;
    const pct = /^(\d+(?:\.\d+)?)%$/.exec(tok);
    if (pct) return Math.max(0, Math.min(1, Number(pct[1]) / 100));
    return fallback;
  };
  const fx = parseToken(tokens[0], 0.5);
  const fy = parseToken(tokens[1] ?? tokens[0], 0.5);
  return { fx, fy };
}

function pickDotColor(
  r: number,
  g: number,
  b: number,
  lum: number,
  isFace: boolean,
  palette: DotPalette
): string {
  if (palette === "true-color-glow") {
    const boost = isFace ? 1.18 : 1.08;
    const nr = Math.min(255, Math.round(r * boost + lum * 28));
    const ng = Math.min(255, Math.round(g * boost + lum * 24));
    const nb = Math.min(255, Math.round(b * boost + lum * 22));
    return `rgb(${nr}, ${ng}, ${nb})`;
  }
  if (palette === "rose-constellation") {
    if (lum > 0.72) return isFace ? "#fff3f7" : "#ffe6ef";
    if (lum > 0.46) return "#ffb8cc";
    if (lum > 0.26) return "#f7d794";
    return "#d989a7";
  }
  if (lum > 0.76) return isFace ? "#fff9ef" : "#fff1d6";
  if (lum > 0.5) return "#f4d08b";
  if (lum > 0.28) return "#f2a7b8";
  return "#c99b68";
}

function computeSobelEdges(gray: Float32Array, w: number, h: number): Float32Array {
  const edges = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx =
        -gray[i - w - 1] +
        gray[i - w + 1] -
        2 * gray[i - 1] +
        2 * gray[i + 1] -
        gray[i + w - 1] +
        gray[i + w + 1];
      const gy =
        -gray[i - w - 1] -
        2 * gray[i - w] -
        gray[i - w + 1] +
        gray[i + w - 1] +
        2 * gray[i + w] +
        gray[i + w + 1];
      edges[i] = Math.min(1, Math.hypot(gx, gy) * 0.55);
    }
  }
  return edges;
}

export function generateCelestialDemoDots(
  canvasWidth: number,
  canvasHeight: number,
  palette: DotPalette
): DottedProjectionResult {
  const particles: DotParticle[] = [];
  const cx = canvasWidth * 0.5;
  const cy = canvasHeight * 0.46;
  const scale = Math.min(canvasWidth, canvasHeight);

  for (let i = 0; i < 650; i++) {
    const angle = (Math.random() * 1.45 - 0.72) * Math.PI;
    const outerR = scale * 0.27;
    const thickness = (Math.cos(angle * 1.1) * 0.5 + 0.5) * scale * 0.085;
    const r = outerR - Math.random() * thickness;
    const tx = cx + Math.cos(angle + 0.35) * r - scale * 0.03;
    const ty = cy + Math.sin(angle + 0.35) * r;
    const lum = 0.5 + Math.random() * 0.5;
    particles.push({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      targetX: tx,
      targetY: ty,
      vx: 0,
      vy: 0,
      radius: 1.1 + Math.random() * 1.7,
      color: pickDotColor(244, 208, 139, lum, true, palette),
      alpha: 0.65 + Math.random() * 0.35,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.03,
      isFace: true
    });
  }

  for (let i = 0; i < 520; i++) {
    const t = Math.random() * Math.PI * 2;
    const fill = 0.78 + Math.random() * 0.25;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    const s = scale * 0.0068 * fill;
    const tx = cx + hx * s + scale * 0.035;
    const ty = cy + hy * s + scale * 0.02;
    particles.push({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      targetX: tx,
      targetY: ty,
      vx: 0,
      vy: 0,
      radius: 1.0 + Math.random() * 1.6,
      color: pickDotColor(242, 167, 184, 0.62, false, palette),
      alpha: 0.55 + Math.random() * 0.4,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.025 + Math.random() * 0.03,
      isFace: false
    });
  }

  for (let i = 0; i < 180; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = scale * (0.28 + Math.random() * 0.2);
    particles.push({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      targetX: cx + Math.cos(a) * r,
      targetY: cy + Math.sin(a) * r,
      vx: 0,
      vy: 0,
      radius: 0.8 + Math.random() * 1.1,
      color: "#fff4e0",
      alpha: 0.2 + Math.random() * 0.45,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.015 + Math.random() * 0.02,
      isFace: false
    });
  }

  return {
    particles,
    engine: "celestial-demo",
    faceDetected: false
  };
}

export function generateHeartMoonCradleDots(
  canvasWidth: number,
  canvasHeight: number,
  palette: DotPalette,
  hasPhoto: boolean
): DottedProjectionResult {
  if (!hasPhoto) {
    return generateCelestialDemoDots(canvasWidth, canvasHeight, palette);
  }

  const particles: DotParticle[] = [];
  const cx = canvasWidth * 0.5;
  const medallionCy = canvasHeight * 0.56;
  const medallionR = canvasWidth * 0.195;
  const heartCy = canvasHeight * 0.455;
  const scale = Math.min(canvasWidth, canvasHeight);

  const pushOutsideMedallion = (tx: number, ty: number, minPad = 10): [number, number] => {
    const dx = tx - cx;
    const dy = ty - medallionCy;
    const dist = Math.hypot(dx, dy);
    const minR = medallionR + minPad;
    if (dist < minR) {
      const ang = dist > 0.001 ? Math.atan2(dy, dx) : -Math.PI / 2;
      return [cx + Math.cos(ang) * minR, medallionCy + Math.sin(ang) * minR];
    }
    return [tx, ty];
  };

  for (let i = 0; i < 620; i++) {
    const t = (Math.PI * 2 * i) / 620 + (Math.random() - 0.5) * 0.025;
    const thickness = 0.96 + Math.random() * 0.08;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    const s = canvasWidth * 0.0272 * thickness;
    const [tx, ty] = pushOutsideMedallion(cx + hx * s, heartCy + hy * s, 9);
    particles.push({
      x: cx + (Math.random() - 0.5) * canvasWidth * 0.9,
      y: medallionCy + (Math.random() - 0.5) * canvasHeight * 0.9,
      targetX: tx,
      targetY: ty,
      vx: 0,
      vy: 0,
      radius: 0.9 + Math.random() * 1.35,
      color: pickDotColor(242, 167, 184, 0.68 + Math.random() * 0.28, i % 5 === 0, palette),
      alpha: 0.62 + Math.random() * 0.35,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.024 + Math.random() * 0.03,
      isFace: i % 4 === 0
    });
  }

  for (let i = 0; i < 420; i++) {
    const u = Math.random();
    const angle = -0.32 * Math.PI + u * 1.08 * Math.PI;
    const innerR = medallionR + canvasWidth * 0.032;
    const crescentWidth = Math.pow(Math.sin(u * Math.PI), 0.78) * canvasWidth * 0.072;
    const r = innerR + Math.random() * crescentWidth;
    const tx = cx + Math.cos(angle) * r;
    const ty = medallionCy + Math.sin(angle) * r;
    particles.push({
      x: cx + (Math.random() - 0.5) * canvasWidth,
      y: medallionCy + (Math.random() - 0.5) * canvasHeight,
      targetX: tx,
      targetY: ty,
      vx: 0,
      vy: 0,
      radius: 0.95 + Math.random() * 1.5,
      color: pickDotColor(244, 208, 139, 0.8 + Math.random() * 0.2, true, palette),
      alpha: 0.72 + Math.random() * 0.28,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.035,
      isFace: true
    });
  }

  for (let i = 0; i < 190; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = medallionR + scale * (0.06 + Math.random() * 0.26);
    const tx = Math.max(12, Math.min(canvasWidth - 12, cx + Math.cos(a) * r));
    const ty = Math.max(46, Math.min(canvasHeight - 14, medallionCy + Math.sin(a) * r));
    particles.push({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      targetX: tx,
      targetY: ty,
      vx: 0,
      vy: 0,
      radius: 0.75 + Math.random() * 1.1,
      color: i % 3 === 0 ? "#ffb8cc" : "#fff5e1",
      alpha: 0.25 + Math.random() * 0.5,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.018 + Math.random() * 0.028,
      isFace: false
    });
  }

  return {
    particles,
    engine: "moon-of-heart",
    faceDetected: true
  };
}

export async function projectPhotoToDots(
  imageSrc: string,
  canvasWidth: number,
  canvasHeight: number,
  options: {
    density: DotDensity;
    dotLevel?: number;
    palette: DotPalette;
    photoFocus: string;
    useMlModel: boolean;
    blendHighlightOnly?: boolean;
  }
): Promise<DottedProjectionResult> {
  if (!imageSrc) {
    return generateCelestialDemoDots(canvasWidth, canvasHeight, options.palette);
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Image load failed"));
    el.src = imageSrc;
  });

  const sampleW = 340;
  const sampleH = Math.max(240, Math.round((canvasHeight / Math.max(1, canvasWidth)) * sampleW));
  const off = document.createElement("canvas");
  off.width = sampleW;
  off.height = sampleH;
  const offCtx = off.getContext("2d");
  if (!offCtx) {
    return generateCelestialDemoDots(canvasWidth, canvasHeight, options.palette);
  }

  const imgRatio = img.width / img.height;
  const targetRatio = sampleW / sampleH;
  const { fx, fy } = parseFocusRatio(options.photoFocus);

  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) * fx;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) * fy;
  }
  offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sampleW, sampleH);

  const imageData = offCtx.getImageData(0, 0, sampleW, sampleH);
  const pixels = imageData.data;
  const gray = new Float32Array(sampleW * sampleH);
  for (let i = 0; i < sampleW * sampleH; i++) {
    const p = i * 4;
    gray[i] = (0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2]) / 255;
  }
  const edges = computeSobelEdges(gray, sampleW, sampleH);

  let fgMask: Float32Array | null = null;
  let faceDetections: Detection[] = [];
  let usedMl = false;

  if (options.useMlModel) {
    try {
      const { segmenter, faceDetector } = await getVisionModels();
      if (faceDetector) {
        const res = faceDetector.detect(off);
        faceDetections = res.detections || [];
      }
      if (segmenter) {
        const seg = segmenter.segment(off);
        const masks = seg.confidenceMasks;
        if (masks && masks.length > 0) {
          const labels = segmenter.getLabels();
          const personIdx = labels.findIndex((l) => /person|selfie|foreground/i.test(l));
          const chosenMask =
            personIdx >= 0 && masks[personIdx]
              ? masks[personIdx]
              : masks[masks.length - 1];
          const rawMask = chosenMask.getAsFloat32Array();
          if (rawMask && rawMask.length === sampleW * sampleH) {
            const cornerAvg =
              (rawMask[5 * sampleW + 5] +
                rawMask[5 * sampleW + (sampleW - 6)] +
                rawMask[(sampleH - 6) * sampleW + 5]) /
              3;
            const centerAvg =
              rawMask[Math.floor(sampleH * 0.45) * sampleW + Math.floor(sampleW * 0.5)];
            const invert = personIdx < 0 && cornerAvg > centerAvg + 0.15;
            fgMask = new Float32Array(rawMask.length);
            for (let i = 0; i < rawMask.length; i++) {
              fgMask[i] = invert ? 1 - rawMask[i] : rawMask[i];
            }
            usedMl = true;
          }
          seg.close();
        }
      }
      if (faceDetections.length > 0) usedMl = true;
    } catch {
      // Fallback cleanly to edge-saliency mode
    }
  }

  let faceCx = sampleW * 0.5;
  let faceCy = sampleH * 0.36;
  let faceRx = sampleW * 0.24;
  let faceRy = sampleH * 0.24;
  const hasFace = faceDetections.length > 0 && Boolean(faceDetections[0].boundingBox);

  if (hasFace && faceDetections[0].boundingBox) {
    const bb = faceDetections[0].boundingBox;
    faceCx = bb.originX + bb.width * 0.5;
    faceCy = bb.originY + bb.height * 0.5;
    faceRx = Math.max(24, bb.width * 0.62);
    faceRy = Math.max(28, bb.height * 0.68);
  }

  const keypoints = (hasFace ? faceDetections[0].keypoints : undefined) || [];

  const level =
    typeof options.dotLevel === "number"
      ? Math.max(1, Math.min(5, Math.round(options.dotLevel)))
      : options.density === "fine"
      ? 4
      : options.density === "balanced"
      ? 3
      : 2;
  const stepByLevel = [4.6, 3.8, 3.1, 2.5, 2.0];
  const baseStep = stepByLevel[level - 1];
  const step = options.blendHighlightOnly ? baseStep * 1.45 : baseStep;
  const rowStep = step * 0.88;
  const particles: DotParticle[] = [];
  const scaleX = canvasWidth / sampleW;
  const scaleY = canvasHeight / sampleH;
  const cellPx = step * scaleX;

  let rowIdx = 0;
  for (let syPos = 2; syPos < sampleH - 2; syPos += rowStep, rowIdx++) {
    const rowOffset = rowIdx % 2 === 1 ? step * 0.5 : 0;
    for (let sxPos = 2 + rowOffset; sxPos < sampleW - 2; sxPos += step) {
      const jx = Math.min(
        sampleW - 2,
        Math.max(1, Math.round(sxPos + (Math.random() - 0.5) * step * 0.22))
      );
      const jy = Math.min(
        sampleH - 2,
        Math.max(1, Math.round(syPos + (Math.random() - 0.5) * rowStep * 0.22))
      );
      const idx = jy * sampleW + jx;

      const lum = gray[idx];
      const edge = edges[idx];
      const p = idx * 4;
      const r = pixels[p];
      const g = pixels[p + 1];
      const b = pixels[p + 2];
      const chromaPeak = Math.max(r, g, b) / 255;
      const energy = lum * 0.68 + chromaPeak * 0.32;

      const dxFace = (jx - faceCx) / faceRx;
      const dyFace = (jy - faceCy) / faceRy;
      const faceDist = Math.hypot(dxFace, dyFace);
      const inFace = hasFace ? faceDist < 1.08 : faceDist < 0.82;

      let nearKeypoint = false;
      for (const kp of keypoints) {
        const kx = kp.x * sampleW;
        const ky = kp.y * sampleH;
        if (Math.hypot(jx - kx, jy - ky) < faceRx * 0.24) {
          nearKeypoint = true;
          break;
        }
      }

      const fgConf = fgMask
        ? fgMask[idx]
        : Math.max(
            0.15,
            1 - Math.hypot((jx / sampleW - 0.5) * 1.15, (jy / sampleH - 0.45) * 1.05)
          );

      if (options.blendHighlightOnly) {
        const shimmerWeight = edge * 0.95 + (energy > 0.64 ? (energy - 0.48) * 0.65 : 0);
        if (shimmerWeight < 0.24 || fgConf < 0.25) continue;
        if (Math.random() > Math.min(0.75, shimmerWeight)) continue;
      } else {
        if (fgMask && fgConf < 0.24 && !inFace) {
          if (Math.random() > 0.015 || energy < 0.42) continue;
        }
        const minThreshold = inFace ? 0.14 : 0.11;
        if (energy < minThreshold && edge < 0.22) continue;
      }

      const maxRadius = Math.max(0.75, cellPx * 0.46);
      const normalizedTone = Math.max(0, Math.min(1, (energy - 0.1) / 0.88));
      const radius = options.blendHighlightOnly
        ? Math.min(1.5, 0.65 + edge * 0.9 + energy * 0.35)
        : Math.max(0.32, maxRadius * (0.24 + Math.pow(normalizedTone, 0.88) * 0.76));

      const targetX = (sxPos + (Math.random() - 0.5) * step * 0.18) * scaleX;
      const targetY = (syPos + (Math.random() - 0.5) * rowStep * 0.18) * scaleY;

      particles.push({
        x: canvasWidth * 0.5 + (Math.random() - 0.5) * canvasWidth * 0.9,
        y: canvasHeight * 0.5 + (Math.random() - 0.5) * canvasHeight * 0.9,
        targetX,
        targetY,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        radius,
        color: pickDotColor(r, g, b, energy, inFace || nearKeypoint, options.palette),
        alpha: options.blendHighlightOnly
          ? Math.min(0.82, 0.32 + edge * 0.55)
          : Math.min(0.98, 0.34 + normalizedTone * 0.62 + (inFace ? 0.08 : 0)),
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.015 + Math.random() * 0.024,
        isFace: inFace
      });
    }
  }

  return {
    particles,
    engine: usedMl ? "mediapipe-ml" : "edge-saliency",
    faceDetected: hasFace
  };
}
