# OrbitX 🚀

**Explore the Universe, One Discovery at a Time.**

OrbitX is a space exploration mobile application developed using React Native, Expo (SDK 58), and TypeScript. This project is developed as part of the **IN3210 Mobile Applications Development** assignment at the University of Moratuwa.

## Tech Stack

- **React Native** & **Expo SDK 58** – Cross-platform mobile development (Expo Go compatible)
- **TypeScript** – Strict static typing throughout
- **Expo Router** – File-based navigation and protected routes
- **Redux Toolkit** (`@reduxjs/toolkit`, `react-redux`) – Authentication state management
- **React Hook Form + Zod** – Declarative form state and schema validation
- **expo-secure-store** – Encrypted device storage for authentication tokens
- **AsyncStorage** – Persistent Light/Dark/System theme preference
- **DummyJSON** – Demo authentication and user API
- **Jest (`jest-expo`)** – Automated unit testing

## Authentication Architecture

Authentication is organized in a feature-based structure under `src/features/auth/`, with global store setup in `src/store/` and token persistence in `src/services/secureStorage.ts`:

```text
User enters Username + Password
  ↓
React Hook Form + Zod validation
  ↓
Redux Toolkit async thunk (loginUser)
  ↓
DummyJSON POST /auth/login
  ↓
Access token (and refresh token) returned
  ↓
SecureStore (expo-secure-store)
  ↓
Redux authentication state
  ↓
Protected Home (/home)
```

- **State Management (Redux Toolkit):** Uses `createSlice` + `createAsyncThunk` (`authSlice.ts`, `authThunks.ts`) for `loginUser`, `registerUser`, `restoreSession`, `logoutUser`, and `clearError`. `createAsyncThunk` was chosen over RTK Query because session restoration and token refresh (`SecureStore` → `GET /auth/me` → `POST /auth/refresh` → `SecureStore`) require clean imperative orchestration.
- **Independent Theme Context:** `ThemeContext` remains independent from Redux and stores only the user's non-sensitive Light/Dark/System preference in `AsyncStorage`.
- **Protected Navigation:** `src/app/_layout.tsx` dispatches `restoreSession()` on startup, holds the splash screen until both theme and session restoration complete, redirects authenticated users to `/home`, and redirects unauthenticated users away from protected routes to `/login`.

### DummyJSON API Integration

- **Login (`POST https://dummyjson.com/auth/login`):** Sends `{ username, password, expiresInMins: 30 }` directly to DummyJSON and authenticates only when DummyJSON returns a valid user and `accessToken`.
- **Session Verification (`GET https://dummyjson.com/auth/me`):** Validates the stored `accessToken` on app startup.
- **Token Refresh (`POST https://dummyjson.com/auth/refresh`):** Refreshes expired access tokens using the stored `refreshToken` and persists the updated token(s) in `expo-secure-store`. If refresh fails, tokens are cleared and the user is returned to Login.
- **Simulated Registration (`POST https://dummyjson.com/users/add`):** Validates all 8 fields (First Name, Last Name, Address, Username, Email Address, Date of Birth, Password, Confirm Password) with React Hook Form + Zod and submits supported fields (never sending `confirmPassword`). Because DummyJSON simulates user creation and does **not** persist new login accounts, OrbitX does not auto-login after registration; instead, it displays a clear demo-mode notice with a **Continue to Login** button.
- **Forgot Password:** DummyJSON does not provide a password-reset email service, so the screen validates email format and shows a clear demo placeholder notice without calling a fake endpoint.

### Secure Token Storage & Logout

- Tokens (`accessToken` and, when returned, `refreshToken`) are stored exclusively in **`expo-secure-store`** (`src/services/secureStorage.ts`)—never in `AsyncStorage` or Redux Persist, and passwords are never stored.
- **Logout** clears tokens from `expo-secure-store`, resets Redux auth state, preserves the user's theme preference, and redirects to `/login`.

## Offline-First Architecture

OrbitX supports offline browsing so users can keep exploring space content even without an internet connection:

- **Network Detection (`@react-native-community/netinfo`)**: `useNetworkStatusMonitor()` runs once in `src/app/_layout.tsx` and updates Redux `state.offline` (`isOnline`, `connectionType`, `lastSyncTime`) whenever connectivity changes.
- **Local Caching (`AsyncStorage`)**: `src/features/offline/storage/cacheStorage.ts` caches the latest Home Feed under `@orbitx/home-feed-cache` (24-hour TTL) and viewed article details under `@orbitx/article-details-cache` (7-day TTL, bounded to 50 recent stories). Corrupted or missing cache entries are handled safely without crashing.
- **Offline Browsing & Auto-Refresh**:
  - When offline, `useHomeFeed` and `useArticleDetails` skip live API calls and serve cached content immediately, while `OfflineBanner` displays `"You are offline. Showing saved space data."`.
  - Users can still scroll cached articles, search cached items locally, view cached details, and add/remove persisted Favourites (`@orbitx/favourites`).
  - Pulling to refresh while offline shows `"Connect to the internet to refresh."` instead of spinning indefinitely.
  - When connectivity returns (`offline → online`), OrbitX shows `"Back online. Updating space feed..."`, automatically refreshes the Home Feed, updates the cache, and records `lastSyncTime`.

## Demo Login Instructions

Use any existing DummyJSON demo user's **username** and **password**, for example:

- **Username:** `emilys`
- **Password:** `emilyspass`

(Additional demo accounts are listed at `https://dummyjson.com/users`.)

## Getting Started

### Prerequisites

- Node.js (LTS)
- npm
- Expo Go on Android or iOS

### Installation & Running

```bash
git clone https://github.com/RandiSh8/orbitx-mobile.git
cd orbitx-mobile
npm install
npx expo start --clear
```

Scan the QR code using **Expo Go**.

## Running Tests & Typechecking

```bash
# Run automated Jest unit tests
npm test

# Run TypeScript typecheck
npx tsc --noEmit
```

## Project Structure

```text
orbitx-mobile/
├── src/
│   ├── app/                  # Expo Router routes (_layout, index, login, register, forgot-password, home)
│   ├── components/ui/        # Shared UI components (PrimaryButton, OrbitXLogo)
│   ├── constants/            # OrbitX theme palette and spacing tokens
│   ├── context/              # ThemeContext (Light / Dark / System via AsyncStorage)
│   ├── features/
│   │   ├── welcome/          # Welcome screen
│   │   └── auth/             # Auth API, Redux slice/thunks, Zod schemas, screens, components, tests
│   ├── hooks/                # Theme and color-scheme hooks
│   ├── services/             # SecureStore token storage service
│   └── store/                # Redux Toolkit store and typed hooks
├── assets/                   # Space artwork and app icons
├── jest.config.js            # Expo-compatible Jest configuration
├── app.json                  # Expo configuration
├── package.json              # Dependencies and scripts
├── AI_USAGE.md               # AI assistance log for IN3210
└── README.md                 # Project documentation
```
