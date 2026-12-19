# GymFlow

> **Smart Studio OS** — A modern, offline-first gym management mobile app built with **Expo (React Native)** and **TypeScript**, designed with a sleek **Dark Obsidian & Electric Volt Lime** interface.

![Expo](https://img.shields.io/badge/Expo-~58.1.4-000020?style=flat-square&logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.88.2-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-~6.0.3-3178C6?style=flat-square&logo=typescript)
![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS%20%7C%20Web-C8F542?style=flat-square)
![Storage](https://img.shields.io/badge/Storage-Offline--First%20(AsyncStorage)-22C55E?style=flat-square)

---

## Overview

**GymFlow** helps gym owners and studio managers run day-to-day operations directly from their phone — with **no backend server required**. Every member, payment, attendance log, plan, trainer, enquiry, and expense is stored locally on the device via AsyncStorage and can be backed up or restored as JSON anytime.

### Design System — Obsidian Volt
| Token | Color | Usage |
| :--- | :--- | :--- |
| Canvas (`bg`) | `#09090B` | Deep obsidian screen background |
| Card (`surface`) | `#121216` | Elevated cards & panels |
| Inset (`surfaceAlt`) | `#1A1A21` | Form inputs, action strips & chips |
| Primary Accent (`primary`) | `#C8F542` | Electric volt lime CTAs, active states & highlights |
| Success | `#22C55E` | Active memberships, revenue & check-ins |
| Warning | `#F59E0B` | Expiring soon & open enquiries |
| Danger | `#EF4444` | Expired memberships, pending dues & expenses |
| Secondary / Info | `#38BDF8` | Attendance progress, UPI & frozen plans |

---

## Features

### Animated Flash / Splash Screen
- Custom SVG **GymFlow** emblem (`components/BrandLogo.tsx`) with glowing radial backdrop.
- Choreographed startup animation (`components/FlashScreen.tsx`): expanding energy pulse rings, spring logo entrance, staggered `GYMFLOW` wordmark reveal, live loading status messages, animated progress bar, and smooth transition once local data loads.
- Replayable anytime from **More → Preview Flash Screen** or **Settings → Replay Flash Screen**.

### Core Screens (Floating Tab Bar)
- **Home (Dashboard)** — Hero today's collection card with live **Active Rate** radial progress ring, pending dues & total revenue summary, 2×2 member stats bento grid, quick action shortcuts, dynamic 6-month revenue bar chart (peak month highlighted), today's pulse counters, recent members list, and floating `+` button.
- **Members** — Instant search by name, mobile, or plan; filter pills with live counts (`All`, `Active`, `Expiring Soon`, `Expired`, `Pending`, `Frozen`); rich cards displaying days-left countdown, status badges, and due amounts.
- **Payments** — Total collected revenue hero card, today/month/pending metrics, payment method filter (`All`, `UPI`, `Cash`, `Card`, `Other`), and icon-badged transaction ledger.
- **Check-in (Attendance)** — Live attendance card with radial progress ring, search eligible active/expiring members, one-tap check-in buttons switching to `Present` badges, and today's timestamped check-in log.
- **More** — Studio summary banner with live member/plan counts, quick links to management modules, analytics, settings, and flash screen replay.

### Member & Payment Flows
- **Add Member** — Personal details, gender chips, visual selectable plan cards with live expiry preview, discount & payment summary, quick fill-full-amount button, and automatic payment ledger entry.
- **Member Profile** — Hero profile card with radial glow, days-left badge, expiry & due cards, quick actions (**Collect Fee**, **Renew Plan**, **Check-in**, **WhatsApp Reminder**, **PDF Receipt**, **Freeze / Unfreeze**, **Cancel / Reactivate**), payment history, and attendance log.
- **Renew Membership** — Select new plan, schedule renewal start date, preview new expiry date, fill full fee shortcut, and record renewal payment automatically.
- **Collect Payment** — Horizontal member selector with avatars and due balances, highlighted outstanding balance card with **Pay Full** button, method & payment type selectors, and optional notes.

### Studio Management & Utilities
- **Membership Plans** — Preloaded default plans (Monthly, Quarterly, Half Yearly, Yearly) with per-month pricing breakdown, add/edit bottom-sheet modal, activate/deactivate toggle, and delete.
- **Expenses** — Monthly spend hero card, category tags (`Rent`, `Electricity`, `Equipment`, `Staff Salary`, `Maintenance`, `Cleaning`, `Marketing`, `Other`), payment method selection, and quick delete.
- **Enquiries & Leads** — Track walk-ins and leads with follow-up dates, one-tap phone call trigger, status cycling (`New → Contacted → Interested → Joined → Not Interested`), and add-lead bottom sheet.
- **Trainers** — Coach directory with specialization, active badge, monthly salary display, and direct call button.
- **Reports & PDF Export** — Net income hero card with profit margin radial progress ring, visual Revenue vs Expenses cashflow split bar, key metrics grid, and one-tap **PDF report export & share** (`expo-print` + `expo-sharing`).
- **Settings & Backup** — Studio profile configuration (gym name, phone, address, email), **JSON Export / Import Backup** (`expo-document-picker`), **Clear All Data**, and **Replay Flash Screen**.
- **Expiry Reminder Service** — Helper service in `services/notifications.ts` for scheduling local membership expiry reminders via `expo-notifications` (native platforms).

---

## Tech Stack

| Category | Package / Tool | Version |
| :--- | :--- | :--- |
| Framework | Expo | `~58.1.4` |
| Navigation | Expo Router (file-based) | `~58.1.1` |
| UI Runtime | React / React Native | `19.3.0` / `0.88.2` |
| Language | TypeScript | `~6.0.3` |
| Icons | `lucide-react-native` | `^1.94.0` |
| Graphics | `react-native-svg` | `15.16.0` |
| Animations | React Native `Animated` & `react-native-reanimated` | `4.7.1` |
| Local Storage | `@react-native-async-storage/async-storage` | `2.2.0` |
| PDF & Sharing | `expo-print`, `expo-sharing` | `~58.0.9` / `~58.0.24` |
| File Picker | `expo-document-picker` | `~58.0.5` |
| Notifications | `expo-notifications` | `~58.1.12` |
| Safe Areas | `react-native-safe-area-context` | `~5.11.1` |
| Linting | ESLint + `eslint-config-expo` | `^9.0.0` / `~58.0.4` |

---

## Project Structure

```text
GymFlow/
├── app/
│   ├── _layout.tsx              # Root Stack layout, StatusBar & GymProvider
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Floating pill bottom tab navigator
│   │   ├── index.tsx            # Home / Dashboard screen
│   │   ├── members.tsx          # Members directory & filters
│   │   ├── payments.tsx         # Payments ledger & summaries
│   │   ├── attendance.tsx       # Daily check-in screen
│   │   └── more.tsx             # Workspace & management hub
│   ├── members/
│   │   ├── add.tsx              # Add new member flow
│   │   ├── [id].tsx             # Member profile & quick actions
│   │   └── renew.tsx            # Membership renewal flow
│   ├── payments/
│   │   └── add.tsx              # Collect payment screen
│   ├── expenses/
│   │   └── add.tsx              # Redirect to /expenses
│   ├── plans.tsx                # Membership plans manager
│   ├── expenses.tsx             # Studio expenses tracker
│   ├── enquiries.tsx            # Leads & follow-ups tracker
│   ├── trainers.tsx             # Trainers / coaches manager
│   ├── reports.tsx              # Financial summary & PDF export
│   └── settings.tsx             # Studio profile & JSON backup/restore
├── components/
│   ├── BrandLogo.tsx            # Reusable SVG GymFlow emblem
│   ├── FlashScreen.tsx          # Animated launch / splash screen
│   └── ui.tsx                   # Shared design system UI primitives
├── constants/
│   └── theme.ts                 # Obsidian Volt colors, radii, shadows & palettes
├── hooks/
│   └── useGym.tsx               # GymData context provider & flash controller
├── services/
│   └── notifications.ts         # Local expiry notification helper
├── storage/
│   └── repository.ts            # AsyncStorage load/save/export/import/clear
├── types/
│   └── index.ts                 # TypeScript domain models
├── utils/
│   └── membership.ts            # Date, currency, status & ID helpers
├── assets/                      # App icons, splash & adaptive icon assets
├── app.json                     # Expo app & Android config (com.piter25.gymflow)
├── eas.json                     # EAS Build profiles (preview APK, production AAB)
├── eslint.config.js             # ESLint flat config
├── tsconfig.json                # Strict TypeScript config
└── package.json                 # Dependencies & scripts
```

---

## Prerequisites

- **Node.js** `v18+` (LTS recommended)
- **npm** (included with Node.js)
- **Expo Go** app on Android/iOS (for running via development server)
- *(Optional)* **Expo account & EAS CLI** for cloud APK builds
- *(Optional)* **Android Studio / Android SDK + JDK** for offline local builds

---

## How to Run the Project

### 1. Clone the Repository
```bash
git clone https://github.com/Prathmesh294/GymFlow.git
cd GymFlow
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Development Server
```bash
npx expo start
```
Available npm scripts from `package.json`:
| Command | Description |
| :--- | :--- |
| `npm start` | Start Expo Metro development server (port `8081`) |
| `npm run android` | Start dev server and launch on Android emulator / device |
| `npm run ios` | Start dev server and launch on iOS simulator (macOS) |
| `npm run web` | Start dev server and open in web browser |
| `npm run lint` | Run Expo ESLint check |

### 4. Open on Your Device
- **Android / iOS (Expo Go):** Install **Expo Go**, connect your phone and PC to the same Wi-Fi network, and scan the QR code displayed in the terminal.
- **Web Browser:** Press `w` in the terminal or visit `http://localhost:8081`.
- **Android Emulator:** Press `a` in the terminal.

---

## Build Standalone Android APK (No Dev Server Required)

GymFlow is pre-configured in `eas.json` with a `preview` profile that outputs an installable `.apk` (`"buildType": "apk"`, `"distribution": "internal"`).

### Option A: Cloud Build with EAS (Recommended — No Android Studio Needed)
```bash
# 1. Log in to your Expo account (first time only)
npx eas-cli@latest login

# 2. Trigger standalone Android APK build
npx eas-cli@latest build --platform android --profile preview
```
When the build completes:
1. Open the generated download link or scan the QR code on your Android device.
2. Download the `.apk` file and allow **Install unknown apps** if prompted.
3. Install and launch **GymFlow** — it runs completely offline without Expo Go or any dev server.

For a Google Play Store bundle (`.aab`):
```bash
npx eas-cli@latest build --platform android --profile production
```

### Option B: Local Offline Build (Requires Android Studio + JDK)
```bash
# 1. Generate the native android project
npx expo prebuild --platform android

# 2. Build the release APK
cd android
# Windows PowerShell:
.\gradlew.bat assembleRelease
# macOS / Linux:
./gradlew assembleRelease
```
The compiled APK will be output to:
```text
android/app/build/outputs/apk/release/app-release.apk
```
Transfer it to your Android device or install via ADB:
```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

---

## Verification & Code Quality

Run TypeScript type checking and linting before committing changes:
```bash
# Type check
npx tsc --noEmit

# Lint source files directly
npx eslint app components constants hooks utils

# Expo lint wrapper
npm run lint
```

---

## Data Storage & Backup

- All gym records are stored locally under AsyncStorage key `@gymflow/data`.
- **Export Backup:** **Settings → Export Backup** shares a full JSON snapshot of members, plans, payments, attendance, renewals, expenses, enquiries, trainers, and settings.
- **Import Backup:** **Settings → Import Backup** restores data from a previously exported GymFlow `.json` backup file.
- **Clear Data:** **Settings → Clear All Data** resets local storage back to default membership plans and settings.

---

## License

This project is licensed under the terms specified in the [LICENSE](./LICENSE) file.
