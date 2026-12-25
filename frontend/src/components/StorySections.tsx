import { useState } from "react";
import type { BirthdayTributeItem, ReasonCardItem, TributeArtType } from "../types/gift";

interface LoveLetterProps {
  herName: string;
  yourName: string;
  senderName: string;
  heading: string;
  body: string;
  closing: string;
}

export function LoveLetterSection({
  herName,
  yourName,
  senderName,
  heading,
  body,
  closing
}: LoveLetterProps) {
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="love-letter" className="reveal">
      <div className="section-head">
        <div className="section-eyebrow">Birthday Note</div>
        <h2 className="section-title">{heading}</h2>
        <div className="section-divider" />
      </div>

      <article className="letter-card">
        <div className="letter-salutation">
          Dearest
          <span className="letter-recipient-name">{herName},</span>
        </div>
        <div className="letter-body">
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
        <div className="letter-signoff">
          <div className="letter-signoff-label">{closing}</div>
          <div className="letter-signature">{yourName}</div>
          <div className="letter-sender-name">{senderName}</div>
        </div>
      </article>
    </section>
  );
}

const ROMANS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

interface ReasonsSectionProps {
  herName: string;
  reasons: ReasonCardItem[];
  onCardReveal: (x: number, y: number) => void;
}

export function ReasonsSection({ herName, reasons, onCardReveal }: ReasonsSectionProps) {
  const [revealedSet, setRevealedSet] = useState<Record<number, boolean>>({});

  const handleToggle = (idx: number, e: React.MouseEvent<HTMLDivElement>) => {
    const next = !revealedSet[idx];
    setRevealedSet((prev) => ({ ...prev, [idx]: next }));
    if (next) {
      const rect = e.currentTarget.getBoundingClientRect();
      onCardReveal(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  };

  return (
    <section id="reasons-section" className="reveal">
      <div className="section-head">
        <div className="section-eyebrow">Tap Each Birthday Keepsake</div>
        <h2 className="section-title">Celebrating Everything That Makes You, {herName}</h2>
        <div className="section-divider" />
      </div>
      <div className="reasons-grid">
        {reasons.map((item, idx) => {
          const isOpen = Boolean(revealedSet[idx]);
          return (
            <div
              key={idx}
              className={`reason-card ${isOpen ? "revealed" : ""}`}
              onClick={(e) => handleToggle(idx, e)}
            >
              <div>
                <div className="reason-num">{ROMANS[idx] ?? idx + 1}</div>
                <h3 className="reason-title">{item.title}</h3>
              </div>
              <div>
                {!isOpen ? (
                  <div className="reason-hint">✨ Tap to unwrap</div>
                ) : (
                  <p className="reason-text">{item.text}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ==========================================================
   CELESTIAL BIRTHDAY TRIBUTE TRIPTYCH (NO REPEATED PHOTOS)
   ========================================================== */
function TributeArtwork({ artType }: { artType: TributeArtType }) {
  if (artType === "birthday-crown") {
    return (
      <svg className="tribute-svg" viewBox="0 0 220 220" aria-hidden="true">
        <defs>
          <radialGradient id="crownHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(248, 202, 114, 0.45)" />
            <stop offset="65%" stopColor="rgba(255, 138, 168, 0.14)" />
            <stop offset="100%" stopColor="rgba(255, 138, 168, 0)" />
          </radialGradient>
          <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff4d2" />
            <stop offset="50%" stopColor="#f8ca72" />
            <stop offset="100%" stopColor="#ff8aa8" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r="95" fill="url(#crownHalo)" />
        <circle
          cx="110"
          cy="110"
          r="76"
          fill="none"
          stroke="url(#goldStroke)"
          strokeWidth="1.2"
          strokeDasharray="3 6"
          className="tribute-orbit-ring"
        />
        <circle
          cx="110"
          cy="110"
          r="58"
          fill="none"
          stroke="rgba(248, 202, 114, 0.35)"
          strokeWidth="1"
        />
        {/* Crown Silhouette */}
        <path
          d="M66 132 L58 84 L86 104 L110 66 L134 104 L162 84 L154 132 Z"
          fill="rgba(248, 202, 114, 0.16)"
          stroke="url(#goldStroke)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <rect
          x="66"
          y="136"
          width="88"
          height="9"
          rx="4.5"
          fill="rgba(255, 138, 168, 0.3)"
          stroke="url(#goldStroke)"
          strokeWidth="1.5"
        />
        {/* Crown Jewels & North Star */}
        <circle cx="110" cy="56" r="4.5" fill="#fff6db" />
        <circle cx="58" cy="76" r="3.2" fill="#ff9ebc" />
        <circle cx="162" cy="76" r="3.2" fill="#ff9ebc" />
        <circle cx="110" cy="114" r="5" fill="#f8ca72" />
        <path
          d="M110 156 L113 165 L122 168 L113 171 L110 180 L107 171 L98 168 L107 165 Z"
          fill="#fff3cc"
        />
        <circle cx="42" cy="54" r="2" fill="#ffe6a7" />
        <circle cx="180" cy="60" r="2.2" fill="#ff9ebc" />
        <circle cx="46" cy="162" r="2" fill="#ff9ebc" />
        <circle cx="176" cy="164" r="1.8" fill="#ffe6a7" />
      </svg>
    );
  }

  if (artType === "moon-stars") {
    return (
      <svg className="tribute-svg" viewBox="0 0 220 220" aria-hidden="true">
        <defs>
          <radialGradient id="moonGlow" cx="45%" cy="48%" r="52%">
            <stop offset="0%" stopColor="rgba(248, 202, 114, 0.38)" />
            <stop offset="100%" stopColor="rgba(248, 202, 114, 0)" />
          </radialGradient>
        </defs>
        <circle cx="110" cy="110" r="90" fill="url(#moonGlow)" />
        <circle
          cx="110"
          cy="110"
          r="72"
          fill="none"
          stroke="rgba(248, 202, 114, 0.28)"
          strokeWidth="1"
          strokeDasharray="2 7"
          className="tribute-orbit-ring"
        />
        {/* Crescent Moon */}
        <path
          d="M126 60 A48 48 0 1 0 160 144 A36 36 0 1 1 126 60 Z"
          fill="rgba(248, 202, 114, 0.24)"
          stroke="#f8ca72"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Constellation Stars & Lines */}
        <path
          d="M122 86 L142 74 L158 94 L144 114"
          fill="none"
          stroke="rgba(255, 226, 170, 0.45)"
          strokeWidth="1.1"
        />
        <path
          d="M142 64 L144.5 71 L151.5 73.5 L144.5 76 L142 83 L139.5 76 L132.5 73.5 L139.5 71 Z"
          fill="#fff6db"
        />
        <circle cx="122" cy="86" r="2.8" fill="#ff9ebc" />
        <circle cx="158" cy="94" r="3" fill="#ffe6a7" />
        <circle cx="144" cy="114" r="2.4" fill="#fff6db" />
        <circle cx="62" cy="64" r="2" fill="#ffe6a7" />
        <circle cx="52" cy="144" r="2.2" fill="#ff9ebc" />
        <circle cx="168" cy="158" r="2" fill="#ffe6a7" />
      </svg>
    );
  }

  // celestial-bloom
  return (
    <svg className="tribute-svg" viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <radialGradient id="bloomGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255, 138, 168, 0.36)" />
          <stop offset="100%" stopColor="rgba(255, 138, 168, 0)" />
        </radialGradient>
      </defs>
      <circle cx="110" cy="110" r="90" fill="url(#bloomGlow)" />
      <circle
        cx="110"
        cy="110"
        r="72"
        fill="none"
        stroke="rgba(255, 158, 188, 0.3)"
        strokeWidth="1"
        strokeDasharray="3 6"
        className="tribute-orbit-ring"
      />
      {/* Stylized Rose-Gold Lotus / Star Blossom */}
      <path
        d="M110 56 C126 82, 126 116, 110 146 C94 116, 94 82, 110 56 Z"
        fill="rgba(255, 158, 188, 0.24)"
        stroke="#ff9ebc"
        strokeWidth="2"
      />
      <path
        d="M110 146 C82 132, 66 106, 70 76 C92 86, 104 112, 110 146 Z"
        fill="rgba(248, 202, 114, 0.16)"
        stroke="#f8ca72"
        strokeWidth="1.8"
      />
      <path
        d="M110 146 C138 132, 154 106, 150 76 C128 86, 116 112, 110 146 Z"
        fill="rgba(248, 202, 114, 0.16)"
        stroke="#f8ca72"
        strokeWidth="1.8"
      />
      <path
        d="M110 146 C76 144, 54 126, 48 100 C72 104, 94 120, 110 146 Z"
        fill="rgba(255, 158, 188, 0.12)"
        stroke="rgba(255, 184, 206, 0.7)"
        strokeWidth="1.4"
      />
      <path
        d="M110 146 C144 144, 166 126, 172 100 C148 104, 126 120, 110 146 Z"
        fill="rgba(255, 158, 188, 0.12)"
        stroke="rgba(255, 184, 206, 0.7)"
        strokeWidth="1.4"
      />
      <circle cx="110" cy="158" r="3.5" fill="#fff6db" />
      <circle cx="60" cy="64" r="2.2" fill="#ffe6a7" />
      <circle cx="162" cy="64" r="2.2" fill="#ff9ebc" />
      <circle cx="110" cy="44" r="2.6" fill="#fff6db" />
    </svg>
  );
}

interface BirthdayTributeSectionProps {
  tributes: BirthdayTributeItem[];
  onTributeTap: (x: number, y: number) => void;
}

export function BirthdayTributeSection({
  tributes,
  onTributeTap
}: BirthdayTributeSectionProps) {
  const [activeSet, setActiveSet] = useState<Record<number, boolean>>({});

  const handleCardClick = (idx: number, e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onTributeTap(rect.left + rect.width / 2, rect.top + rect.height / 2);
    setActiveSet((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <section id="tributes-section" className="reveal">
      <div className="section-head">
        <div className="section-eyebrow">Written In The Stars</div>
        <h2 className="section-title">Three Blessings For Your Year Ahead</h2>
        <div className="section-divider" />
      </div>
      <div className="triptych-stage">
        <div className="triptych-connect-line" />
        <div className="gallery-grid triptych-grid">
          {tributes.map((item, idx) => {
            const isFeatured = Boolean(item.featured) || (tributes.length === 3 && idx === 1);
            const isLit = Boolean(activeSet[idx]);
            return (
              <div
                key={idx}
                className={`polaroid-card triptych-card tribute-card ${
                  isFeatured ? "featured-together" : ""
                } ${isLit ? "tribute-lit" : ""}`}
                onClick={(e) => handleCardClick(idx, e)}
              >
                {item.badge && <div className="together-badge">{item.badge}</div>}
                <div className="polaroid-media triptych-media tribute-art-frame">
                  <TributeArtwork artType={item.artType} />
                  <div className="tribute-tap-pill">
                    {isLit ? "✨ Blessing Lit" : "✨ Tap for Sparkle"}
                  </div>
                </div>
                <div className="polaroid-meta">
                  <div className="polaroid-date">{item.eyebrow}</div>
                  <div className="tribute-card-title">{item.title}</div>
                  <div className="polaroid-caption">
                    {isLit ? item.wishNote : item.caption}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface WishLanternProps {
  herName: string;
  onSendLantern: (wish: string) => void;
}

export function WishLanternSection({ herName, onSendLantern }: WishLanternProps) {
  const [wishInput, setWishInput] = useState("");
  const [toast, setToast] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishInput.trim();
    onSendLantern(trimmed);
    setToast(
      trimmed
        ? `✨ "${trimmed}" — floating into the 28 Dec sky for ${herName}.`
        : `✨ Your silent birthday wish is floating into the starlit sky.`
    );
    setWishInput("");
  };

  return (
    <section id="wish-section" className="reveal">
      <div className="wish-box">
        <div className="section-eyebrow">Birthday Sky Lantern</div>
        <h2 className="section-title">Send A Birthday Wish To The Sky</h2>
        <p>
          Write a special wish for your year ahead (or send a silent wish from your heart) and watch a glowing silk lantern carry it up into the stars.
        </p>
        <form className="wish-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="wish-input"
            value={wishInput}
            onChange={(e) => setWishInput(e.target.value)}
            placeholder="Write a birthday wish..."
            maxLength={90}
          />
          <button type="submit" className="btn-primary">
            🏮 Release Lantern
          </button>
        </form>
        <div className="wish-toast">{toast}</div>
      </div>
    </section>
  );
}
