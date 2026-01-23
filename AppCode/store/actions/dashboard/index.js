import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
import { store } from "../../../store";
import { setServerOffline, setServerOnline } from '../serverStatus';
import AsyncStorage from '@react-native-async-storage/async-storage';
const { GET_DASHBOARD_DATA, GET_DASHBOARD_Detail_DATA, GET_DASHBOARD_ALERTS_DATA, GET_OutOfZone, GET_Today_Trip, GET_OverDue } = types



const now = new Date();
const datetime2 = now.toISOString().slice(0, 19).replace("T", " "); // current time
const datetime1 = new Date(now.getTime() - 24*60*60*1000)  // 24 hrs ago
                    .toISOString()
                    .slice(0, 19)
                    .replace("T", " ");


export const getDashboardData = () => async (dispatch) => {
  dispatch({ type: GET_DASHBOARD_DATA.start });
  const cacheKey = "DASHBOARD_DATA_CACHE";

  try {
    const token = store.getState().auth.token;
    const res = await httpRequest.get(`mobile/FleetDashboard2?regCode=${token}&fc=274&f=Y`);

    await AsyncStorage.setItem(cacheKey, JSON.stringify(res.data));

    dispatch({
      type: GET_DASHBOARD_DATA.success,
      DrivingBehaviour: res.data.DrivingBehaviour,
      DashBoard: res.data.DashBoard[0],
    });

    // ✅ Server online (only if live API succeeds)
    dispatch({ type: 'SET_SERVER_ONLINE' });

    return res.data;

  } catch (error) {
    const isNetworkError = error.message.includes("Network");

    if (isNetworkError) {
      // ❌ Network error → lock banner
      dispatch({ type: 'SET_SERVER_OFFLINE' });

      const cachedStr = await AsyncStorage.getItem(cacheKey);
      if (cachedStr) {
        const cachedData = JSON.parse(cachedStr);
        dispatch({
          type: GET_DASHBOARD_DATA.success,
          DrivingBehaviour: cachedData.DrivingBehaviour,
          DashBoard: cachedData.DashBoard[0],
        });
        return cachedData;
      }
      return null;
    }

    dispatch({ type: GET_DASHBOARD_DATA.failed });
    dispatch(setToast("error", error.message));
  }
};


export const getDashboarddetaildata = () => async (dispatch) => {
  dispatch({ type: GET_DASHBOARD_Detail_DATA.start });
  const cacheKey = "DASHBOARD_DETAIL_CACHE";

  try {
    const token = store.getState().auth.token;
    const res = await httpRequest.get(
      `mobile/FleetTripSummaryByRC?regCode=${token}&fc=274`
    );

    const payload = {
      TripsSummary: res.data.TripsSummary?.[0] || {},
      DriverActivityDetail: res.data.DrivingBehaviour || [],
    };

    // Save cache
    await AsyncStorage.setItem(cacheKey, JSON.stringify(payload));

    dispatch({
      type: GET_DASHBOARD_Detail_DATA.success,
      TripsSummary: payload.TripsSummary,
      DriverActivityDetail: payload.DriverActivityDetail,
    });

    // ✅ Server is online
    dispatch(setServerOnline());

    return payload;
  } catch (error) {
    const isNetworkError = error.message?.includes("Network");

    if (isNetworkError) {
      dispatch(setServerOffline());

      // Load cached data if available
      const cachedStr = await AsyncStorage.getItem(cacheKey);
      if (cachedStr) {
        const cachedData = JSON.parse(cachedStr);
        dispatch({
          type: GET_DASHBOARD_Detail_DATA.success,
          TripsSummary: cachedData.TripsSummary,
          DriverActivityDetail: cachedData.DriverActivityDetail,
        });
        return cachedData;
      }
      return null;
    }

    dispatch({ type: GET_DASHBOARD_Detail_DATA.failed });
    dispatch(setToast("error", error.message));
  }
};



export const getDashboardAlertsData = () => async (dispatch) => {
  dispatch({ type: GET_DASHBOARD_ALERTS_DATA.start });
  const cacheKey = "DASHBOARD_ALERTS_CACHE";

  try {
    const token = store.getState().auth.token;
    const res = await httpRequest.get(`dashboard/alerts2?regCode=${token}`);

    const alerts = Array.isArray(res.data.table) ? res.data.table : [];
    await AsyncStorage.setItem(cacheKey, JSON.stringify(alerts));

    dispatch({ type: GET_DASHBOARD_ALERTS_DATA.success, DashboardAlerts: alerts });

    dispatch({ type: 'SET_SERVER_ONLINE' });

    return alerts;

  } catch (error) {
    const isNetworkError = error.message.includes("Network");

    if (isNetworkError) {
      dispatch({ type: 'SET_SERVER_OFFLINE' });

      const cachedStr = await AsyncStorage.getItem(cacheKey);
      const cachedAlerts = cachedStr ? JSON.parse(cachedStr) : [];
      if (cachedAlerts.length) {
        dispatch({
          type: GET_DASHBOARD_ALERTS_DATA.success,
          DashboardAlerts: cachedAlerts,
        });
      }
      return cachedAlerts;
    }

    dispatch({ type: GET_DASHBOARD_ALERTS_DATA.failed });
    dispatch(setToast("error", error.message));
  }
};









export const getFLeetOutOfZone = () => async (dispatch) => {
    dispatch({ type: GET_OutOfZone.start });
    try {
        const token = await store.getState().auth.token
       

        const res = await httpRequest.get(`mobile/FleetFenceOutList?regCode=${token}`)
        if (res && res.data && res.data.error || res.data.Message) {
            throw new Error(res.data.error || res.data.Message)
        }
        if (res && res.data && Array.isArray(res.data) && res.data[0] && res.data[0].Message) {
            throw new Error(res.data[0].Message)
        }
        if (res && res.data) {
            let data = res.data
            dispatch({ type: GET_OutOfZone.success, OutOfZoneList: data });
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: GET_OutOfZone.failed });
    }
};

export const getTodayTrips = () => async (dispatch) => {
    dispatch({ type: GET_Today_Trip.start });
    try {
        const token = await store.getState().auth.token
        

        const res = await httpRequest.get(`mobile/FleetTrips2?regCode=${token}`)
        if (res && res.data && res.data.error || res.data.Message) {
            throw new Error(res.data.error || res.data.Message)
        }
        if (res && res.data && Array.isArray(res.data) && res.data[0] && res.data[0].Message) {
            throw new Error(res.data[0].Message)
        }
        if (res && res.data) {
            let data = res.data
            dispatch({ type: GET_Today_Trip.success, TodayTrips: data });
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: GET_Today_Trip.failed });
    }
};

export const getOverDue = () => async (dispatch) => {
    dispatch({ type: GET_OverDue.start });
    try {
        const token = await store.getState().auth.token
       

        const res = await httpRequest.get(`mobile/FleetExpiredList?regCode=${token}`)
        if (res && res.data && res.data.error || res.data.Message) {
            throw new Error(res.data.error || res.data.Message)
        }
        if (res && res.data && Array.isArray(res.data) && res.data[0] && res.data[0].Message) {
            throw new Error(res.data[0].Message)
        }
        if (res && res.data) {
            let data = res.data
            dispatch({ type: GET_OverDue.success, OverDueList: data });
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: GET_OverDue.failed });
    }
};