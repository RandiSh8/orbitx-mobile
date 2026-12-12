import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';

import { authReducer } from '@/features/auth/store/authSlice';
import {
  addFavourite,
  clearFavourites,
  favouritesReducer,
  removeFavourite,
  toggleFavourite,
} from '@/features/favourites/store/favouritesSlice';
import {
  clearStoredFavourites,
  saveFavourites,
} from '@/features/favourites/utils/favouritesStorage';
import { offlineReducer } from '@/features/offline/store/offlineSlice';

const favouritesPersistenceMiddleware = createListenerMiddleware();

favouritesPersistenceMiddleware.startListening({
  matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite, clearFavourites),
  effect: async (action, listenerApi) => {
    if (clearFavourites.match(action)) {
      await clearStoredFavourites();
      return;
    }

    const state = listenerApi.getState() as { favourites: { items: Parameters<typeof saveFavourites>[0] } };
    await saveFavourites(state.favourites.items);
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    offline: offlineReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(favouritesPersistenceMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
