import { NETWORK_STATUS } from '../actionTypes';

const initialState = {
  isDisconnected: false,
};

export default function network(state = initialState, action) {
  switch (action.type) {
    case NETWORK_STATUS.SERVER_DISCONNECTED:
      return { isDisconnected: true };

    case NETWORK_STATUS.SERVER_CONNECTED:
      return { isDisconnected: false };

    default:
      return state;
  }
}
