# OrbitX

OrbitX is a space and science discovery app built with React Native, Expo, and TypeScript. Users sign in, browse live space news and NASA discoveries, filter by category, open article details, save favourites that persist across restarts, and keep browsing even without an internet connection.

IN3210 Mobile Applications Development, Assignment 2.

| | |
|---|---|
| **Domain** | Space & Science |
| **Twist** | Offline-first |
| **Space APIs** | [Spaceflight News API v4](https://api.spaceflightnewsapi.net/v4/docs/) & [NASA Image and Video Library API](https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf) |
| **Auth API** | [DummyJSON](https://dummyjson.com/docs/auth) |

## Screenshots

Taken on an Android phone in Expo Go.

| Welcome | Login | Home |
| :---: | :---: | :---: |
| <img src="./screenshots/welcome.jpg" alt="Welcome screen" width="230" /> | <img src="./screenshots/login.jpg" alt="Login screen" width="230" /> | <img src="./screenshots/home.jpg" alt="Home screen" width="230" /> |

| Details | Favourites | Profile |
| :---: | :---: | :---: |
| <img src="./screenshots/details.jpg" alt="Details screen" width="230" /> | <img src="./screenshots/favourites.jpg" alt="Favourites screen" width="230" /> | <img src="./screenshots/profile.jpg" alt="Profile screen" width="230" /> |

### Offline-first twist

| Offline Banner (Cached Feed) | Offline Pull-to-Refresh | Back Online Auto-Refresh |
| :---: | :---: | :---: |
| <img src="./screenshots/offline-banner.jpg" alt="Offline banner" width="230" /> | <img src="./screenshots/offline-refresh.jpg" alt="Offline refresh notice" width="230" /> | <img src="./screenshots/offline-reconnect.jpg" alt="Back online sync banner" width="230" /> |

## Features

- **Login, registration, and forgot password** with React Hook Form + Zod validation and inline field error messages.
- **Secure token storage:** DummyJSON tokens are saved in `expo-secure-store` (Android Keystore / iOS Keychain), never in AsyncStorage. On restart, the app restores the session with `GET /auth/me` and refreshes expired tokens with `POST /auth/refresh`. Logout clears stored tokens and resets the session.
- **Home feed:** greeting with the signed-in user's name, live search, 4 category filters (Planets, Galaxies, Missions, Discover), and a newest-first "Latest Articles" feed combining Spaceflight News API v4 and recent 2024+ NASA Image Library items.
- **Details screen (`/details/[id]`):** receives only the item `id`, loads its own data from Spaceflight News or NASA Image Library, shows source/date/author metadata, lets users open the full story in-app, and includes a synced favourite button.
- **Favourites tab:** add or remove favourites from Home cards or the Details screen, filter by All / NASA / Space News, and keep all saved items across app restarts using AsyncStorage.
- **Loading, error (with retry), and empty states** across Home, Details, and Favourites.
- **Profile:** astronaut avatar, user name, live Favourites and Discoveries Viewed counts, Dark Mode switch, About OrbitX dialog, and Logout.
- **Theme tokens and accessibility:** centralized Light/Dark/System colours and spacing in [src/constants/theme.ts](src/constants/theme.ts), responsive layouts, and ≥48 dp touch targets.

## Bonus feature: Persistent Dark / Light mode

- [src/context/theme-context.tsx](src/context/theme-context.tsx) supports Light, Dark, and System Default themes and saves the user's choice in AsyncStorage (`@orbitx/theme-preference`).
- The user can toggle Dark Mode directly from the [Profile tab](src/app/(tabs)/profile.tsx), and the preference is restored before the splash screen hides so there is no flash of the wrong theme on restart.

## Offline-first (the twist)

- **Connectivity detection:** [useNetworkStatus.ts](src/features/offline/hooks/useNetworkStatus.ts) runs a single `@react-native-community/netinfo` listener in [src/app/_layout.tsx](src/app/_layout.tsx) and updates Redux `state.offline` (`isOnline`, `connectionType`, `lastSyncTime`).
- **Local caching:** [cacheStorage.ts](src/features/offline/storage/cacheStorage.ts) saves the latest Home feed in AsyncStorage under `@orbitx/home-feed-cache` (24-hour TTL) and up to 50 viewed article details under `@orbitx/article-details-cache` (7-day TTL). Corrupted or missing cache data is handled safely without crashing.
- **Offline browsing:** when `isOnline` is `false`, [useHomeFeed.ts](src/features/home/hooks/useHomeFeed.ts) and [useArticleDetails.ts](src/features/details/hooks/useArticleDetails.ts) skip live network calls and serve cached data instead. Users can still scroll, search cached articles locally, open cached details, and add or remove favourites.
- **Offline banner and pull-to-refresh:** [OfflineBanner.tsx](src/features/offline/components/OfflineBanner.tsx) displays `"You are offline. Showing saved space data."`. Pulling to refresh while offline stops immediately and shows `"Connect to the internet to refresh."`.
- **Automatic refresh on reconnect:** when connectivity returns (`offline → online`), the banner switches to `"Back online. Updating space feed..."`, automatically fetches fresh articles, updates the cache, and saves `lastSyncTime`.

## Setup

Requirements: Node.js 20 or later, and the Expo Go app on an Android or iOS phone (or an emulator).

```bash
git clone https://github.com/RandiSh8/orbitx-mobile.git
cd orbitx-mobile
npm install
npx expo start --clear
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

**Demo login:** username `emilys`, password `emilyspass`. DummyJSON only simulates registration (`POST /users/add`), so newly registered accounts cannot sign in; after simulated registration, the screen explains this and offers a button to continue to Login.

### Scripts

| Command | What it does |
|---|---|
| `npm start` | Starts the Expo dev server |
| `npm test` | Runs all Jest unit tests |
| `npx eslint .` | Runs ESLint across the project |
| `npx tsc --noEmit` | Runs the TypeScript compiler check |

## Architecture

```text
src/
  app/                      Expo Router routes, root layout (_layout.tsx), floating tabs, /details/[id]
  components/ui/            Shared UI primitives (PrimaryButton, OrbitXLogo)
  constants/                Design tokens: Light/Dark colours, spacing, fonts (theme.ts)
  context/                  ThemeContext (Light / Dark / System via AsyncStorage)
  hooks/                    useTheme, useThemeContext, useColorScheme
  services/                 Encrypted token storage (secureStorage.ts)
  store/                    Redux store, favourites persistence middleware, typed hooks
  features/
    welcome/                Welcome screen
    auth/                   DummyJSON API, authSlice, authThunks, Zod schemas, screens, components, tests
    home/                   Spaceflight News + NASA API, useHomeFeed, CategoryGrid, ArticleCard, tests
    details/                detailsApi, useArticleDetails, hero, metadata, content, skeleton, tests
    favourites/             favouritesSlice, AsyncStorage helper, useFavourites, FavouriteButton/Card, tests
    offline/                NetInfo hook, offlineSlice, cacheStorage, OfflineBanner, tests
screenshots/                App screenshots used in this README
eslint.config.js            Expo flat ESLint config
jest.config.js              Expo-compatible Jest config
```

Each feature keeps its own API calls, Redux slice, hooks, components, and tests together. Route files in `src/app/` stay small and render feature screens.

### Navigation

```text
RootLayout (Redux Provider + ThemeProvider + auth guard)
├── Unauthenticated stack
│   ├── /                   Welcome
│   ├── /login              Login
│   ├── /register           Create Account
│   └── /forgot-password    Forgot Password
└── Protected routes (requires authenticated session)
    ├── (tabs)              Custom floating pill bottom tab bar
    │   ├── /home           Home Feed
    │   ├── /favourites     Favourites
    │   └── /profile        Profile & Dark Mode
    └── /details/[id]       Article Details (typed id param)
```

### State management

| State | Where | Persisted |
|---|---|---|
| Signed-in user & session status | `authSlice` | Tokens in `expo-secure-store` |
| Favourites list | `favouritesSlice` | AsyncStorage (`@orbitx/favourites`) via listener middleware |
| Network status & last sync | `offlineSlice` | Feed & article caches in AsyncStorage (`cacheStorage.ts`) |
| Dark / Light / System theme | `ThemeContext` | AsyncStorage (`@orbitx/theme-preference`) |

**Why Redux Toolkit with `createAsyncThunk` and listener middleware:** the authentication flow needs multi-step imperative logic (reading tokens from `SecureStore`, calling `GET /auth/me`, falling back to `POST /auth/refresh`, saving rotated tokens, and clearing storage on failure). `createAsyncThunk` keeps those steps straightforward and easy to test. Favourites persistence runs in `createListenerMiddleware` in [src/store/index.ts](src/store/index.ts), so reducers stay pure and UI components only dispatch actions.

## Testing

```bash
npm test
```

All 8 test suites (**34 tests**) run with mocked `fetch`, `AsyncStorage`, and `secureStorage` (no live network required):

| Test file | What it checks |
|---|---|
| [authSchemas.test.ts](src/features/auth/__tests__/authSchemas.test.ts) | Login username/password rules, registration username format, password match, and future birth date rejection |
| [authSlice.test.ts](src/features/auth/__tests__/authSlice.test.ts) | Login fulfilled, logout clearing session, `clearError`, and `restoreSession` |
| [authApi.test.ts](src/features/auth/__tests__/authApi.test.ts) | Direct DummyJSON `/auth/login`, invalid credential errors, and `/users/add` excluding `confirmPassword` |
| [spaceNewsApi.test.ts](src/features/home/__tests__/spaceNewsApi.test.ts) | Spaceflight News v4 & NASA Image Library mapping, category fetch, interleaving without duplicates, and date formatting |
| [detailsApi.test.ts](src/features/details/__tests__/detailsApi.test.ts) | SNAPI numeric ID fetch, NASA `nasa-` ID fetch, 404/503 error handling, and full date formatting |
| [favouritesSlice.test.ts](src/features/favourites/store/favouritesSlice.test.ts) | Initial state, add, duplicate prevention, remove, toggle, restore, and clear |
| [offlineSlice.test.ts](src/features/offline/store/offlineSlice.test.ts) | Initial online state, `setOnlineStatus`, and `updateLastSync` |
| [cacheStorage.test.ts](src/features/offline/storage/cacheStorage.test.ts) | Saving/loading feed (24h TTL) and article (7d TTL) caches, and safe handling of corrupted JSON |

## Key decisions

1. **I used Redux Toolkit thunks and listener middleware instead of RTK Query.** Session restoration has to read from `expo-secure-store`, verify `/auth/me`, optionally call `/auth/refresh`, save the new token, and fall back to clearing storage if refresh fails. Writing that flow in `createAsyncThunk` was clearer than forcing it into RTK Query endpoints, and using `createListenerMiddleware` keeps AsyncStorage persistence out of the UI and reducers.
2. **I grouped folders by feature.** Each feature (`auth`, `home`, `details`, `favourites`, `offline`) owns its API client, slice, hooks, components, and tests. Shared primitives (`PrimaryButton`, `OrbitXLogo`), theme tokens, and `secureStorage` live in shared folders.
3. **Tokens go in `expo-secure-store`; non-sensitive data goes in AsyncStorage.** Access and refresh tokens are sensitive, so they are stored only in Android Keystore / iOS Keychain via `expo-secure-store`. Favourites, offline caches, and theme preferences are not secret, so AsyncStorage is appropriate.
4. **Offline-first caching keeps expired data readable when offline.** The feed cache has a 24-hour TTL and article details have a 7-day TTL (capped at 50 items). If a cache is expired while offline, the app still shows it so the user is never stuck on a blank screen, and automatically refreshes as soon as NetInfo reports the device is back online.
5. **Details receives only the item `id`.** Navigating to `/details/[id]` passes only the string ID (`42001` for Spaceflight News or `nasa-PIA...` for NASA), so the Details screen loads or reads from cache independently of whichever tab opened it.
6. **I combined Spaceflight News API v4 with the NASA Image Library API.** Both are free and require no API key. Spaceflight News provides live mission and launch news, while NASA's Image Library (`year_start=2024`) powers the Planets, Galaxies, and Discover categories with real space imagery.
