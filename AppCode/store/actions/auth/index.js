import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
// import { sendFCMTokenToServer } from '../fcm';
import { store } from "../../../store";
import AsyncStorage from '@react-native-async-storage/async-storage';

const { SING_IN, SING_OUT, CHANGE_PASSWORD, SET_FUEL_PRICE } = types

export const signOut = () => async (dispatch) => {
  const token = await store.getState().auth.token
  // const cmpId = await store.getState().auth.cmpId


  console.log("Web Token: ", token);

  try {
    const res = await httpRequest.get(`user/logout2?regCode=${token}`)
    await AsyncStorage.removeItem('token')
    await AsyncStorage.removeItem('TripsSummary');
    await AsyncStorage.removeItem('DriverActivityDetailObj');

    dispatch({ type: SING_OUT.success });
    return;
  } catch (error) {
    dispatch({ type: SING_OUT.failed });
  }
};




export const signIn = (data) => async (dispatch) => {
   console.log("SIGN_IN_FUNCTION_CALLED");

  const { userName, password, deviceID } = data;

  dispatch({ type: SING_IN.start });
  try {
    const fcmToken = await store.getState().fcm.fcmToken
    const token = await store.getState().auth.token
console.log(
      "SIGN_IN_REQUEST_DATA",
      "uname:", userName,
      "pwd:", password,
      "deviceID:", deviceID,
      "token:", token,
      "fcm:", fcmToken
    );

  
    
    const res = await httpRequest.get(
  `user/Verify3?UserName=${userName}&Password=${password}&SystemId=${deviceID}&regCode=${token || "NA"}&firebaseToken=${fcmToken}`,
  { timeout: 10000 }
);


  
    
    if (res && res.data && res.data.error) {
      throw new Error(res.data.error)
    }
    if (res && res.data && res.data.token && res.data.token === "NA") {
      throw new Error("Invalid response from server")
    }
    if (res && res.data && res.data.token && res.data.token !== "NA") {
     
      dispatch({ 
        type: SING_IN.success, 
        token: res.data.token,
        cmpId: res.data.cmpId, 
        user: { userName, password }, 
        company: res?.data?.company || "NA" });

    }
  } catch (error) {
    console.log("my custome error", error);
    dispatch(setToast("error", error.message))
    dispatch({ type: SING_IN.failed });
  }
};


export const changePassword = (data, callback) => async (dispatch) => {
  const { userName, oldPassword, newPassword } = data;
  dispatch({ type: CHANGE_PASSWORD.start });
  try {
   
    const res = await httpRequest.get(`user/changePwd?uname=${userName}&oldpwd=${oldPassword}&newpwd=${newPassword}`)
    if (res?.data?.toLowerCase().indexOf("success") !== -1) {
      dispatch({ type: CHANGE_PASSWORD.success });
      if (callback) {
        callback()
      }
    } else {
      dispatch({ type: CHANGE_PASSWORD.failed });
      dispatch(setToast("error", res.data))
    }
    return;
  } catch (error) {
    dispatch(setToast("error", error?.message || "Network Error"))
    dispatch({ type: CHANGE_PASSWORD.failed });
  }
};

export const setFuelPrice = (fuelPrice) => async (dispatch) => {
  // console.log(fuelPrice)
  dispatch({ type: SET_FUEL_PRICE.success, fuelPrice });

}