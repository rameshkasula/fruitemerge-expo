# Fruit Merge (Expo Go Starter)

A Suika-style falling-fruit merge game built with **Expo**, **TypeScript**, **Matter.js**, and **React Native Skia** — ready to run directly in **Expo Go** with zero image assets required.

## Core Mechanics Included
- **9 Fruit Tiers**: Blueberry → Strawberry → Grape → Tangerine → Apple → Peach → Pineapple → Melon → Watermelon, all drawn as crisp Skia vector shapes with highlights, leaves, and cute rotating faces.
- **Double-Watermelon Clear**: When two Watermelons collide, both disappear in a golden particle burst for a **+1,000 point bonus** (multiplied by active combos), freeing up space to keep chasing a higher score.
- **Chain-Merge Combo Multipliers**: Back-to-back merges within 1.2s stack up to a 4x multiplier.
- **Sound Effects & Haptics**: Bundled `.wav` effects played via `expo-audio` plus tactile feedback via `expo-haptics` (with a quick Mute toggle).
- **Offline High Score**: Persisted locally via `@react-native-async-storage/async-storage`.

## Quick Start (Expo Go)

1. Unzip this project and open the folder in your terminal:
   ```bash
   cd fruit-merge-expo
   ```

2. Install dependencies using `npx expo install` so Expo automatically pins the exact versions compatible with your Expo Go SDK:
   ```bash
   npm install
   npx expo install @shopify/react-native-skia expo-audio expo-haptics expo-status-bar react-native-gesture-handler react-native-reanimated react-native-safe-area-context @react-native-async-storage/async-storage
   ```

3. Start the dev server and scan the QR code with **Expo Go** on iOS or Android:
   ```bash
   npx expo start
   ```

## Folder Structure
- `App.tsx` — Root GestureHandler + SafeArea wrapper
- `src/config/fruits.ts` — Fruit tiers, sizes, colors, point values, combo multipliers, and timers
- `src/engine/physics.ts` — Headless Matter.js engine, walls, collision merge logic, double-watermelon clear, and 2-second overflow timer
- `src/components/FruitCanvas.tsx` — 60fps Skia vector fruit renderer, aim guide, danger line, and merge burst particles
- `src/components/GameHUD.tsx` — Live score, high score, combo badge, next-fruit preview, mute & restart controls
- `src/components/GameOverModal.tsx` — Game over summary with New High Score badge and Play Again button
- `src/utils/sound.ts` — `expo-audio` sound hook + `expo-haptics`
- `src/utils/storage.ts` — Local high-score persistence
- `src/screens/GameScreen.tsx` — Main 60fps loop and drag/tap drop controls
- `assets/sounds/*.wav` — Synthesized drop, merge, combo, watermelon clear, and game-over sound effects
