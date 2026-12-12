import { createSlice } from '@reduxjs/toolkit';

import {
  loginUser,
  logoutUser,
  registerUser,
  restoreSession,
} from '@/features/auth/store/authThunks';
import type { AuthState } from '@/features/auth/types/authTypes';

export const initialAuthState: AuthState = {
  user: null,
  status: 'idle',
  loading: false,
  registerLoading: false,
  error: null,
  registrationNotice: null,
  isRestoringSession: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearRegistrationNotice(state) {
      state.registrationNotice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.status = 'authenticated';
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.status = 'unauthenticated';
        state.error = action.payload ?? 'Unable to sign in. Please try again.';
      })

      // Simulated Registration
      .addCase(registerUser.pending, (state) => {
        state.registerLoading = true;
        state.error = null;
        state.registrationNotice = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.registerLoading = false;
        state.error = null;
        state.registrationNotice = action.payload.message;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerLoading = false;
        state.registrationNotice = null;
        state.error = action.payload ?? 'Unable to submit registration. Please try again.';
      })

      // Session Restoration
      .addCase(restoreSession.pending, (state) => {
        state.isRestoringSession = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isRestoringSession = false;
        if (action.payload) {
          state.user = action.payload;
          state.status = 'authenticated';
        } else {
          state.user = null;
          state.status = 'unauthenticated';
        }
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isRestoringSession = false;
        state.user = null;
        state.status = 'unauthenticated';
      })

      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.status = 'unauthenticated';
        state.error = null;
        state.registrationNotice = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.status = 'unauthenticated';
        state.error = null;
      });
  },
});

export const { clearError, clearRegistrationNotice } = authSlice.actions;
export const authReducer = authSlice.reducer;

