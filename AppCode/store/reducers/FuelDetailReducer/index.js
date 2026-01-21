import { types } from '../../actionTypes';
const { GET_FUEL_DETAILS, SING_OUT } = types;

const initialState = {
    isLoading: false,
    fuelDeatilsData: {},
    error: null,
};

export function fuelDetailsReducer(state = initialState, action) {
    switch (action.type) {
        case GET_FUEL_DETAILS.start:
            return { ...state, isLoading: true, error: null };
        case GET_FUEL_DETAILS.success:
            return { ...state, isLoading: false, fuelDeatilsData: action.fuelDeatilsData, error: null };
        case GET_FUEL_DETAILS.failed:
            return { ...state, isLoading: false, fuelDeatilsData: {}, error: action.error || 'Failed to fetch data' };
        case SING_OUT.success:
            return { ...state, isLoading: false, fuelDeatilsData: {}, error: null };
        default:
            return state;
    }
}
