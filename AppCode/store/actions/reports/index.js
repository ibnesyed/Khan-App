import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
import { store } from "../../../store";
const { GET_REPORT_ROLE, GET_HISTORY_REPORT_DATA, GET_TRIP_REPORT_DATA, GET_SUMMARY_REPORT_DATA, GET_AccumulativeTripsFuel_REPORT_DATA, GET_AssetCommands_REPORT_DATA, GET_AssetKilometer_REPORT_DATA, GET_AssetOverSpeed_REPORT_DATA, GET_IdleParked_REPORT_DATA } = types


export const getHistoryReport = (obj, callback) => async (dispatch) => {
    const { VehicleId, dateTimeFrom, dateTimeTo } = obj;
    const token = await store.getState().auth.token
    // const cmpId = await store.getState().auth.cmpId

   
    
    try {
       

        const res = await httpRequest.get(`mobile/PdfAssetHistorByRC?regCode=${token}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}`)
        if (res?.data?.Error && res.data.Error[0]?.Message) {
            dispatch(setToast("error", res?.data?.Error[0]?.Message))
            if (callback) {
                callback(false)
            }
        } else if (res?.data?.text) {
            // dispatch({ type: GET_HISTORY_REPORT_DATA.success, historyReport: res.data });
            if (callback) {
                callback(true, res.data.text)
            }
        }
        else {
            dispatch(setToast("error", "Data not found"))
            // dispatch({ type: GET_HISTORY_REPORT_DATA.failed });
            if (callback) {
                callback(false)
            }
        }
    } catch (error) {
        if (callback) {
            callback(false)
        }
        dispatch(setToast("error", error.message))
        // dispatch({ type: GET_HISTORY_REPORT_DATA.failed });
    }
}

export const getTripReport = (obj, callback) => async (dispatch) => {
    const { VehicleId, cmp_id, dateTimeFrom, dateTimeTo } = obj;
    const token = await store.getState().auth.token
    // dispatch({ type: GET_TRIP_REPORT_DATA.start });
   
    try {
        const res = await httpRequest.get(`mobile/ReportAssetTrips?t=${token}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}`)
        if (res?.data?.Error && res.data.Error[0]?.Message) {
            dispatch(setToast("error", res?.data?.Error[0]?.Message))
            if (callback) {
                callback(false)
            }
        } else if (res?.data) {
            // dispatch({ type: GET_TRIP_REPORT_DATA.success, tripReport: res.data });
            if (callback) {
                callback(true, res.data)
            }
        }
        else {
            dispatch(setToast("error", "Data not found"))
            // dispatch({ type: GET_TRIP_REPORT_DATA.failed });
            if (callback) {
                callback(false)
            }
        }
    } catch (error) {
        if (callback) {
            callback(false)
        }
        dispatch(setToast("error", error.message))
        // dispatch({ type: GET_TRIP_REPORT_DATA.failed });
    }
}

export const getSummaryReport = (obj, callback) => async (dispatch) => {
    const { VehicleId, cmp_id, dateTimeFrom, dateTimeTo } = obj;
    const token = await store.getState().auth.token
    const cmpId = await store.getState().auth.cmpId


    try {
        const res = await httpRequest.get(
            `mobile/ReportAssetSummary2?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}`
        )

        if (res?.data?.error) {
            dispatch(setToast("error", res.data.error))
            callback && callback(false)
        } 
        else if (res?.data?.data) {
            callback && callback(true, res.data.data)
        } 
        else {
            dispatch(setToast("error", "Data not found"))
            callback && callback(false)
        }
    } catch (error) {
        callback && callback(false)
        dispatch(setToast("error", error.message))
    }
}


export const getAssetAccumulativeTripsFuelReport = (obj, callback) => async (dispatch) => {
    const { VehicleId, cmp_id, dateTimeFrom, dateTimeTo, unitPrice } = obj;
    const token = await store.getState().auth.token
    const cmpId = await store.getState().auth.cmpId

    // dispatch({ type: GET_AccumulativeTripsFuel_REPORT_DATA.start });
    
    try {
        const res = await httpRequest.get(
            `mobile/ReportAssetAccumulativeTripsFuel2?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}&unitPrice=${unitPrice}`
        )

        // 🔴 New API error structure
        if (res?.data?.error) {
            dispatch(setToast("error", res.data.error))
            if (callback) {
                callback(false)
            }
        } 
        // ✅ New API success structure
        else if (res?.data?.data) {
            if (callback) {
                callback(true, res.data.data)
            }
        } 
        else {
            dispatch(setToast("error", "Data not found"))
            if (callback) {
                callback(false)
            }
        }
    } catch (error) {
        if (callback) {
            callback(false)
        }
        dispatch(setToast("error", error.message))
    }
}

export const getAssetCommandsReport = (obj, callback) => async (dispatch) => {
    const { VehicleId, dateTimeFrom, dateTimeTo } = obj;
    const token = await store.getState().auth.token
    const cmpId = await store.getState().auth.cmpId


    try {
        const res = await httpRequest.get(
            `mobile/ReportAssetCommands2?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}`
        )

        // 🔴 New API error structure
        if (res?.data?.error) {
            dispatch(setToast("error", res.data.error))
            if (callback) {
                callback(false)
            }
        } 
        // ✅ New API success structure
        else if (res?.data?.data) {
            if (callback) {
                callback(true, res.data.data)
            }
        } 
        else {
            dispatch(setToast("error", "No Record found"))
            if (callback) {
                callback(false)
            }
        }
    } catch (error) {
        if (callback) {
            callback(false)
        }
        dispatch(setToast("error", error.message))
        // dispatch({ type: GET_AssetCommands_REPORT_DATA.failed });
    }
}



