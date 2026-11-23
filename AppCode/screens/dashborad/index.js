import React, { useEffect, useState, useRef } from "react";
import { Text, SafeAreaView, View, StyleSheet, Image, ScrollView, Dimensions, TouchableOpacity, RefreshControl, Modal, TextInput, ActivityIndicator, StatusBar } from "react-native";
import { useDispatch, useSelector } from 'react-redux'
import { Loader, TestChart } from "../../Components";
import { FONTS, COLORS, IMAGES, ICONS, ICON_IMAGES, SVG_ICONS, resposiveFontSize, responsiveSizes } from "../../utils";
import LinearGradient from 'react-native-linear-gradient';
import BottomNavBar from "../../navigations/bottomNavBar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setServerOffline, setServerOnline } from '../../store/actions/serverStatus';
// import ICONS from 'react-native-vector-icons/MaterialIcons';


import {
  BarChart,
} from "react-native-chart-kit";
import { getAlarmData, getDashboardData, getDashboarddetaildata, getDashboardAlertsData, getLiveData, getMessages, setFuelPrice } from "../../store/actions";
import { useWindowDimensions } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import CheckAcc from '../../Components/accountverification/accountstatus';
import { BoldDown } from "../../assets/icons";
const DASHBOARD_ALERTS_KEY = "DashboardAlerts";



