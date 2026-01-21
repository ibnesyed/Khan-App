import { types } from '../../actionTypes';

const {
  GET_DASHBOARD_DATA,
  GET_DASHBOARD_Detail_DATA,
  GET_DASHBOARD_ALERTS_DATA,
  GET_OutOfZone,
  GET_Today_Trip,
  GET_OverDue,
  SING_OUT,
} = types;

/* ===================== INITIAL STATE ===================== */

const initialState = {
  isLoading: false,
  error: '',

  // 🔒 SERVER STATUS (SOURCE OF TRUTH)
  isServerOffline: false,

  // DASHBOARD SUMMARY
  DashBoard: {},
  DrivingBehaviour: [],
  DrivingBehaviourObj: {},

  // DASHBOARD DETAILS
  TripsSummary: null,
  DriverActivityDetail: [],
  DriverActivityDetailObj: {},

  // ALERTS
  DashboardAlerts: [],
  DashboardAlertsObj: {},

  // OTHER DATA
  OverDueList: [],
  TodayTrips: [],
  OutOfZoneList: [],
};

/* ===================== REDUCER ===================== */

export function dashboardData(state = initialState, action) {
  switch (action.type) {

    /* ===================== SERVER STATUS ===================== */
    /* ❗ ONLY controlled by explicit actions */

    case 'SET_SERVER_OFFLINE':
      return {
        ...state,
        isServerOffline: true,
      };

    case 'SET_SERVER_ONLINE':
      return {
        ...state,
        isServerOffline: false,
      };

    /* ===================== LOADING STATES ===================== */

    case GET_DASHBOARD_DATA.start:
    case GET_DASHBOARD_Detail_DATA.start:
    case GET_DASHBOARD_ALERTS_DATA.start:
    case GET_OutOfZone.start:
    case GET_Today_Trip.start:
    case GET_OverDue.start:
      return {
        ...state,
        isLoading: true,
      };

    /* ===================== DASHBOARD SUMMARY ===================== */

    case GET_DASHBOARD_DATA.success: {
      const DrivingBehaviourObj =
        Array.isArray(action.DrivingBehaviour) && action.DrivingBehaviour.length
          ? action.DrivingBehaviour.reduce((acc, { alm_desc, alm_count }) => {
              acc[alm_desc] = alm_count;
              return acc;
            }, {})
          : {};

      return {
        ...state,
        isLoading: false,
        DashBoard: action.DashBoard,
        DrivingBehaviour: action.DrivingBehaviour,
        DrivingBehaviourObj,
      };
    }

    /* ===================== DASHBOARD DETAILS ===================== */

    case GET_DASHBOARD_Detail_DATA.success: {
      const DriverActivityDetailObj =
        Array.isArray(action.DriverActivityDetail) && action.DriverActivityDetail.length
          ? action.DriverActivityDetail.reduce((acc, { alm_desc, alm_count }) => {
              acc[alm_desc] = alm_count;
              return acc;
            }, {})
          : {};

      return {
        ...state,
        isLoading: false,
        TripsSummary: action.TripsSummary,
        DriverActivityDetail: action.DriverActivityDetail,
        DriverActivityDetailObj,
      };
    }

    /* ===================== DASHBOARD ALERTS ===================== */

    case GET_DASHBOARD_ALERTS_DATA.success: {
      const DashboardAlertsObj =
        Array.isArray(action.DashboardAlerts) && action.DashboardAlerts.length
          ? action.DashboardAlerts.reduce((acc, { alm_name, alarm_count }) => {
              acc[alm_name] = alarm_count;
              return acc;
            }, {})
          : {};

      return {
        ...state,
        isLoading: false,
        DashboardAlerts: action.DashboardAlerts,
        DashboardAlertsObj,
      };
    }

    /* ===================== OTHER DATA ===================== */

    case GET_OutOfZone.success:
      return {
        ...state,
        isLoading: false,
        OutOfZoneList: action.OutOfZoneList,
      };

    case GET_Today_Trip.success:
      return {
        ...state,
        isLoading: false,
        TodayTrips: action.TodayTrips,
      };

    case GET_OverDue.success:
      return {
        ...state,
        isLoading: false,
        OverDueList: action.OverDueList,
      };

    /* ===================== FAILED STATES ===================== */
    /* ❗ NO server logic here */

    case GET_DASHBOARD_DATA.failed:
    case GET_DASHBOARD_Detail_DATA.failed:
    case GET_DASHBOARD_ALERTS_DATA.failed:
    case GET_OutOfZone.failed:
    case GET_Today_Trip.failed:
    case GET_OverDue.failed:
      return {
        ...state,
        isLoading: false,
      };

    /* ===================== LOGOUT ===================== */

    case SING_OUT.success:
      return {
        ...initialState,
      };

    default:
      return state;
  }
}
