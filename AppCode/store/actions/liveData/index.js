import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
import { store } from "../../../store";
const { GET_LIVE_DATA, ADD_FILTER, GET_SINGLE_VEHICLE_DATA, GET_TRIP_REPLAY_DATA, GET_DEVICE_DETAILS } = types

export const getDeviceDetailsByID = (DeviceId, callback) => async (dispatch) => {
  dispatch({ type: GET_DEVICE_DETAILS.start });

  try {
    const token = store.getState().auth.token;

    const res = await httpRequest.get(
      `mobile/DeviceDetailByRC?regCode=${token}&deviceId=${DeviceId}`
    );

    // 🔴 Error handling (new structure)
    if (res?.data?.error) {
      throw new Error(res.data.error);
    }

    // 🔴 Validate data array
    if (!Array.isArray(res?.data?.data) || res.data.data.length === 0) {
      throw new Error("No device details found");
    }

    // ✅ Extract device details
    const deviceDetails = res.data.data[0];

    dispatch({
      type: GET_DEVICE_DETAILS.success,
      deviceDetails,
    });

    callback?.(true);

  } catch (error) {
    dispatch(setToast("error", error.message));
    dispatch({ type: GET_DEVICE_DETAILS.failed });
  }
};


export const getLiveData = () => async (dispatch) => {
  dispatch({ type: GET_LIVE_DATA.start });

  try {
    const token = store.getState().auth.token;

    const res = await httpRequest.get(
      `mobile/FleetStatus3?regCode=${token}&a=1`
    );

    // General error handling
    if (res?.data?.error || res?.data?.Message) {
      throw new Error(res.data.error || res.data.Message);
    }

    // New structure validation
    if (!Array.isArray(res?.data?.data)) {
      throw new Error("Invalid API response format");
    }

    const liveData = res.data.data;

    // Optional: handle empty array
    if (liveData.length === 0) {
      throw new Error("No live data available");
    }

    dispatch({ type: GET_LIVE_DATA.success, liveData });
    dispatch({ type: ADD_FILTER.success, filter: "" });

  } catch (error) {
    dispatch(setToast("error", error.message));
    dispatch({ type: GET_LIVE_DATA.failed });
  }
};


export const addFilterForLiveDataInReducer = (val) => async (dispatch) => {
    dispatch({ type: ADD_FILTER.success, filter: val });
}


export const getSingleVehicleData = (DeviceID, loading, callback) => async (dispatch) => {
  dispatch({ type: GET_SINGLE_VEHICLE_DATA.start, vehicle_loader: loading });

  try {
    const token = store.getState().auth.token;

    const res = await httpRequest.get(
      `mobile/DeviceStatusByRC?regCode=${token}&deviceId=${DeviceID}`
    );

    // Top-level API error
    if (res?.data?.error || res?.data?.Message) {
      throw new Error(res.data.error || res.data.Message);
    }

    // Validate new structure
    if (!Array.isArray(res?.data?.data)) {
      throw new Error("Invalid API response format");
    }

    const vehicleArray = res.data.data;

    // API-level message inside array
    if (vehicleArray[0]?.Message) {
      throw new Error(vehicleArray[0].Message);
    }

    const vehicle_data = vehicleArray[0];

    dispatch({
      type: GET_SINGLE_VEHICLE_DATA.success,
      vehicle_data,
    });

    if (callback) {
      callback(true);
    }

  } catch (error) {
    dispatch(setToast("error", error.message));
    dispatch({ type: GET_SINGLE_VEHICLE_DATA.failed });
  }
};

