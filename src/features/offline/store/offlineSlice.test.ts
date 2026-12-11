/// <reference types="jest" />
import {
  initialOfflineState,
  offlineReducer,
  setOnlineStatus,
  updateLastSync,
} from '@/features/offline/store/offlineSlice';

describe('offlineSlice', () => {
  it('returns the initial state', () => {
    const state = offlineReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(initialOfflineState);
    expect(state.isOnline).toBe(true);
    expect(state.lastSyncTime).toBeUndefined();
  });

  it('setOnlineStatus updates connectivity status and connection type', () => {
    const offline = offlineReducer(
      initialOfflineState,
      setOnlineStatus({ isOnline: false, connectionType: 'none' })
    );
    expect(offline.isOnline).toBe(false);
    expect(offline.connectionType).toBe('none');

    const online = offlineReducer(offline, setOnlineStatus(true));
    expect(online.isOnline).toBe(true);
  });

  it('updateLastSync records the latest synchronization timestamp', () => {
    const iso = '2026-12-11T17:00:00.000Z';
    const next = offlineReducer(initialOfflineState, updateLastSync(iso));
    expect(next.lastSyncTime).toBe(iso);
  });
});

