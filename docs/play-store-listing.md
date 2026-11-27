# Google Play Store Publishing Checklist — Fruit Merge

## 1. Before You Build (One-Time Setup)
1. **Confirm your unique Android Package Name** in `app.json` (`expo.android.package`).
   - Currently set to `com.ramesh.fruitmerge` — change it now if you want a different reverse-domain ID (it **cannot** be changed after your first upload to Google Play!).
2. **Update your support email** inside `docs/privacy-policy.html`, then host it publicly (e.g., GitHub Pages → Settings → Pages → `/docs` folder) so you have a live HTTPS Privacy Policy URL.
3. **Install EAS CLI & link your Expo account**:
   ```bash
   npm install -g eas-cli
   eas login
   eas init
   ```
   (`eas init` will automatically add `expo.extra.eas.projectId` to `app.json`.)

---

## 2. Build Android Packages
- **Test APK on your own Android phone first**:
  ```bash
  npm run build:android:apk
  ```
- **Production `.aab` (Android App Bundle) for Google Play Store**:
  ```bash
  npm run build:android:aab
  ```
  When EAS finishes, download the `.aab` file from the link printed in your terminal (or expo.dev dashboard).

---

## 3. Google Play Console — Copy-Paste Store Listing

- **App Name**: `Fruit Merge`
- **Short Description** *(max 80 chars)*:
  `Drop, stack & merge realistic fruits up to Watermelon! Easy, Medium & Hard.`
- **Full Description**:
  ```text
  Relax, aim, and drop juicy realistic fruits into the orchard crate! Match identical fruits to evolve them from Blueberry all the way up to a giant Watermelon—and merge two Watermelons for a massive +1,000 Clear Bonus!

  FEATURES:
  • Realistic Botanical Fruits: Lush, tactile Blueberry, Strawberry, Grape, Tangerine, Apple, Peach, Pineapple, Melon, and Watermelon.
  • 3 Difficulty Modes: Choose Easy, Medium, or Hard—each with tuned gravity, bounce, drop speed, and separate local Top Scores (with 1.5x score bonus in Hard mode).
  • Next 3 Preview: Plan your merges ahead with a 3-fruit upcoming queue.
  • Tactical Power-Ups: Use Swap, Shake, and Pop Small to rescue tight stacks.
  • Evolution Guide: Always see the 9-tier fruit merge order right below the crate.
  • 100% Offline & Private: No accounts, no tracking, instant play anytime.
  ```
- **Category**: Games → Puzzle
- **Graphics**:
  - App Icon: `assets/icon.png` (resize to `512×512` PNG if Play Console asks for exact 512px)
  - Feature Graphic: `assets/play-store/feature-graphic.png` (`1024×500` PNG/JPG)
  - Phone Screenshots: Take 4–6 screenshots from your phone running the Preview APK (Start Screen, active gameplay, combo merge, Game Over modal).

---

## 4. Play Console Policy Declarations
- **Privacy Policy**: Paste your hosted `privacy-policy.html` URL.
- **Data Safety**: Select **No** ("Does your app collect or share any of the required user data types?").
- **Ads**: Select **No, my app does not contain ads**.
- **App Access**: All functionality is available without special access.
- **Content Rating**: Complete IARC questionnaire → Violence: None, Sexual/Language/Drugs: None → Rated **Everyone / PEGI 3**.
- **Target Audience**: General audience (or 13+ if you prefer not to complete the Families Policy review).

---

## 5. Release Track
- Upload your `.aab` under **Testing → Internal testing** (to test via Play Store link immediately) or **Closed testing** (required for new personal Play Developer accounts: 12+ testers opted in for 14 days before applying for Production access).