const Dashboard = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { fontScale, height, scale, width } = useWindowDimensions();
  const fuelPrice = useSelector(({ auth }) => auth.fuelPrice)
  const [enteredFuelPrice, setEnteredFuelPrice] = useState(0);
  const [dashboardAlerts, setDashboardAlerts] = useState([]);
  const hasLoadedRef = useRef(false);
  // const { checkaccount } = CheckAcc();
  





  const ALERT_COLORS = {
    "ACC On": "#90EE90",              // light green
    "ACC Off": "#2F2F2F",             // metal black
    "Over Speed": "#F5276F",
    "Immobilize": "#FFB836",
    "Engine On": "#1EFABC",
    "Engine Off": "#2F2F2F",
    "Power Off": "#F50000",
    "Low Backup Battery": "#FFA52E",
    "Excess Idle": "#2E6DFF",
    "Excess Drive": "#4FDB7E",
    "Excess Parked": "#FF9E00",
    "Fuel Sudden Drop": "#FF8569",
    "Fuel Low Level": "#940600",
    "Temperature Violation": "#FF3082",
    "Door Open": "#30CAFF",
    "Door Close": "#2F2F2F",
    "SOS": "#FF0000",
    "Towing": "#E491FF",
    "Geofence In": "#14009C",
    "Geofence Out": "#4E41D1",
    "Harsh Cornering": "#00F2C3",
    "Harsh Acceleration": "#78FFE5",
    "Harsh Break": "#FA848F",
    "Accident": "#8A0000"
  };





  const styles = StyleSheet.create({


    modalContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent background
    },
    offlineBanner: {
  position: 'absolute',
  top: 30,
  alignSelf: 'center',
  backgroundColor: '#ffe7e7ff',
  paddingHorizontal: 16,
  paddingVertical: 4,
  borderRadius: 5,
  zIndex: 999,

},

offlineText: {
  color: '#7a7a7aff',
  fontSize: 12,
  fontWeight: '500',
},
    modalContent: {
      backgroundColor: "white",
      padding: responsiveSizes(height, width, scale, fontScale, 20),
      borderRadius: responsiveSizes(height, width, scale, fontScale, 10),
      width: responsiveSizes(height, width, scale, fontScale, 300),
    },
    modalCaption: {
      fontSize: resposiveFontSize(height, width, scale, fontScale, 18),
      fontWeight: "thin",
      color: 'silver',
      marginBottom: responsiveSizes(height, width, scale, fontScale, 10),
    },
    modalInput: {
      height: responsiveSizes(height, width, scale, fontScale, 40),
      borderColor: "#e5e5e5ff",
      color: 'grey',
      fontWeight: 'bold',
      fontSize: 16,
      borderWidth: responsiveSizes(height, width, scale, fontScale, 1),
      marginBottom: responsiveSizes(height, width, scale, fontScale, 10),
      paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 10),
      borderRadius: responsiveSizes(height, width, scale, fontScale, 5),

    },
    modalButtonText: {
      color: "white",
      fontSize: resposiveFontSize(height, width, scale, fontScale, 16),
      fontWeight: "bold",
    },
    modalButton: {
      backgroundColor: (!enteredFuelPrice || enteredFuelPrice <= 0) ? "#C9C9C9" : "blue",
      padding: responsiveSizes(height, width, scale, fontScale, 10),
      borderRadius: responsiveSizes(height, width, scale, fontScale, 5),
      alignItems: "center",
    },

    input: {
      flex: 1,
      padding: responsiveSizes(height, width, scale, fontScale, 10),
      fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
      color: "#808080"
    },


    statusCard: {
      flexDirection: "row",
      alignItems: "center",
      margin: responsiveSizes(height, width, scale, fontScale, 5),
      height: responsiveSizes(height, width, scale, fontScale, 37),
      width: responsiveSizes(height, width, scale, fontScale, 90),
      paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 8),
      borderRadius: responsiveSizes(height, width, scale, fontScale, 10),
      borderWidth: responsiveSizes(height, width, scale, fontScale, 0.8),
    },

    statusIndicator: {
      width: responsiveSizes(height, width, scale, fontScale, 10),
      height: responsiveSizes(height, width, scale, fontScale, 10),
      borderRadius: 50,
      marginRight: responsiveSizes(height, width, scale, fontScale, 6),
    },

    statusText: {
      fontSize: resposiveFontSize(height, width, scale, fontScale, 12),
      fontFamily: FONTS.interRegular,
    },



    linearGradient: {
      height: responsiveSizes(height, width, scale, fontScale, 120),
      width: "100%",


      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingRight: responsiveSizes(height, width, scale, fontScale, 25)
    },

    fuelCard: {
      margin: responsiveSizes(height, width, scale, fontScale, 10),
      borderRadius: responsiveSizes(height, width, scale, fontScale, 12),
      padding: responsiveSizes(height, width, scale, fontScale, 16),
    },

    fuelHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 10,
    },

    fuelIcon: {
      width: 28,
      height: 28,
      marginRight: 8,
    },

    fuelTitle: {
      fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
      fontFamily: FONTS.interMedium,
      color: "#92400E",
    },

    fuelValue: {
      fontSize: resposiveFontSize(height, width, scale, fontScale, 34),
      fontFamily: FONTS.interExtraBold,
      color: "#78350F",
    },

    fuelUnit: {
      fontSize: resposiveFontSize(height, width, scale, fontScale, 16),
      fontFamily: FONTS.interRegular,
    },

    fuelMetaRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 6,
    },

    fuelMeta: {
      fontSize: resposiveFontSize(height, width, scale, fontScale, 13),
      fontFamily: FONTS.interRegular,
      color: "#92400E",
    },

    statsRow: {
      flexDirection: "row",
      marginHorizontal: 10,
      marginBottom: 10,
      gap: 10,
    },

    statBox: {
      flex: 1,
      borderWidth: 0.5,
      borderColor: "#e5e5e5ff",
      borderRadius: 10,
      padding: 14,
    },

    statLabel: {
      fontSize: resposiveFontSize(height, width, scale, fontScale, 12),
      fontFamily: FONTS.interRegular,
      color: "#6B7280",
    },

    statValue: {
      marginTop: 4,
      fontSize: resposiveFontSize(height, width, scale, fontScale, 18),
      fontFamily: FONTS.interBold,
      color: "#111827",
    },
  });


  const dispatch = useDispatch();
  const isServerOffline = useSelector(
  state => state.dashboard.isServerOffline
);
  const messagesCount = useSelector(({ messages }) => messages.messagesCount)
  const { DashBoard,DrivingBehaviour, DrivingBehaviourObj, DriverActivityDetailObj, TripsFuelSummary, isLoading } = useSelector(({ dashboard }) => dashboard)
  // const [loading, setLoading] = useState(false);
  

  // const [synctripdata, setSynchtripdata] = useState(null);
  // const [synchdriveractivty, setSynchdriveractivity] = useState(null);









