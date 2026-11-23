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

- **State Management (Redux Toolkit)**: Uses `createSlice` + `createAsyncThunk` (`authSlice.ts`, `authThunks.ts`) for `loginUser`, `registerUser`, `restoreSession`, `logoutUser`, and `clearError`. `createAsyncThunk` was chosen over RTK Query because the email-to-username demo adapter and SecureStore token-refresh flow require multi-step imperative choreography that is simpler and clearer to maintain with thunks.
- **Independent Theme Context**: `ThemeContext` remains independent from Redux and stores only the user's non-sensitive Light/Dark/System preference in `AsyncStorage`.
- **Protected Navigation**: `src/app/_layout.tsx` dispatches `restoreSession()` on startup, holds the splash screen until both theme and session restoration complete, redirects authenticated users to `/home`, and redirects unauthenticated users away from protected routes to `/login`.

### DummyJSON API Integration & Email-to-Username Demo Adapter

OrbitX's Login screen uses **Email Address + Password** (no Username field). Because DummyJSON's `POST /auth/login` endpoint expects a `username`, `src/features/auth/utils/emailToUsername.ts` implements a **demo-only adapter**:

1. Trims and lowercases the entered email address.
2. Resolves the email to a DummyJSON `username` via targeted lookup (`GET /users/filter?key=email&value=...`), with a controlled paginated fallback (`GET /users?limit=100&skip=...`) to handle case differences safely and reject ambiguous/duplicate matches.
3. Authenticates credentials against `POST https://dummyjson.com/auth/login` (`expiresInMins: 30`). Authentication succeeds **only** if DummyJSON verifies the password and returns a valid `accessToken`.
4. Returns a generic `"Invalid email or password."` error for unknown emails or wrong passwords without leaking account existence.

> **Note:** The email-to-username lookup is strictly a demo adapter for the public DummyJSON dataset and is not intended as a production authentication pattern.

### Secure Token Storage & Session Restoration

- Tokens (`accessToken` and, when returned, `refreshToken`) are stored exclusively in **`expo-secure-store`** (`src/services/secureStorage.ts`)—never in `AsyncStorage` or Redux Persist, and passwords are never stored.
- On app restart, `restoreSession()` validates the stored access token via `GET https://dummyjson.com/auth/me`. If expired (`401`/`403`) and a refresh token is present, it attempts `POST https://dummyjson.com/auth/refresh`, saves the new token(s), and re-validates via `/auth/me`. If refresh fails, stored tokens are cleared and the user is returned to Login.
- **Logout** clears tokens from `expo-secure-store`, resets Redux auth state, preserves the user's theme preference, and redirects to `/login`.

### Simulated Registration & Forgot Password Limitations

- **Create Account (`POST https://dummyjson.com/users/add`)**: Validates all 7 fields with React Hook Form + Zod and submits supported fields (never sending `confirmPassword`). Because DummyJSON simulates user creation and does **not** persist new login accounts, OrbitX does not auto-login after registration; instead, it displays a clear demo-mode notice with a **Continue to Login** button.
- **Forgot Password**: DummyJSON does not provide a password-reset email service, so the screen validates email format and shows a clear demo placeholder notice without calling a fake endpoint.

## Demo Login Instructions

Use any existing DummyJSON demo user's **email** and **password**, for example:

- **Email:** `emily.johnson@x.dummyjson.com`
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
