export type ThemePreset =
  | "candlelight"
  | "midnight"
  | "rose"
  | "aurora"
  | "velvet"
  | "lavender";

export type FontPreset = "editorial" | "romance" | "poetic";
export type HeroLayout = "split" | "centered";
export type SurfaceStyle = "glass" | "velvet" | "silk";
export type FireworkMode = "mixed" | "hearts" | "gold";
export type FrameStyle = "arch" | "polaroid" | "circle";
export type PortraitMode = "dotted" | "blend" | "photo" | "moon";
export type DotDensity = "fine" | "balanced" | "dreamy";
export type DotPalette = "starlight-gold" | "rose-constellation" | "true-color-glow";

export type SongId = "birthday" | "khat" | "suspense";

export interface MusicConfig {
  defaultSong: SongId;
  customAudioUrl?: string;
  customAudioTitle?: string;
}

export interface DottedProjectionSettings {
  mode: PortraitMode;
  density: DotDensity;
  dotLevel: number;
  palette: DotPalette;
  useMlModel: boolean;
  interactiveRipple: boolean;
  photoOpacityInBlend: number;
}

export interface SectionVisibility {
  countdown: boolean;
  cake: boolean;
  letter: boolean;
  reasons: boolean;
  tributes: boolean;
  wish: boolean;
}

export interface DesignConfig {
  theme: ThemePreset;
  customAccent: string;
  customAccent2: string;
  fontStyle: FontPreset;
  heroLayout: HeroLayout;
  surfaceStyle: SurfaceStyle;
  fireworkMode: FireworkMode;
  floatingPetals: boolean;
  showEnvelope: boolean;
  sections: SectionVisibility;
}

export interface CakeConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  candleCount: number;
  wishSecretTitle: string;
  wishSecretMessage: string;
}

export interface ReasonCardItem {
  title: string;
  text: string;
}

export interface TeaseStepItem {
  message: string;
  buttonLabel: string;
  negativeLabel: string;
}

export interface NegativeConvinceStep {
  message: string;
  acceptLabel: string;
  rejectLabel: string;
}

export interface PleaStageConfig {
  message: string;
  acceptLabel: string;
  rejectLabel: string;
  rejectTeaseNote: string;
}

export interface TeaseGateConfig {
  enabled: boolean;
  promptTitle: string;
  steps: TeaseStepItem[];
  negativeSteps: NegativeConvinceStep[];
  pleaStage: PleaStageConfig;
  caughtYouTitle: string;
  caughtYouMessage: string;
}

export type TributeArtType = "moon-stars" | "birthday-crown" | "celestial-bloom";

export interface BirthdayTributeItem {
  artType: TributeArtType;
  badge?: string;
  eyebrow: string;
  title: string;
  caption: string;
  wishNote: string;
  featured?: boolean;
}

export interface GiftConfig {
  configRevision: number;
  herName: string;
  yourName: string;
  senderName: string;
  birthdayDateLabel: string;
  targetDate: string;
  heroEyebrow: string;
  heroTitlePrefix: string;
  heroSubtitle: string;
  heroPhoto: string;
  alternatePhotos: string[];
  frameStyle: FrameStyle;
  photoFocus: string;
  portraitCaption: string;
  dotted: DottedProjectionSettings;
  music?: MusicConfig;
  design: DesignConfig;
  cake: CakeConfig;
  teaseGate: TeaseGateConfig;
  letterHeading: string;
  letterBody: string;
  letterClosing: string;
  reasons: ReasonCardItem[];
  tributes: BirthdayTributeItem[];
}