useEffect(() => {
  if (hasLoadedRef.current) return;

  hasLoadedRef.current = true;
  handleSynchdata(true);
}, []);









const behaviourLabels = [
  "Harsh Accel",
  "Accident",
  "Harsh Break",
  "Over Speed",
  "Harsh Cornering",
];

  // const behaviourKeys = [
  //   "Harsh Cornering",
  //   "Harsh Acceleration",
  //   "Harsh Break",
  //   "Over Speed",
  //   "Accident"
  // ];

  // const behaviourCounts = behaviourKeys.map(
  //   key => synchdriveractivty?.[key] || 0
  // );



  // const isAllZero = behaviourCounts.every(value => value === 0);

  // // Temporary preview values (ONLY for UI testing)
  // const previewBehaviourValues = [0, 0, 0, 0, 0];

  // Final values used by chart
const chartBehaviourValues = behaviourLabels.map(label => {
  const item = DrivingBehaviour?.find(d => d.alm_desc === label);
  return item ? item.alm_count : 0;
});




  const StatItem = ({ label, value }) => (
    <View style={styles.statBox}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );


  // // const handleCheckAccountStatus =  () => {
  // //     checkaccount();
  // // };

  // useEffect(() => {
  //   checkaccount();
  // }, []);


  



//   const mainPageRefresh =  async () => {

//     handleSynchdata(false);
//     //  handleSynchdata(false);
//     // dispatch(getDashboardData())
   

//     // dispatch(getLiveData())
//     // dispatch(getMessages())
//     // dispatch(getAlarmData())
//   }

//   // useFocusEffect(React.useCallback(() => {
//   //   mainPageRefresh()
//   // }, []))

// // useFocusEffect(
// //   React.useCallback(() => {
// //     handleSynchdata(true);
// //   }, [])
// // );


const handleSynchdata = async () => {
  try {
    // ✅ set local loading if needed
    // dispatch({ type: 'SET_LOADING_TRUE' }) // optional, using Redux loading

    // Fetch APIs safely
    const [d0, d1, d2, d3] = await Promise.allSettled([
      dispatch(getLiveData()),
      dispatch(getDashboardData()),
      dispatch(getDashboarddetaildata()),
      dispatch(getDashboardAlertsData()),
    ]);

    // Only update dashboardAlerts if API succeeded
    if (d3.status === 'fulfilled' && d3.value) setDashboardAlerts(d3.value);

    // TripsFuelSummary fallback
    if (d2.status === 'fulfilled' && d2.value) {
      // already stored in Redux
    }

  } catch (error) {
    console.log("handleSynchdata error:", error.message);
  } finally {
    // ✅ always stop loader
    // dispatch({ type: 'SET_LOADING_FALSE' }) // if you want to control Redux
  }
};









// useEffect(() => {
//   const restoreOfflineState = async () => {
//     const offline = await AsyncStorage.getItem("SERVER_OFFLINE");
//     if (offline === "1") {
//       dispatch(setServerOffline());
//     }
//   };

//   restoreOfflineState();
// }, []);









  // useEffect(() => {


  //   if (synctripdata) {
  //     console.log("TripsSummary Data:", synctripdata);
  //   }
  //   if (synchdriveractivty) {
  //     console.log("Driver Activity State Data:", synchdriveractivty);
  //   }
  // }, [synctripdata, synchdriveractivty]);



const fuel = TripsFuelSummary || {};


