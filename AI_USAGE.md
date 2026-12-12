# AI usage

## Tools used

- **Antigravity (AI coding assistant in VS Code)** for writing and updating code, debugging errors, and checking the app against the assignment requirements.

## What I used AI for

- Building the Welcome, Login, Create Account, Forgot Password, Home, Details, Favourites, and Profile screens from my Stitch design mockups.
- Setting up Redux Toolkit (`auth`, `favourites`, and `offline` slices), Expo Router navigation, `expo-secure-store`, `AsyncStorage`, and `@react-native-community/netinfo`.
- Integrating DummyJSON for authentication and combining Spaceflight News API v4 with the NASA Image Library API for space content.
- Writing the Jest unit tests and fixing TypeScript and ESLint errors.

I reviewed every change, tested the app on my Android phone in Expo Go after each step, and asked for changes whenever something did not work properly or did not match what I wanted.

## Cases where I corrected or changed the AI's output

1. **Removed the Email-to-Username adapter.** At first, the Login screen took an email address and ran an extra lookup against DummyJSON's users endpoint to find a matching username before calling `/auth/login`. That added unnecessary extra requests and code, so I had the adapter removed and updated Login and Create Account to use usernames directly.
2. **Category filter crashed on Android (`URLSearchParams`).** When I tested the Home category tiles on my phone in Expo Go, the app showed the offline/network error card even with internet connected. React Native's built-in `URLSearchParams.set()` threw an error before `fetch()` was called. We replaced it with `encodeURIComponent()` query strings, which fixed the issue.
3. **Old 2003 NASA articles appeared above today's news.** The first mixed Home feed showed 2003 NASA archive images at the top of "Latest Articles", and multi-word NASA queries returned very few items. I had the NASA queries simplified to single keywords with `year_start=2024` and sorted the combined list newest-first by `publishedAt`.
4. **Duplicate planet and unwanted UI elements.** The AI reused the Welcome screen background behind the Login and Create Account screens, which placed a second ringed planet behind the text fields. It also included an unused Events tile, an Explore tab, and arrow icons inside the buttons. I had the duplicate planet, arrows, Events tile, and Explore tab removed, replaced the category icons with my own artwork, and updated the bottom navigation bar and Profile screen to match my design.
5. **Jest failed on `immer` ES modules.** After adding the Redux slice tests, Jest failed with an ES module error inside `node_modules/immer`. We updated `transformIgnorePatterns` in `jest.config.js` so `@reduxjs/toolkit` and `immer` are transformed properly by `jest-expo`.
6. **ESLint errors in AI-written components and hooks.** After setting up ESLint, it reported `react-hooks/refs` errors where `useRef(new Animated.Value(...)).current` was read during render (in the loading skeletons, favourite button, and offline banner), and `react-hooks/set-state-in-effect` errors in the feed, details, and web color-scheme hooks. We switched the animated values to `useState(() => new Animated.Value(...))`, used `useSyncExternalStore` for web hydration, and cleaned up the hook effects so ESLint passes with no errors.
