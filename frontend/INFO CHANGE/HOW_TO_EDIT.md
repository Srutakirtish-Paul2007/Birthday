# How to Customize Nidhu's Birthday Website

All website customization lives here in **`INFO CHANGE/`** so there are no editor buttons cluttering the screen when she opens her birthday gift.

## 1. Edit Names, Birthday Countdown, Cake Wish & Colors
Open **[`customize.ts`](./customize.ts)**, edit any value, and press **`Ctrl + S`**:
- **Names & Birthday Date**: `herName`, `yourName`, `senderName` (shown below the letter sign-off), `birthdayDateLabel`, `targetDate` (`"2026-12-28T00:00"`)
- **Theme & Style**: `theme` (`"candlelight"`, `"midnight"`, `"rose"`, `"aurora"`, `"velvet"`, `"lavender"`), `fontStyle`, `heroLayout`, `surfaceStyle`, `fireworkMode`
- **Birthday Cake Ceremony**: `cake` (`candleCount`, `wishSecretTitle`, `wishSecretMessage`)
- **Music**: `music.defaultSong` (`"birthday"` for the Happy Birthday music box or `"khat"` for the romantic instrumental), or set `music.customAudioUrl` to your own `.mp3`
- **Surprise Gate, Letter, Keepsakes & Celestial Tributes**: `teaseGate`, `letterHeading`, `letterBody`, `reasons`, `tributes`

## 2. Swap or Add Photos
1. Drop photos into **`INFO CHANGE/photos/`** (e.g., `pic2.jpg`).
2. Import them at the top of `customize.ts`:
   ```ts
   import pic2 from "./photos/pic2.jpg";
   ```
3. Add them to `alternatePhotos` (or replace `nidhuPortrait` as `heroPhoto`).
