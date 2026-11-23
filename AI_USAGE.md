# AI Usage Documentation — OrbitX

This document records how AI assistance was used during the development of the OrbitX authentication feature for the IN3210 Mobile Applications Development assignment.

## Parts Implemented with AI Assistance

- **Authentication API & Email-to-Username Adapter (`src/features/auth/api/authApi.ts`, `src/features/auth/utils/emailToUsername.ts`)**:
  - Assisted with implementing the DummyJSON integration (`POST /auth/login`, `POST /users/add`, `GET /auth/me`, `POST /auth/refresh`) and the demo-only email-to-username lookup (`/users/filter` with paginated `/users` fallback, case-insensitive matching, and duplicate-match handling).
- **Redux Toolkit State Management (`src/store/index.ts`, `src/store/hooks.ts`, `src/features/auth/store/authSlice.ts`, `src/features/auth/store/authThunks.ts`)**:
  - Assisted with structuring the `auth` slice, typed Redux hooks, and async thunks for login, simulated registration, session restoration with token refresh, and logout.
- **Form Validation (`src/features/auth/validation/authSchemas.ts`)**:
  - Assisted with defining Zod schemas for Login, Create Account (including non-future date of birth and password confirmation matching), and Forgot Password, and integrating them with React Hook Form in the existing auth screens.
- **Secure Token Storage (`src/services/secureStorage.ts`)**:
  - Assisted with implementing encrypted token persistence using `expo-secure-store` (with safe web fallback and clean logout token removal).
- **Protected Navigation & Home Placeholder (`src/app/_layout.tsx`, `src/app/home.tsx`)**:
  - Assisted with wiring `Provider`, startup session restoration, splash screen gating, and Expo Router auth redirects.
- **Automated Unit Tests (`src/features/auth/__tests__/`, `jest.config.js`)**:
  - Assisted with creating mocked Jest unit tests for Zod validation schemas, the Redux auth reducer, and the email-to-username login/registration API adapter.

## Manual Review, Corrections & Changes Made by Me

<!-- Replace this placeholder with a real example of a bug, design mismatch, or behavior you personally spotted and changed or corrected from the AI-generated output during your development and testing. -->

- **Issue / Change Observed:** *(To be filled in by student)*
- **What I Changed / Corrected:** *(To be filled in by student)*
- **Why It Was Needed:** *(To be filled in by student)*