export const getAssetKilometerReport = (obj, callback) => async (dispatch) => {
    const { VehicleId, cmp_id, dateTimeFrom, dateTimeTo } = obj;
    const token = await store.getState().auth.token
    const cmpId = await store.getState().auth.cmpId

    // dispatch({ type: GET_AssetKilometer_REPORT_DATA.start });
   
    try {
        const res = await httpRequest.get(
            `mobile/ReportAssetKilometer2?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}`
        )

        // 🔴 New API error structure
        if (res?.data?.error) {
            dispatch(setToast("error", res.data.error))
            if (callback) {
                callback(false)
            }
        } 
        // ✅ New API success structure
        else if (res?.data?.data) {
            // dispatch({ type: GET_AssetKilometer_REPORT_DATA.success, assetKilometer: res.data.data });
            if (callback) {
                callback(true, res.data.data)
            }
        } 
        else {
            dispatch(setToast("error", "Data not found"))
            // dispatch({ type: GET_AssetKilometer_REPORT_DATA.failed });
            if (callback) {
                callback(false)
            }
        }
    } catch (error) {
        if (callback) {
            callback(false)
        }
        dispatch(setToast("error", error.message))
        // dispatch({ type: GET_AssetKilometer_REPORT_DATA.failed });
    }
}




export const getAssetOverSpeedReport = (obj, callback) => async (dispatch) => {
    const { VehicleId, cmp_id, dateTimeFrom, dateTimeTo, speedLimit } = obj;
    const token = await store.getState().auth.token
    const cmpId = await store.getState().auth.cmpId

    // dispatch({ type: GET_AssetOverSpeed_REPORT_DATA.start });
    
    try {
        const res = await httpRequest.get(
            `mobile/ReportAssetOverSpeed2?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}&speedLimit=${speedLimit}`
        )

        // 🔴 New API error structure
        if (res?.data?.error) {
            dispatch(setToast("error", res.data.error))
            if (callback) {
                callback(false)
            }
        } 
        // ✅ New API success structure
        else if (res?.data?.data) {
            // dispatch({ type: GET_AssetOverSpeed_REPORT_DATA.success, assetOverSpeed: res.data.data });
            if (callback) {
                callback(true, res.data.data)
            }
        } 
        else {
            dispatch(setToast("error", "Data not found"))
            // dispatch({ type: GET_AssetOverSpeed_REPORT_DATA.failed });
            if (callback) {
                callback(false)
            }
        }
    } catch (error) {
        if (callback) {
            callback(false)
        }
        dispatch(setToast("error", error.message))
        // dispatch({ type: GET_AssetOverSpeed_REPORT_DATA.failed });
    }
}


export const getIdleParkedReport = (obj, callback) => async (dispatch) => {
    const { VehicleId, cmp_id, dateTimeFrom, dateTimeTo, duration } = obj;
    const token = await store.getState().auth.token
    const cmpId = await store.getState().auth.cmpId

    // dispatch({ type: GET_IdleParked_REPORT_DATA.start });
   
    try {
        const res = await httpRequest.get(
            `mobile/ReportIdleParked2?cmpId=${cmpId}&vehId=${VehicleId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}&duration=${duration}`
        )

        // 🔴 New API error structure
        if (res?.data?.error) {
            dispatch(setToast("error", res.data.error))
            if (callback) {
                callback(false)
            }
        } 
        // ✅ New API success structure
        else if (res?.data?.data) {
            // dispatch({ type: GET_IdleParked_REPORT_DATA.success, idleParkedReport: res.data.data });
            if (callback) {
                callback(true, res.data.data)
            }
        } 
        else {
            dispatch(setToast("error", "Data not found"))
            // dispatch({ type: GET_IdleParked_REPORT_DATA.failed });
            if (callback) {
                callback(false)
            }
        }
    } catch (error) {
        if (callback) {
            callback(false)
        }
        dispatch(setToast("error", error.message))
        // dispatch({ type: GET_IdleParked_REPORT_DATA.failed });
    }
}


export const removePDFFromDB = (url) => async (dispatch) => {
    // console.log("=======================", url)
    let name = url.replace(/^PdfFiles\\/i, "")
    // console.log("==================3423123=====", name)
   
    // const token = await store.getState().auth.token
    try {
        const res = await httpRequest.get(`mobile/PdfRemove?fileName=${name}`)
        // console.log("res===========================================>", res)
    } catch (error) {
        // console.log("error========", error)
    }
}


export const getReportRole = (callback) => async (dispatch) => {
    const token = await store.getState().auth.token

    dispatch({ type: GET_REPORT_ROLE.start });
    try {
        const res = await httpRequest.get(`user/GetRole2?regCode=${token}`)

        // ✅ adjusted error handling for new structure
        if (res?.data?.error) {
            dispatch(setToast("error", res.data.error))
            if (callback) {
                callback(false)
            }
        } 
        // ✅ adjusted data access
        else if (res?.data?.data) {
            dispatch({ type: GET_REPORT_ROLE.success, reportRole: res.data.data });
            if (callback) {
                callback(true, res.data.data)
            }
        } 
        else {
            dispatch(setToast("error", "Data not found"))
            dispatch({ type: GET_REPORT_ROLE.failed });
            if (callback) {
                callback(false)
            }
        }
    } catch (error) {
        if (callback) {
            callback(false)
        }
        dispatch(setToast("error", error.message))
        dispatch({ type: GET_REPORT_ROLE.failed });
    }
}

