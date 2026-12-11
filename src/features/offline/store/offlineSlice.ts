import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { OfflineState } from '@/features/offline/types/offlineTypes';

export const initialOfflineState: OfflineState = {
  isOnline: true,
  connectionType: 'unknown',
  lastSyncTime: undefined,
};

export type OnlineStatusPayload =
  | boolean
  | {
      isOnline: boolean;
      connectionType?: string;
    };

const offlineSlice = createSlice({
  name: 'offline',
  initialState: initialOfflineState,
  reducers: {
    setOnlineStatus(state, action: PayloadAction<OnlineStatusPayload>) {
      if (typeof action.payload === 'boolean') {
        state.isOnline = action.payload;
      } else {
        state.isOnline = action.payload.isOnline;
        if (action.payload.connectionType) {
          state.connectionType = action.payload.connectionType;
        }
      }
    },
    updateLastSync(state, action: PayloadAction<string | undefined>) {
      state.lastSyncTime = action.payload ?? new Date().toISOString();
    },
  },
});

export const { setOnlineStatus, updateLastSync } = offlineSlice.actions;
export const offlineReducer = offlineSlice.reducer;

