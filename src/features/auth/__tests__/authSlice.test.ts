/// <reference types="jest" />
import {
  authReducer,
  clearError,
  initialAuthState,
} from '@/features/auth/store/authSlice';
import {
  loginUser,
  logoutUser,
  restoreSession,
} from '@/features/auth/store/authThunks';
import type { AuthUser } from '@/features/auth/types/authTypes';

jest.mock('@/services/secureStorage', () => ({
  saveAuthTokens: jest.fn(),
  getAuthTokens: jest.fn(),
  clearAuthTokens: jest.fn(),
}));

const mockUser: AuthUser = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
};

describe('authReducer', () => {
  it('handles loginUser.fulfilled by setting authenticated user and clearing error', () => {
    const pendingState = authReducer(
      { ...initialAuthState, error: 'Previous error' },
      loginUser.pending('req-1', { username: mockUser.username, password: 'secret' })
    );
    expect(pendingState.loading).toBe(true);
    expect(pendingState.error).toBeNull();

    const fulfilledState = authReducer(
      pendingState,
      loginUser.fulfilled(mockUser, 'req-1', { username: mockUser.username, password: 'secret' })
    );
    expect(fulfilledState.loading).toBe(false);
    expect(fulfilledState.status).toBe('authenticated');
    expect(fulfilledState.user).toEqual(mockUser);
    expect(fulfilledState.error).toBeNull();
  });

  it('handles logoutUser.fulfilled by clearing authenticated user and resetting status', () => {
    const authenticatedState = {
      ...initialAuthState,
      user: mockUser,
      status: 'authenticated' as const,
      isRestoringSession: false,
    };

    const loggedOutState = authReducer(
      authenticatedState,
      logoutUser.fulfilled(undefined, 'req-2')
    );

    expect(loggedOutState.user).toBeNull();
    expect(loggedOutState.status).toBe('unauthenticated');
    expect(loggedOutState.loading).toBe(false);
    expect(loggedOutState.error).toBeNull();
  });

  it('handles clearError and restoreSession.fulfilled safely', () => {
    const errored = {
      ...initialAuthState,
      error: 'Invalid username or password.',
    };
    expect(authReducer(errored, clearError()).error).toBeNull();

    const restored = authReducer(
      initialAuthState,
      restoreSession.fulfilled(mockUser, 'req-3')
    );
    expect(restored.isRestoringSession).toBe(false);
    expect(restored.status).toBe('authenticated');
    expect(restored.user).toEqual(mockUser);
  });
});
