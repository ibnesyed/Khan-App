import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
import { store } from "../../../store";
const { SEND_COMMAND } = types

export const immoblizerOnCommand = (data) => async (dispatch) => {
    const {  DeviceId,  } = data;
    dispatch({ type: SEND_COMMAND.start });
    const token = await store.getState().auth.token
    const cmpId = store.getState().auth.cmpId;
   
    try {
     
        const res = await httpRequest.get(`mobile/CmdImoblizerOn2?cmpId=${cmpId}&deviceId=${DeviceId}`)
        if (res?.data?.error) {
            throw new Error(res.data.error)
        }
        if (res?.data?.message === "sent") {
            dispatch(setToast("success", "Command Sent"))
            dispatch({ type: SEND_COMMAND.success });
        } else {
            dispatch(setToast("error", res?.data?.message || "Error"))
            dispatch({ type: SEND_COMMAND.failed });
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: SEND_COMMAND.failed });
    }
};

export const locationCommand = (data) => async (dispatch) => {
    const {  DeviceId, tpin } = data;
    dispatch({ type: SEND_COMMAND.start });
    const token = await store.getState().auth.token
    const cmpId = await store.getState().auth.cmpId

    try {
     
        const res = await httpRequest.get(`mobile/CmdLocation2?cmpId=${cmpId}&deviceId=${DeviceId}`)
    
        if (res?.data?.error) {
            throw new Error(res.data.error)
        }
        if (res?.data?.message === "sent") {
            dispatch(setToast("success", "Command Sent"))
            dispatch({ type: SEND_COMMAND.success });
        } else {
            dispatch(setToast("error", res?.data?.message || "Error"))
            dispatch({ type: SEND_COMMAND.failed });
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: SEND_COMMAND.failed });
    }
};

export const immoblizerOffCommand = (data) => async (dispatch) => {
    const {  DeviceId, tpin } = data;
    dispatch({ type: SEND_COMMAND.start });
    const token = await store.getState().auth.token
     const cmpId = await store.getState().auth.cmpId
    try {
       
        const res = await httpRequest.get(`mobile/CmdImoblizerOff2?cmpId=${cmpId}&deviceId=${DeviceId}`)
      
        if (res?.data?.error) {
            throw new Error(res.data.error)
        }
        if (res?.data?.message === "sent") {
            dispatch(setToast("success", "Command Sent"))
            dispatch({ type: SEND_COMMAND.success });
        } else {
            dispatch(setToast("error", res?.data?.message || "Error"))
            dispatch({ type: SEND_COMMAND.failed });
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: SEND_COMMAND.failed });
    }
};