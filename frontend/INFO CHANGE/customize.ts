import nidhuPortrait from "./photos/nidhu-portrait.jpg";
import type { GiftConfig } from "../src/types/gift";

/**
 * ============================================================================
 *  CUSTOMIZE NIDHU'S BIRTHDAY CELEBRATION WEBSITE RIGHT HERE!
 *  Save this file (Ctrl + S) and the live website updates immediately.
 *
 *  To add more photos:
 *  1. Put your photos inside:  INFO CHANGE/photos/
 *  2. Import them at the top (e.g. `import pic2 from "./photos/pic2.jpg";`)
 *  3. Pass them to `alternatePhotos` or inside `memories` below!
 * ============================================================================
 */
export const SITE_CONFIG: GiftConfig = {
  configRevision: 1,

  // 1. BIRTHDAY STAR, YOUR NAME & 28 DEC 2026 COUNTDOWN
  herName: "Nidhu",
  yourName: "With All My Love",
  senderName: "Sohan",
  birthdayDateLabel: "28 Dec 2026",
  targetDate: "2026-12-28T00:00", // December 28, 2026 at midnight

  // 2. HERO & FEATURED STARLIGHT DOTTED PORTRAIT
  heroEyebrow: "28th December 2026 • Birthday Celebration",
  heroTitlePrefix: "Happy Birthday,",
  heroSubtitle:
    "The world got a whole lot brighter on December 28th. Today is all about celebrating your smile, your warmth, and every unforgettable memory still waiting for you.",
  heroPhoto: nidhuPortrait,
  alternatePhotos: [],
  frameStyle: "arch",
  photoFocus: "center 18%",
  portraitCaption: "Projected in starlight — celebrating you on 28th Dec 2026",

  // 3. DOTTED ML PROJECTION SETTINGS
  dotted: {
    mode: "dotted", // "dotted" | "blend" | "photo" | "moon"
    density: "fine",
    dotLevel: 5,
    palette: "true-color-glow", // "starlight-gold" | "rose-constellation" | "true-color-glow"
    useMlModel: true,
    interactiveRipple: true,
    photoOpacityInBlend: 0.68
  },

  // 3B. BACKGROUND MUSIC (HAPPY BIRTHDAY MUSIC BOX / KHAT INSTRUMENTAL)
  music: {
    defaultSong: "birthday", // "birthday" | "khat"
    customAudioUrl: "",
    customAudioTitle: ""
  },

  // 4. WEBSITE DESIGN, COLORS & EFFECTS
  design: {
    theme: "candlelight", // "candlelight" | "midnight" | "rose" | "aurora" | "velvet" | "lavender"
    customAccent: "",
    customAccent2: "",
    fontStyle: "editorial", // "editorial" | "romance" | "poetic"
    heroLayout: "split", // "split" | "centered"
    surfaceStyle: "glass", // "glass" | "velvet" | "silk"
    fireworkMode: "mixed", // "mixed" | "hearts" | "gold"
    floatingPetals: true,
    showEnvelope: true,
    sections: {
      countdown: true,
      cake: true,
      letter: true,
      reasons: true,
      tributes: true,
      wish: true
    }
  },

  // 5. INTERACTIVE BIRTHDAY CAKE & CANDLE WISH CEREMONY
  cake: {
    eyebrow: "Make A Birthday Wish",
    title: "Light Up & Blow Out Your Candles",
    subtitle:
      "Tap each flickering candle on your cake (or blow them all out at once) to seal your 28th December wish in golden stardust.",
    candleCount: 5,
    wishSecretTitle: "Your Birthday Wish Is Sealed in the Stars ✨",
    wishSecretMessage:
      "May this new year of your life bring effortless joy, peaceful mornings, loud laughter, and every dream your heart has been quietly wishing for. Happy Birthday, Nidhu! 🎂💖"
  },

  // 6. FLOATING SUSPENSEFUL SURPRISE GATE (BUILDS SUSPENSE BEFORE ENTERING)
  teaseGate: {
    enabled: true,
    promptTitle: "Ready For A Surprise,",
    steps: [
      {
        message: "I hid a little secret behind these stars just for you… ready to see what's waiting inside?",
        buttonLabel: "✨ Yes, I'm ready!",
        negativeLabel: "Hmm, wait… 👀"
      },
      {
        message: "Hold on — first promise you'll keep that gorgeous smile ready for what comes next? 😊",
        buttonLabel: "I promise, show me!",
        negativeLabel: "Not smiling yet 😒"
      },
      {
        message: "Careful… one step closer and there's no going back from this surprise 💓✨",
        buttonLabel: "Ooh, keep going!",
        negativeLabel: "Still suspicious 🤨"
      },
      {
        message: "Wait, is your heart beating a tiny bit faster right now? Don't peek yet! 🙈🌸",
        buttonLabel: "Stop teasing & open!",
        negativeLabel: "Convince me more 😌"
      },
      {
        message: "3… 2… 1… ready to step inside and unwrap what I made for you, Nidhu? 🎁✨",
        buttonLabel: "🚀 Yes, Reveal It!",
        negativeLabel: "Wait… no! 😜"
      }
    ],
    negativeSteps: [
      {
        message:
          "Wait… you can't walk away right before the best part! 🥺 Something special is waiting right behind this door ✨",
        acceptLabel: "Okay fine, curious now 🙂",
        rejectLabel: "Still hesitant 😒"
      },
      {
        message:
          "Look how hard this little starlight card is trying to get your attention… just one peek? 🌙💓",
        acceptLabel: "Aww… okay maybe 🥺",
        rejectLabel: "Try a little harder 🙄"
      },
      {
        message:
          "Honestly, you look dangerously adorable even when you pretend not to be curious 🌸✨",
        acceptLabel: "Stoppp, show me! 🙈",
        rejectLabel: "Tell me first 😌"
      }
    ],
    pleaStage: {
      message:
        "Plz plz plzzz, Nidhuuu… 🥺💓 Don't leave this secret locked! One tiny tap on Accept — I promise what's inside will make your whole day sparkle ✨",
      acceptLabel: "💖 Plz Plz… Reveal Surprise!",
      rejectLabel: "Reject 🙈",
      rejectTeaseNote:
        "Nice try 😘 Reject doesn't work on surprises made just for you!"
    },
    caughtYouTitle: "Shhh… Ready For The Surprise? ✨",
    caughtYouMessage:
      "Hold your breath and keep that smile on, Nidhu… stepping inside in 3, 2, 1! 🎇💓"
  },

  // 7. YOUR BIRTHDAY LETTER
  letterHeading: "For You On 28th December",
  letterBody:
    "Happy Birthday, Nidhu! Out of all 365 days in the calendar, December 28th holds a glow all its own — because it is the day the world was gifted someone as radiant, genuine, and wonderful as you.\n\nThank you for every warm smile that lights up a room without even trying, for the kindness you carry so naturally, and for turning ordinary conversations into moments worth keeping forever.\n\nAs you celebrate this birthday, may the year ahead wrap you in peace, fearless dreams, happy surprises, and endless reasons to smile just like you do in this frame.",
  letterClosing: "Wishing you the brightest birthday,",

  // 8. INTERACTIVE BIRTHDAY KEEPSAKE CARDS (TAP TO REVEAL)
  reasons: [
    {
      title: "That Radiant Smile",
      text: "One genuine smile from you can brighten the whole mood of the room and make everything feel lighter."
    },
    {
      title: "December 28 Magic",
      text: "Winter evenings feel warmer simply because December 28th belongs to celebrating you."
    },
    {
      title: "Grace & Warmth",
      text: "You carry a rare mix of gentleness, strength, and effortless charm that makes people feel lucky to know you."
    },
    {
      title: "Golden Memories",
      text: "Every laugh, shared story, and candid moment with you turns into a keepsake worth treasuring."
    },
    {
      title: "Your Dreams Ahead",
      text: "May this next chapter bring you bold adventures, quiet peace, and every success you've worked toward."
    },
    {
      title: "Birthday Promise",
      text: "No matter the season, you deserve to be celebrated loudly, loved deeply, and cheered on always."
    }
  ],

  // 9. CELESTIAL BIRTHDAY TRIBUTE TRIPTYCH (NO REPEATED PHOTOS — INTERACTIVE STARLIGHT ART)
  tributes: [
    {
      artType: "moon-stars",
      eyebrow: "First Blessing",
      title: "Golden Mornings",
      caption: "Peaceful skies, soft sunlight, and quiet moments that feel like home",
      wishNote: "May every morning of this new year greet you gently."
    },
    {
      artType: "birthday-crown",
      badge: "🎂 Birthday Star • 28 Dec 2026",
      eyebrow: "The Centerpiece",
      title: "Shine Your Brightest",
      caption: "The kind of light that turns every room warmer just by walking in",
      wishNote: "December 28th will always belong to celebrating you, Nidhu.",
      featured: true
    },
    {
      artType: "celestial-bloom",
      eyebrow: "Third Blessing",
      title: "A Year In Bloom",
      caption: "Fearless dreams, loud laughter, and surprises worth remembering forever",
      wishNote: "Here is to everything beautiful waiting to bloom for you."
    }
  ]
};
