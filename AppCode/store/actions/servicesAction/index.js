import { types } from '../../actionTypes';
import { setToast } from '../toastAction';
import { httpRequest } from "../../../config";
import { store } from "../../../store";
const { GET_SERVICES } = types


export const getServicesByID = (VehicleId, callback) => async (dispatch) => {
    dispatch({ type: GET_SERVICES.start });
    try {
        const token = await store.getState().auth.token
        const cmpId = await store.getState().auth.cmpId

       
        const res = await httpRequest.get(`mobile/services2?cmpId=${cmpId}&vehId=${VehicleId}`)

        // ✅ adjusted error check
        if (res && res.data && res.data.error) {
            throw new Error(res.data.error)
        }

        // ✅ adjusted data access
        if (res && res.data && Array.isArray(res.data.data)) {
            let servicesData = res.data.data
            dispatch({ type: GET_SERVICES.success, servicesData });
            if (callback) {
                callback(true)
            }
        }
    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: GET_SERVICES.failed });
    }
};



export const enableDisableService = (VehicleId, filter, callback) => async (dispatch) => {
    dispatch({ type: GET_SERVICES.start });
    try {
        const token = await store.getState().auth.token
        const cmpId = await store.getState().auth.cmpId

        const res = await httpRequest.get(
            `mobile/ServicesApply2?cmpId=${cmpId}&vehId=${VehicleId}&list=${filter}`
        )

        // ✅ adjusted for new structure
        if (res && res.data) {
            if (res.data.response === 1 && res.data.description === "Succcess") {
                dispatch(getServicesByID(VehicleId))
            } else {
                throw new Error(res.data.description)
            }
        }

    } catch (error) {
        dispatch(setToast("error", error.message))
        dispatch({ type: GET_SERVICES.failed });
    }
};
