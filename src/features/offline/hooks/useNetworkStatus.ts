import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { useEffect } from 'react';

import { setOnlineStatus } from '@/features/offline/store/offlineSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

function resolveOnlineState(state: NetInfoState): boolean {
  if (state.isConnected === false) {
    return false;
  }
  if (state.isInternetReachable === false) {
    return false;
  }
  return Boolean(state.isConnected ?? true);
}

/**
 * Subscribes once at the root layout to keep Redux `state.offline` synchronized
 * with live device network changes.
 */
export function useNetworkStatusMonitor(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleStateChange = (state: NetInfoState) => {
      dispatch(
        setOnlineStatus({
          isOnline: resolveOnlineState(state),
          connectionType: state.type,
        })
      );
    };

    void NetInfo.fetch().then(handleStateChange);
    const unsubscribe = NetInfo.addEventListener(handleStateChange);

    return () => {
      unsubscribe();
    };
  }, [dispatch]);
}

/**
 * Reads current connectivity status and last sync timestamp from Redux.
 */
export function useNetworkStatus() {
  const { isOnline, connectionType, lastSyncTime } = useAppSelector((state) => state.offline);

  return {
    isOnline,
    connectionType,
    lastSyncTime,
  };
}

