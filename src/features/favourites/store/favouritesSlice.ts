import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type {
  FavouriteArticle,
  FavouritesState,
} from '@/features/favourites/types/favouriteTypes';
import { loadFavourites } from '@/features/favourites/utils/favouritesStorage';

export const initialFavouritesState: FavouritesState = {
  items: [],
  hydrated: false,
};

export const restoreFavourites = createAsyncThunk<FavouriteArticle[]>(
  'favourites/restoreFavourites',
  async () => {
    return await loadFavourites();
  }
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    addFavourite(state, action: PayloadAction<FavouriteArticle>) {
      const exists = state.items.some((item) => item.id === action.payload.id);
      if (!exists) {
        state.items.unshift(action.payload);
      }
    },
    removeFavourite(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    toggleFavourite(state, action: PayloadAction<FavouriteArticle>) {
      const existingIndex = state.items.findIndex((item) => item.id === action.payload.id);
      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.unshift(action.payload);
      }
    },
    setFavourites(state, action: PayloadAction<FavouriteArticle[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
    clearFavourites(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.hydrated = true;
      })
      .addCase(restoreFavourites.rejected, (state) => {
        state.hydrated = true;
      });
  },
});

export const {
  addFavourite,
  removeFavourite,
  toggleFavourite,
  setFavourites,
  clearFavourites,
} = favouritesSlice.actions;

export const favouritesReducer = favouritesSlice.reducer;

