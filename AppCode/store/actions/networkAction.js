import { NETWORK_STATUS } from '../actionTypes';

export const serverConnected = () => ({
  type: NETWORK_STATUS.SERVER_CONNECTED,
});

export const serverDisconnected = () => ({
  type: NETWORK_STATUS.SERVER_DISCONNECTED,
});