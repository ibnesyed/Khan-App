import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
import { store } from "../../../store";
const { GET_TRIP_REPLAY_DATA, GET_HISTORY_REPLAY_DATA, SET_DATE_TIME_FROM, SET_DATE_TIME_TO, CLEAR_DATE_TIME, GET_ONE_TRIP_DETAILS } = types


export const setDateTimeFrom = (value) => async (dispatch) => {
    try {
        dispatch({ type: SET_DATE_TIME_FROM.success, dateTimeFrom: value });
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: CLEAR_DATE_TIME.success });
    }
}

export const setDateTimeTo = (value, callback) => async (dispatch) => {
    try {
        dispatch({ type: SET_DATE_TIME_TO.success, dateTimeTo: value });
        if (callback) {
            callback()
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: CLEAR_DATE_TIME.success });
    }
}

export const clearDateTime = () => async (dispatch) => {
    dispatch({ type: CLEAR_DATE_TIME.success });
}



export const getVehicleHistoryReplayData = (obj, callback) => async (dispatch) => {
  const { VehicleId, dateTimeFrom, dateTimeTo } = obj;

  const token = store.getState().auth.token;
  const cmpId = store.getState().auth.cmpId;

  dispatch({ type: GET_HISTORY_REPLAY_DATA.start });

  try {
    const res = await httpRequest.get(
      `mobile/VehicleHistoryReplay3?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}`
    );

    // 🔴 New error handling
    if (res?.data?.error) {
      throw new Error(res.data.error);
    }

    const replayData = res?.data?.data;

    // 🔴 Validate TripReplay
    if (replayData?.TripReplay?.length) {
      dispatch({
        type: GET_HISTORY_REPLAY_DATA.success,
        tripData: replayData, // ✅ important change
      });
      callback?.(true);
    } else {
      dispatch(setToast("error", "Data not found"));
      dispatch({ type: GET_HISTORY_REPLAY_DATA.failed });
      callback?.(false);
    }

  } catch (error) {
    dispatch(setToast("error", error.message));
    dispatch({ type: GET_HISTORY_REPLAY_DATA.failed });
    callback?.(false);
  }
};


export const getTripReplayList = (obj, callback) => async (dispatch) => {
  const { VehicleId, dateTimeFrom, dateTimeTo, fuelUnitPrice } = obj;

  const token = store.getState().auth.token;
  const cmpId = store.getState().auth.cmpId;

  dispatch({ type: GET_TRIP_REPLAY_DATA.start });

  try {
    const res = await httpRequest.get(
      `mobile/VehicleTrips2?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}&fuelUnitPrice=${fuelUnitPrice}`
    );

    // 🔴 New error handling
    if (res?.data?.error) {
      throw new Error(res.data.error);
    }

    const tripList = res?.data?.data;

    if (Array.isArray(tripList) && tripList.length > 0) {
      dispatch({
        type: GET_TRIP_REPLAY_DATA.success,
        TripReplayList: tripList, // ✅ changed
      });
      callback?.(true);
    } else {
      dispatch(setToast("error", "Data not found"));
      dispatch({ type: GET_TRIP_REPLAY_DATA.failed });
      callback?.(false);
    }

  } catch (error) {
    dispatch(setToast("error", error.message));
    dispatch({ type: GET_TRIP_REPLAY_DATA.failed });
    callback?.(false);
  }
};


export const getTripReplay = (obj, selectedDataForOneTrip, callback) => async (dispatch) => {
  const { VehicleId, dateTimeFrom, dateTimeTo } = obj;

  const token = store.getState().auth.token;
  const cmpId = store.getState().auth.cmpId;

  dispatch({ type: GET_ONE_TRIP_DETAILS.start });

  try {
    const res = await httpRequest.get(
      `mobile/VehicleTripReplay2?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}`
    );

    // 🔴 New error handling
    if (res?.data?.error) {
      throw new Error(res.data.error);
    }

    const oneTripData = res?.data?.data;

    if (Array.isArray(oneTripData) && oneTripData.length > 0) {
      dispatch({
        type: GET_ONE_TRIP_DETAILS.success,
        OneTripData: oneTripData, // ✅ changed
        selectedDataForOneTrip,
      });
      callback?.(true);
    } else {
      dispatch(setToast("error", "Data not found"));
      dispatch({ type: GET_ONE_TRIP_DETAILS.failed });
      callback?.(false);
    }

  } catch (error) {
    dispatch(setToast("error", error.message));
    dispatch({ type: GET_ONE_TRIP_DETAILS.failed });
    callback?.(false);
  }
};


export const clearOneTripReplay = () => async (dispatch) => {
    dispatch({ type: GET_ONE_TRIP_DETAILS.success, OneTripData: [], selectedDataForOneTrip: {}});
}