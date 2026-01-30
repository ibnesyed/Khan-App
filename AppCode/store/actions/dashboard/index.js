import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
import { store } from "../../../store";
import { setServerOffline, setServerOnline } from '../serverStatus';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signOut } from '../auth/index';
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

    const res = await httpRequest.get(
      `mobile/FleetDashboard2?regCode=${token}&fc=274&f=Y`
    );

    const userRemarks = (res.data?.userRemarks || "NA").trim();

    // 🚨 FORCE LOGOUT CASE
    if (userRemarks !== "NA") {
      await AsyncStorage.setItem("USER_REMARKS_MESSAGE", userRemarks);
      dispatch(signOut());
      return;
    }

    // ✅ Normal successful response
    const dashBoardData = res.data?.data?.DashBoard?.[0] || {};
    const drivingBehaviourData = res.data?.data?.DrivingBehaviour || [];

    // Cache only VALID data
    await AsyncStorage.setItem(cacheKey, JSON.stringify(res.data));

    dispatch({
      type: GET_DASHBOARD_DATA.success,
      DashBoard: dashBoardData,
      DrivingBehaviour: drivingBehaviourData,
    });

    dispatch({ type: "SET_SERVER_ONLINE" });

    return res.data;

  } catch (error) {
    const isNetworkError = error.message?.includes("Network");

    if (isNetworkError) {
      dispatch({ type: "SET_SERVER_OFFLINE" });

      const cachedStr = await AsyncStorage.getItem(cacheKey);
      if (cachedStr) {
        const cachedData = JSON.parse(cachedStr);

        dispatch({
          type: GET_DASHBOARD_DATA.success,
          DashBoard: cachedData?.data?.DashBoard?.[0] || {},
          DrivingBehaviour: cachedData?.data?.DrivingBehaviour || [],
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

    // ✅ Extract ONLY TripsFuelSummary
    const tripsFuelSummary =
      res?.data?.data?.TripsFuelSummary?.[0] || null;

    // ✅ Save cache
    await AsyncStorage.setItem(
      cacheKey,
      JSON.stringify(tripsFuelSummary)
    );

    // ✅ Success
    dispatch({
      type: GET_DASHBOARD_Detail_DATA.success,
      TripsFuelSummary: tripsFuelSummary,
    });

    // ✅ Server is online
    dispatch(setServerOnline());

    return tripsFuelSummary;

  } catch (error) {
    const isNetworkError = error?.message?.includes("Network");

    if (isNetworkError) {
      // 🔒 Lock offline banner
      dispatch(setServerOffline());

      // 🔁 Try cache
      const cachedStr = await AsyncStorage.getItem(cacheKey);

      if (cachedStr) {
        const cachedData = JSON.parse(cachedStr);

        dispatch({
          type: GET_DASHBOARD_Detail_DATA.success,
          TripsFuelSummary: cachedData,
        });

        return cachedData;
      }

      // ✅ VERY IMPORTANT → stop loader
      dispatch({ type: GET_DASHBOARD_Detail_DATA.failed });
      return null;
    }

    // ❌ Non-network error
    dispatch({ type: GET_DASHBOARD_Detail_DATA.failed });
    dispatch(setToast("error", error.message));
    return null;
  }
};




export const getDashboardAlertsData = () => async (dispatch) => {
  dispatch({ type: GET_DASHBOARD_ALERTS_DATA.start });
  const cacheKey = "DASHBOARD_ALERTS_CACHE";

  try {
    const token = store.getState().auth.token;
    const res = await httpRequest.get(`dashboard/alerts2?regCode=${token}`);

    // ⚡ Adjusted to match your new API structure
    const alerts = Array.isArray(res.data.data) ? res.data.data : [];

    // Save to cache
    await AsyncStorage.setItem(cacheKey, JSON.stringify(alerts));

    // Dispatch to reducer
    dispatch({ type: GET_DASHBOARD_ALERTS_DATA.success, DashboardAlerts: alerts });

    // Set server online
    dispatch({ type: 'SET_SERVER_ONLINE' });

    return alerts;

  } catch (error) {
    const isNetworkError = error.message.includes("Network");

    if (isNetworkError) {
      dispatch({ type: 'SET_SERVER_OFFLINE' });

      // Load from cache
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
    // get auth token
    const token = store.getState().auth.token;

    // make API call
    const res = await httpRequest.get(`mobile/FleetFenceOutList2?regCode=${token}`);

    // 🔹 log raw response for debugging
    console.log("FULL API RESPONSE 👉", JSON.stringify(res.data, null, 2));

    // check if API returned an error
    if (res?.data?.error) {
      throw new Error(res.data.error);
    }

    // normalize data array for Redux
    const responseData =
      res?.data?.data?.data ||   // nested data
      res?.data?.data ||         // normal data
      res?.data ||               // direct array
      [];

    // ensure it's an array
    const finalData = Array.isArray(responseData) ? responseData : [];

    // dispatch success
    dispatch({
      type: GET_OutOfZone.success,
      OutOfZoneList: finalData,
    });

  } catch (error) {
    // show toast
    dispatch(setToast("error", error.message || "Something went wrong"));

    // dispatch failed
    dispatch({ type: GET_OutOfZone.failed });
  }
};

export const getTodayTrips = () => async (dispatch) => {
  dispatch({ type: GET_Today_Trip.start });

  try {
    const token = store.getState().auth.token;

    const res = await httpRequest.get(`mobile/FleetTrips2?regCode=${token}`);

    console.log("Today Trips API Response:", res);

    // Check for error returned by API
    if (res?.data?.error) {
      throw new Error(res.data.error);
    }

    // Ensure data array exists
    const trips = res?.data?.data;
    if (!trips || !Array.isArray(trips)) {
      throw new Error("No trips data available");
    }

    // Dispatch trips
    dispatch({ type: GET_Today_Trip.success, TodayTrips: trips });
  } catch (error) {
    dispatch(setToast("error", error.message || "Failed to fetch trips"));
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