const formatTime = (timeStr) => {
  if (!timeStr) return "--";

  // Split "DD days:HH:MM:SS"
  const [daysPart, hmsPart] = timeStr.split(" days:");
  if (!hmsPart) return timeStr; // fallback

  const days = parseInt(daysPart, 10) || 0;
  const [hoursStr, minutesStr, secondsStr] = hmsPart.split(":");
  const hours = (parseInt(hoursStr, 10) || 0) + days * 24;
  const minutes = parseInt(minutesStr, 10) || 0;
  const seconds = parseInt(secondsStr, 10) || 0;

  return `${hours}h ${minutes}m ${seconds}s`;
};

const formatDistance = (distance) => {
  if (distance == null) return "0";
  return (Math.round(distance * 10) / 10).toFixed(1); // rounds to 1 decimal
};
const formatOneDecimal = (num) => {
  if (num == null) return "0";
  return (Math.round(num * 10) / 10).toFixed(1);
};

// const {
//   FuelConsume = 0,
//   FuelAverage = 0,
//   FuelCost = 0,
//   TripCount = 0,
//   TripDistance = 0,
//   TravelTime = '--',
//   IdleTime = '--',
// } = fuel;


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>

  {isServerOffline && (
  <View style={styles.offlineBanner}>
    <Text style={styles.offlineText}>
      Currenly Server is disconnected, reload app
    </Text>
  </View>
)}
      <StatusBar barStyle="dark-content" translucent={false} backgroundColor='#393939ff' />


      <LinearGradient colors={["#FFFFFF", "#FFFFFF"]} style={styles.linearGradient}>

        {/* HEADER ROW */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 16),
            paddingTop: responsiveSizes(height, width, scale, fontScale, 20),
          }}
        >

          {/* LEFT SIDE: LOGO + TITLE */}
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image
              source={IMAGES.logo}
              resizeMode="contain"
              style={{
                height: responsiveSizes(height, width, scale, fontScale, 40),
                width: responsiveSizes(height, width, scale, fontScale, 40),
                marginRight: responsiveSizes(height, width, scale, fontScale, 10),
              }}
            />
            <Text
              style={{
                fontSize: resposiveFontSize(height, width, scale, fontScale, 20),
                fontFamily: FONTS.interBold,
                color: "#2e2e2e",
              }}
            >
              Dashboard
            </Text>
          </View>

          {/* RIGHT SIDE: MESSAGE ICON */}
          <View
            style={{
              height: responsiveSizes(height, width, scale, fontScale, 40),
              width: responsiveSizes(height, width, scale, fontScale, 40),
              marginTop: 15
            }}
          >
            {!!messagesCount && (
              <View
                style={{
                  backgroundColor: "red",
                  borderRadius: 100,
                  alignItems: "center",
                  justifyContent: "center",
                  position: "absolute",
                  top: -4,
                  right: -4,
                  zIndex: 10,
                  paddingHorizontal: 5,
                  minWidth: 18,
                  height: 18,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    color: "#FFFFFF",
                    fontFamily: FONTS.interRegular,
                  }}
                >
                  {messagesCount}
                </Text>
              </View>
            )}

            {/* Use TouchableOpacity instead of View */}
            <TouchableOpacity onPress={() => navigation.navigate("Messages")}>
              <View
                style={{
                  height: responsiveSizes(height, width, scale, fontScale, 35),
                  width: responsiveSizes(height, width, scale, fontScale, 35),
                  backgroundColor: "#efefef",
                  borderRadius: 6,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Image
                  source={ICON_IMAGES.ChatMessage}
                  style={{
                    height: responsiveSizes(height, width, scale, fontScale, 20),
                    width: responsiveSizes(height, width, scale, fontScale, 20),
                  }}
                />
              </View>
            </TouchableOpacity>

          </View>
        </View>

        {/* REST OF YOUR DASHBOARD CONTENT */}
        { /* your other dashboard code here */}

      </LinearGradient>








      <ScrollView
        // refreshControl={
        //   <RefreshControl refreshing={false} onRefresh={mainPageRefresh} />
        // }
        style={{
          flex: 1,
          marginBottom:
            responsiveSizes(height, width, scale, fontScale, 60) + insets.bottom
        }}>
        <Text style={{ marginHorizontal: responsiveSizes(height, width, scale, fontScale, 20), marginTop: responsiveSizes(height, width, scale, fontScale, 20), color: "#656565", fontSize: resposiveFontSize(height, width, scale, fontScale, 14), fontFamily: FONTS.interRegular }}>Asset</Text>


        <View
          style={{
            marginVertical: responsiveSizes(height, width, scale, fontScale, 10), // vertical margin around container
            marginHorizontal: responsiveSizes(height, width, scale, fontScale, 10), // horizontal margin
            padding: responsiveSizes(height, width, scale, fontScale, 15), // inner padding
            backgroundColor: "#fff", // container background
            borderRadius: 10, // rounded corners
            shadowColor: "#000", // iOS shadow
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            borderWidth: 0.5,
            borderColor: "#e5e5e5ff",

          }}
        >
          <View
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {/* Chart */}
            <TestChart
              green={Number(DashBoard?.Moving || 0)}
              yellow={Number(DashBoard?.Parked || 0)}
              red={Number(DashBoard?.InAlarm || 0)}
              blue={Number(DashBoard?.Idle || 0)}
              grey={Number(DashBoard?.Offline || 0)}
              total={Number(DashBoard?.FleetCount || 0)}
              onClickTotal={() => navigation.navigate("Assets")}
            />

            {/* Status Cards */}
            <View>
              {/* MOVING */}
              <View style={[styles.statusCard, { backgroundColor: "#E9F8EC", borderColor: "#BFE8C9" }]}>
                <View style={[styles.statusIndicator, { backgroundColor: "#2ECC71" }]} />
                <Text style={[styles.statusText, { color: "#1E8449" }]}>Moving</Text>
              </View>

              {/* IDLE */}
              <View style={[styles.statusCard, { backgroundColor: "#EDF5FF", borderColor: "#C9DCFF" }]}>
                <View style={[styles.statusIndicator, { backgroundColor: "#3498DB" }]} />
                <Text style={[styles.statusText, { color: "#1B4F72" }]}>Idle</Text>
              </View>

              {/* PARKED */}
              <View style={[styles.statusCard, { backgroundColor: "#FFF8E1", borderColor: "#FFE29A" }]}>
                <View style={[styles.statusIndicator, { backgroundColor: "#F1C40F" }]} />
                <Text style={[styles.statusText, { color: "#7D6608" }]}>Parked</Text>
              </View>

              {/* OFFLINE */}
              <View style={[styles.statusCard, { backgroundColor: "#F3F3F3", borderColor: "#D6D6D6" }]}>
                <View style={[styles.statusIndicator, { backgroundColor: "#9E9E9E" }]} />
                <Text style={[styles.statusText, { color: "#424949" }]}>Offline</Text>
              </View>

              {/* IN ALARM */}
              <View style={[styles.statusCard, { backgroundColor: "#FFECEC", borderColor: "#FFB5B5" }]}>
                <View style={[styles.statusIndicator, { backgroundColor: "#E74C3C" }]} />
                <Text style={[styles.statusText, { color: "#78281F" }]}>In Alarm</Text>
              </View>
            </View>
          </View>
        </View>





        <View style={{ marginHorizontal: 10, marginTop: 15 }}>
          {/* Section Title */}

          <View style={{ marginHorizontal: 10, marginTop: 20 }}>
            {/* Section Title */}
            <Text
              style={{
                color: "#a2a2a2ff",
                fontFamily: FONTS.interBold,
                fontSize: resposiveFontSize(height, width, scale, fontScale, 16),
                marginBottom: 12,
              }}
            >
              Summary
            </Text>

            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              {/* Out of Zone */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => navigation.navigate("OutOfZone")}
                style={{
                  flex: 1,
                  backgroundColor: "#EFF6FF",
                  borderRadius: 14,
                  padding: 15,
                  marginRight: 6,
                  justifyContent: "space-between",
                  shadowColor: "#000",
                  shadowOpacity: 0.04,
                  shadowRadius: 6,

                }}
              >
                <ICONS.MaterialIcons name="location-off" color="#3B82F6" size={30} />
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
                      fontFamily: FONTS.interMedium,
                      color: "#1E3A8A",
                    }}
                  >
                    Out of Zone
                  </Text>
                  <Text
                    style={{
                      fontSize: resposiveFontSize(height, width, scale, fontScale, 18),
                      fontFamily: FONTS.interBold,
                      color: "#111827",
                      marginTop: 4,
                    }}
                  >
                    {DashBoard.OutZone || 0}
                  </Text>
                </View>
                <View style={{ alignSelf: "flex-end", marginTop: 10 }}>
                  <ICONS.MaterialIcons
                    name="arrow-forward-ios"
                    color="#A5A3A3"
                    size={responsiveSizes(height, width, scale, fontScale, 15)}
                  />
                </View>
              </TouchableOpacity>

              {/* Today Trips */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => navigation.navigate("TotalTrip")}
                style={{
                  flex: 1,
                  backgroundColor: "#FEF3C7",
                  borderRadius: 14,
                  padding: 15,
                  marginHorizontal: 6,
                  justifyContent: "space-between",
                  shadowColor: "#000",
                  shadowOpacity: 0.04,
                  shadowRadius: 6,

                }}
              >
                <ICONS.MaterialIcons name="alt-route" color="#F59E0B" size={30} />
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
                      fontFamily: FONTS.interMedium,
                      color: "#92400E",
                    }}
                  >
                    Today Trips
                  </Text>
                  <Text
                    style={{
                      fontSize: resposiveFontSize(height, width, scale, fontScale, 18),
                      fontFamily: FONTS.interBold,
                      color: "#111827",
                      marginTop: 4,
                    }}
                  >
                    {DashBoard.TripCount || 0}
                  </Text>
                </View>
                <View style={{ alignSelf: "flex-end", marginTop: 10 }}>
                  <ICONS.MaterialIcons
                    name="arrow-forward-ios"
                    color="#A5A3A3"
                    size={responsiveSizes(height, width, scale, fontScale, 15)}
                  />
                </View>
              </TouchableOpacity>

              {/* Overdue */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => navigation.navigate("Expired")}
                style={{
                  flex: 1,
                  backgroundColor: "#FEE2E2",
                  borderRadius: 14,
                  padding: 15,
                  marginLeft: 6,
                  justifyContent: "space-between",
                  shadowColor: "#000",
                  shadowOpacity: 0.04,
                  shadowRadius: 6,

                }}
              >
                <ICONS.MaterialIcons name="event-busy" color="#EF4444" size={30} />
                <View style={{ marginTop: 10 }}>
                  <Text
                    style={{
                      fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
                      fontFamily: FONTS.interMedium,
                      color: "#B91C1C",
                    }}
                  >
                    Overdue
                  </Text>
                  <Text
                    style={{
                      fontSize: resposiveFontSize(height, width, scale, fontScale, 18),
                      fontFamily: FONTS.interBold,
                      color: "#111827",
                      marginTop: 4,
                    }}
                  >
                    {DashBoard.OverDue || 0}
                  </Text>
                </View>
                <View style={{ alignSelf: "flex-end", marginTop: 10 }}>
                  <ICONS.MaterialIcons
                    name="arrow-forward-ios"
                    color="#A5A3A3"
                    size={responsiveSizes(height, width, scale, fontScale, 15)}
                  />
                </View>
              </TouchableOpacity>
            </View>
          </View>

        </View>


        <Text style={{ color: "grey", fontFamily: FONTS.interBold, fontSize: resposiveFontSize(height, width, scale, fontScale, 16), paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 10), marginTop: 30 }}>Alarm Summary</Text>
        <View
          style={{
            margin: 10,
            padding: 12,
            backgroundColor: "#FFF",
            borderRadius: 14,
            borderWidth: 1,
            borderColor: "#e5e5e5ff",

            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
          }}
        >
          {/* Card Title */}
          <Text
            style={{
              fontSize: 14,
              fontFamily: FONTS.interMedium,
              color: "#929292",
              marginBottom: 12,
            }}
          >
            Last 24hrs
          </Text>

          {/* Grid for Alert Items */}
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
            {dashboardAlerts.map(alert => {
              const progressColor = ALERT_COLORS[alert.alm_name] || "#2F2F2F"; // default metal black

              return (
                <View
                  key={alert.alm_id}
                  style={{
                    width: "48%", // two cards per row
                    marginBottom: 12,
                    padding: 10,
                    borderRadius: 12,
                    backgroundColor: "#F9F9F9",
                    borderWidth: 1,
                    borderColor: "#e5e5e5ff",
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
                    {/* Optionally add icons here */}
                    <Text style={{ fontFamily: FONTS.interMedium, fontSize: 13 }}>
                      {alert.alm_name}
                    </Text>
                  </View>

                  <Text
                    style={{
                      fontFamily: FONTS.interBold,
                      fontSize: 16,
                      textAlign: "right",
                      marginBottom: 6,
                    }}
                  >
                    {alert.alarm_count}
                  </Text>

                  <View
                    style={{
                      height: 4,
                      width: "100%",
                      backgroundColor: "#E5E5E5", // base bar color
                      borderRadius: 2,
                    }}
                  >
                    <View
                      style={{
                        height: 4,
                        width: `${Math.min(alert.alarm_count * 10, 100)}%`, // proportional
                        backgroundColor: progressColor,
                        borderRadius: 2,
                      }}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>









        <View>
         <TouchableOpacity
  onPress={() => handleSynchdata(false)}
  disabled={isLoading}
  style={{
    opacity: isLoading ? 0.6 : 1,
    height: responsiveSizes(height, width, scale, fontScale, 20),
    width: responsiveSizes(height, width, scale, fontScale, 120),
    marginTop: responsiveSizes(height, width, scale, fontScale, 15),
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  }}
>
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <ICONS.Ionicons name="refresh" size={20} />
    <Text style={{ fontSize: 12, marginLeft: 6 }}>
      {isLoading ? 'Syncing…' : 'Sync Latest Data'}
    </Text>
  </View>
</TouchableOpacity>

        </View>



        <Text style={{ color: "grey", fontFamily: FONTS.interBold, fontSize: resposiveFontSize(height, width, scale, fontScale, 16), paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 10), marginTop: 0 }}>Fuel Usage</Text>

        <View
          style={{
            marginVertical: responsiveSizes(height, width, scale, fontScale, 10),
            marginHorizontal: responsiveSizes(height, width, scale, fontScale, 10),
            padding: responsiveSizes(height, width, scale, fontScale, 12),
            backgroundColor: "#FFFFFF",
            borderRadius: responsiveSizes(height, width, scale, fontScale, 14),
            borderWidth: 1,
            borderColor: "#e5e5e5ff",

            shadowColor: "#000", // iOS
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,

          }}
        >




          {/* <View>
            <Text
              style={{
                fontSize: 14,
                fontFamily: FONTS.interMedium,
                color: "#929292",
                marginBottom: 12,
              }}
            >
              Last 24hrs
            </Text>
          </View> */}

          <LinearGradient
            colors={["#FFF7ED", "#FFEDD5"]}
            style={{
              borderRadius: responsiveSizes(height, width, scale, fontScale, 12),
              padding: responsiveSizes(height, width, scale, fontScale, 16),
              marginBottom: responsiveSizes(height, width, scale, fontScale, 12),
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: responsiveSizes(height, width, scale, fontScale, 12),
              }}
            >
              <Image
                source={ICON_IMAGES.GasPump}
                style={{
                  width: responsiveSizes(height, width, scale, fontScale, 28),
                  height: responsiveSizes(height, width, scale, fontScale, 28),
                  marginRight: responsiveSizes(height, width, scale, fontScale, 10),
                }}
              />
              <Text
                style={{
                  fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
                  fontFamily: FONTS.interMedium,
                  color: "#92400E",
                }}
              >
                Last 24 hrs
              </Text>
            </View>

            <Text
              style={{
                fontSize: resposiveFontSize(height, width, scale, fontScale, 34),
                fontFamily: FONTS.interExtraBold,
                color: "#78350F",
                marginBottom: responsiveSizes(height, width, scale, fontScale, 10),
              }}
            >
             {formatOneDecimal(fuel?.FuelConsume)}
              <Text
                style={{
                  fontSize: resposiveFontSize(height, width, scale, fontScale, 16),
                  fontFamily: FONTS.interRegular,
                }}
              >
                {" "}L
              </Text>
            </Text>

            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text
                style={{
                  fontSize: resposiveFontSize(height, width, scale, fontScale, 13),
                  fontFamily: FONTS.interRegular,
                  color: "#92400E",
                }}
              >
                Avg: {fuel?.FuelAverage || 0} km/L
              </Text>

              <Text
                style={{
                  fontSize: resposiveFontSize(height, width, scale, fontScale, 13),
                  fontFamily: FONTS.interRegular,
                  color: "#92400E",
                }}
              >
                Cost: PKR {fuel?.FuelCost || 0}
              </Text>
            </View>
          </LinearGradient>

          <View
            style={{
              paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 6),
            }}
          >
            <View style={styles.statsRow}>
              <StatItem label="Trips" value={fuel?.TripCount} />
              <StatItem
                label="Distance"
                value={`${formatDistance(fuel?.TripDistance)} km`}
              />
            </View>

            <View style={styles.statsRow}>
              <StatItem label="Drive Time" value={formatTime(fuel?.TravelTime)} />
              <StatItem label="Idle Time" value={formatTime(fuel?.IdleTime)} />
            </View>
          </View>
        </View>


        <Text style={{ color: "grey", fontFamily: FONTS.interBold, fontSize: resposiveFontSize(height, width, scale, fontScale, 16), paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 10), marginTop: 20 }}>Driving Behaviour</Text>
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 14,
            padding: 12,
            marginHorizontal: 10,
            marginTop: 10,
            borderWidth: 1,
            borderColor: "#F1F1F1",
            shadowColor: "#000",
            shadowOpacity: 0.06,
            shadowRadius: 8,

          }}
        >
          {/* Card Title */}
          <Text
            style={{
              fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
              fontFamily: FONTS.interMedium,
              color: "#929292",
              marginBottom: 10,
            }}
          >
            Last 24hrs
          </Text>

          <BarChart
            data={{
              labels: behaviourLabels,
             datasets: [{ data: chartBehaviourValues }],
            }}
            width={width - 50}
            height={240}
            fromZero
            segments={5}
            showValuesOnTopOfBars
            chartConfig={{
              backgroundColor: "#FFFFFF",
              backgroundGradientFrom: "#FFFFFF",
              backgroundGradientTo: "#FFFFFF",
              decimalPlaces: 0,
              barPercentage: 1.2,
              color: (opacity = 1) => `rgba(0, 0, 255, ${opacity})`, // Blue bars
              labelColor: () => "#374151",
              propsForVerticalLabels: {
                fontSize: 10,
                dx: -8,
              },
              propsForBackgroundLines: {
                stroke: "#E5E7EB",
              },
            }}
            style={{
              borderRadius: 12,
              paddingRight: 0,
            }}
          />
        </View>



      </ScrollView>





      <Modal
        animationType="slide"
        transparent={true}
        visible={(!fuelPrice || fuelPrice <= 0)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalCaption}>Add Current Fuel Price.</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              onChangeText={(text) => setEnteredFuelPrice(text)}
            />
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => dispatch(setFuelPrice(enteredFuelPrice))}
              disabled={enteredFuelPrice <= 0}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <BottomNavBar activeName="home" />

      {isLoading && <Loader />} 
    </SafeAreaView>
  );
};
export default React.memo(Dashboard);