import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
import { store } from "../../../store";
const { GET_FUEL_DETAILS } = types
// fuelDeatilsData

export const getFuelDetailsData = (data, callback) => async (dispatch) => {
    const { vehId, dateTimeFrom, dateTimeTo } = data;
    dispatch({ type: GET_FUEL_DETAILS.start });
   
    try {
        const { token, fuelPrice, cmpId } = await store.getState().auth
       
        const res = await httpRequest.get(`mobile/ReportAssetAccumulativeTripsFuel2?cmpId=${cmpId}&vehId=${vehId}&dateTime1=${dateTimeFrom}&dateTime2=${dateTimeTo}&unitPrice=${fuelPrice}`)

        // ✅ Adjusted for new structure
        if (res && res.data && res.data.error) {
            throw new Error(res.data.error)
        }

        if (res && res.data) {
            let fuelDeatilsData = res?.data?.data  // ✅ changed here
            dispatch({ type: GET_FUEL_DETAILS.success, fuelDeatilsData });
            if (callback) {
                callback(true)
            }
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: GET_FUEL_DETAILS.failed });
    }
};


