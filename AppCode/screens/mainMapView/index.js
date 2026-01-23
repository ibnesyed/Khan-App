import React, { useEffect, useState, useRef, useMemo } from "react";
import { FlatList, Text, Pressable, SafeAreaView, View, StyleSheet, TouchableOpacity, TextInput, BackHandler, Modal, TouchableWithoutFeedback, useWindowDimensions, TouchableHighlight, Image } from "react-native";
import { useDispatch, useSelector } from 'react-redux'
import { DateTimeModal, Loader, MainMapViewComp } from "../../Components";
import { FONTS, SVG_ICONS, resposiveFontSize, responsiveSizes, ENGINE_TEMP_ICONS, ICONS } from "../../utils";
import BottomNavBar from "../../navigations/bottomNavBar";
import { getSingleVehicleData, getVehicleHistoryReplayData, clearDateTime, setDateTimeFrom, setDateTimeTo, getDeviceDetailsByID, getServicesByID, getFuelDetailsData } from "../../store/actions";
import moment from "moment";
import { vichelIcon } from "../../helpers";
import DatePicker from 'react-native-date-picker';
import { useFocusEffect } from '@react-navigation/native';
import { AnimatedRegion } from "react-native-maps";
import { ScrollView } from "react-native";
import { StatusBar } from "react-native";
import Share from 'react-native-share';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// let num = 1
const MainMapView = ({ route, navigation }) => {
       const insets = useSafeAreaInsets();
       const lastValidOriginRef = useRef(null);
    const vehicleChangedRef = useRef(false);
    const { fontScale, height, scale, width } = useWindowDimensions();
    const styles = StyleSheet.create({
        linearGradient: {
            height: responsiveSizes(height, width, scale, fontScale, 80),
            width: "100%",
            elevation: 5,
            borderBottomWidth: responsiveSizes(height, width, scale, fontScale, 0.01),
            borderBottomColor: "#C9C9C9",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingRight: responsiveSizes(height, width, scale, fontScale, 25)
        },
        overlay: {
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 100,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
        },
        modalContainer: {
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 100,
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalContent: {
            width: responsiveSizes(height, width, scale, fontScale, 240),
            backgroundColor: 'white',
            borderRadius: 10,
            padding: responsiveSizes(height, width, scale, fontScale, 16),
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: {
                width: 0,
                height: 4,
            },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 5, // for Android
        },
        modalTitle: {
            fontSize: resposiveFontSize(height, width, scale, fontScale, 18),
            fontWeight: 'bold',
            marginBottom: responsiveSizes(height, width, scale, fontScale, 10),
            color: "black"
        },
        modalText: {
            color: "black",
            fontSize: resposiveFontSize(height, width, scale, fontScale, 16)
        },
        option: {
            padding: 10,
        },
    });
    const dispatch = useDispatch();
    const DeviceID = route?.params?.DeviceID || null;
    const DeviceIDRef = useRef();
    const mapRef = useRef(null);
    DeviceIDRef.current = DeviceID;
    const [dateModalVisible, setDateModalVisible] = useState(false)
    const [selectedDeviceID, setSelectedDeviceID] = useState(null);
    const { vehicle_data, liveDataByGroup, vehicle_loader, deviceDetailsLoader } = useSelector(({ liveData }) => liveData)
    const { token } = useSelector(({ auth }) => auth)
    const rightMenuItems = liveDataByGroup ? Object.keys(liveDataByGroup) : [];
    const [leftMenu, setLeftMenu] = useState(false);
    const [rightMenu, setRightMenu] = useState(false);
    const [bottomMenu, setBottomMenu] = useState(false);
    const [rightMenuVal, setRightMenuVal] = useState("");
    const [leftMenuVal, setLeftMenuVal] = useState("");
    const [isModalVisible, setIsModalVisible] = useState(false)
    const [isDateFromModalVisible, setIsDateFromModalVisible] = useState(false)
    const [isDateToModalVisible, setIsDateToModalVisible] = useState(false)
    const [userSelectedDevice, setUserSelectedDevice] = useState(null);


    // const [deviceOrigin, setdeviceOrigin] = useState(null)


    const [trackScreen, setTrackScreen] = useState({ tracking: false, visible: false })
    const [mapControllsFlags, setmapControllsFlags] = useState({
        traffic: true, modes: true, share: true,
        // tracking: true
    })
    const [secondMetter, setSecondMetter] = useState({ visible: true, value: "60 s" })
    const [distance, setDistance] = useState("0 km")
    const [time, setTime] = useState("0 min")

    const { dateTimeFrom, dateTimeTo, isLoading } = useSelector(({ replayData }) => replayData)
    // Ref to store the latest value of selectedDeviceID


    const selectedDeviceIDRef = useRef(null);


 


const navBarHeight = responsiveSizes(height, width, scale, fontScale, 60);
const bottomOffset = Math.max(insets.bottom, 12); // same logic as BottomNavBar
const bottomNavHeight = navBarHeight + bottomOffset;



    const renderOnlineStatus = (status) => {
    const isOnline = status === "Y"; // "Y" = Online, "N" = Offline
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 7,
         
          height: responsiveSizes(height, width, scale, fontScale, 15),
          borderRadius: 50,
          backgroundColor: isOnline ? "#92d500ff" : "silver",
          marginTop: 20,
          alignSelf: "flex-end", // aligns to the right
          marginRight:20
        }}
      >
        <Text style={{ color: "white", fontSize: 10 , fontWeight:600}}>
          {isOnline ? "Online" : "Offline"}
        </Text>
      </View>
    );
  };

 const deviceOrigin = useMemo(() => {
  if (!vehicle_data?.Point) {
    return lastValidOriginRef.current;
  }

  const [lat, lng] = vehicle_data.Point.split(",");
  const latitude = Number(lat);
  const longitude = Number(lng);

  if (isNaN(latitude) || isNaN(longitude)) {
    return lastValidOriginRef.current;
  }

  const origin = {
    latitude,
    longitude,
    deviceId: vehicle_data.deviceId,
    latitudeDelta: 0.009,
    longitudeDelta: 0.009,
  };

  lastValidOriginRef.current = origin;
  return origin;

}, [vehicle_data?.Point, vehicle_data?.deviceId]);







    useEffect(() => {
        if (!DeviceID) return;

        setSelectedDeviceID(DeviceID);
        selectedDeviceIDRef.current = DeviceID;
        setUserSelectedDevice(DeviceID);

        fetchVehicleData(DeviceID, true);
    }, [DeviceID]);



    useEffect(() => {
        if (!vehicle_data || !liveDataByGroup) return;

        const { deviceId, GroupName, VRN } = vehicle_data;

        // sync selected device if missing
        if (!selectedDeviceIDRef.current) {
            setSelectedDeviceID(deviceId);
            selectedDeviceIDRef.current = deviceId;
        }

        // sync menus
        if (GroupName && liveDataByGroup[GroupName]) {
            setRightMenuVal(GroupName);
            setLeftMenuVal(VRN || "--");
        }
    }, [vehicle_data, liveDataByGroup]);










    useEffect(() => {
        console.log("vehicle_data", vehicle_data);
        console.log("rightMenuVal", rightMenuVal, "leftMenuVal", leftMenuVal);
    }, [vehicle_data, rightMenuVal, leftMenuVal]);


    useEffect(() => {
        selectedDeviceIDRef.current = selectedDeviceID;

        if (selectedDeviceID) {
            fetchVehicleData(selectedDeviceID, true);
        }
    }, [selectedDeviceID]);


    useEffect(() => {
    if (!selectedDeviceID) return;

    // Mark that vehicle has changed
    vehicleChangedRef.current = true;
}, [selectedDeviceID]);



    const handelDateTimeForTripReply = (name, val) => {
        // console.log(name, val)
        if (!name) {
            setIsDateFromModalVisible(false)
            setIsDateToModalVisible(false)
            dispatch(clearDateTime())
            return
        }
        if (name === "from") {
            dispatch(setDateTimeFrom(val))
            // setDateTimeForTripReply({ ...dateTimeForTripReply, dateTimeFrom: val })
            setIsDateFromModalVisible(false)
            setIsDateToModalVisible(true)
            return
        }
        if (name === "to") {
            // setDateTimeForTripReply({ ...dateTimeForTripReply, dateTimeTo: val })
            // setIsDateFromModalVisible(false)
            // setIsDateToModalVisible(false)
            dispatch(setDateTimeTo(val, () => {
                dispatchDataAndChangeRoute(val)
            }))
        }
    }

    const dispatchDataAndChangeRoute = (val) => {
        const { VehicleId, cmp_id } = vehicle_data;
        // 2023-05-03%2000:00:00
        let obj = {
            VehicleId,
            cmp_id,
            dateTimeFrom: moment(dateTimeFrom).format("YYYY-MM-DD%20HH:mm:ss"),
            dateTimeTo: moment(val).format("YYYY-MM-DD%20HH:mm:ss")
        }
        dispatch(getVehicleHistoryReplayData(obj, (flag) => {
            setIsDateFromModalVisible(false)
            setIsDateToModalVisible(false)
            // setDateTimeForTripReply({
            //     dateTimeFrom: "", dateTimeTo: ""
            // })
            if (flag) {
                navigation.navigate("HistoryReplay")
            }
        }))
    }

    const fetchVehicleData = (deviceId, loading) => {
        dispatch(getSingleVehicleData(deviceId, loading));
    };

    let intervalRef = useRef();

    useFocusEffect(
        React.useCallback(() => {
            clearInterval(intervalRef.current);

            const fetchLatestVehicle = () => {
                const id = selectedDeviceIDRef.current || DeviceIDRef.current;
                if (!id) return;
                fetchVehicleData(id);
            };

            fetchLatestVehicle();
            intervalRef.current = setInterval(fetchLatestVehicle, 10000);

            return () => clearInterval(intervalRef.current);
        }, [])
    );








    const clearIntervalState = () => {
        // console.log("============= clear chala")
        clearInterval(intervalRef.current);
        intervalRef.current = null
    }





    const setColorAsPerStatus = (Status) => {
        if (Status) {
            if (Status.includes("Parked")) {
                return "#FFB800"
                // return "#FA7800"
            } else if (Status.includes("Moving")) {
                return "#0BAC08"
            } else if (Status.includes("Idle")) {
                return "#3076FF"
            } else {
                return "#AEAEAE"
            }
        } else {
            return "#595959"
        }
    }

    const movingStatusSection = (Status) => {

        return <Text style={{ fontSize: resposiveFontSize(height, width, scale, fontScale, 10), fontFamily: FONTS.interBold, color: "#E1E1E1" }}><Text style={{ color: setColorAsPerStatus(Status), fontSize: resposiveFontSize(height, width, scale, fontScale, 16), fontWeight:600 }}>{Status}</Text></Text>
    }

    const onOkPressed = (val) => {
        setIsModalVisible(false)
        dispatch(getVehicleHistoryReplayData(false, (flag) => {
            if (flag) {
                navigation.navigate("HistoryReplay")
            }
        }))
    }

    const onCancelPressed = () => {
        setIsModalVisible(false)
    }

    const onCustomPress = () => {
        setIsModalVisible(false)
    }

    const handleGoBack = () => {
        if (trackScreen.tracking) {
            setTrackScreen(prevState => ({ ...prevState, tracking: false }))
            return true
        }
        if (trackScreen.visible) {
            setTrackScreen(prevState => ({ ...prevState, visible: false }))
            return true
        }
        return false
    }

    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            handleGoBack
        );

        return () => backHandler.remove();
    }, [trackScreen]);

    const leftMenuComp = () => {
        let arr = [];
        if (rightMenuVal) {
            arr = liveDataByGroup[rightMenuVal];
        }
        if (!arr.length) {
            return null;
        }

        return (
            <FlatList
                style={{
                    zIndex: 100,
                    position: "relative",
                    top: responsiveSizes(height, width, scale, fontScale, -5),
                    left: responsiveSizes(height, width, scale, fontScale, 16),
                    width: responsiveSizes(height, width, scale, fontScale, 175),
                    backgroundColor: "white",
                    borderWidth: responsiveSizes(height, width, scale, fontScale, 0.3),
                    borderColor: 'silver',
                    borderRadius: responsiveSizes(height, width, scale, fontScale, 3),
                    elevation: 5,
                    maxHeight: height / 2.5,
                }}
                data={arr}
                keyExtractor={(item, index) => item?.VRN + index}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        key={item?.VRN}
                        activeOpacity={0.7}
                        onPress={() => {
                            setSelectedDeviceID(item?.deviceId);
                            selectedDeviceIDRef.current = item?.deviceId;
                            setLeftMenuVal(item?.VRN);
                            setUserSelectedDevice(item?.deviceId); // track manual selection
                            setLeftMenu(false);
                        }}
                        style={{
                            padding: responsiveSizes(height, width, scale, fontScale, 15),
                            borderBottomWidth: responsiveSizes(height, width, scale, fontScale, 0.5),
                            borderColor: 'silver',
                            flexDirection: "row",
                            justifyContent: "flex-start",
                            alignItems: "center",
                        }}
                    >
                        <View
                            style={{
                                width: responsiveSizes(height, width, scale, fontScale, 10),
                                height: responsiveSizes(height, width, scale, fontScale, 10),
                                backgroundColor: setColorAsPerStatus(item?.Status),
                                borderRadius: 100,
                            }}
                        />
                        <Text
                            style={{
                                fontSize: resposiveFontSize(height, width, scale, fontScale, 12),
                                marginLeft: responsiveSizes(height, width, scale, fontScale, 3),
                                color: "#4F4F4F",
                                fontFamily: item.VRN === leftMenuVal ? FONTS.interBold : FONTS.interRegular,
                            }}
                        >
                            {item?.VRN}
                        </Text>
                    </TouchableOpacity>
                )}
            />

        );
    };

    const rightMenuComp = () => {
        return <FlatList
            style={{
                zIndex: 120,
                position: "relative",
                top: responsiveSizes(height, width, scale, fontScale, -5),
                left: responsiveSizes(height, width, scale, fontScale, (width - (120 + 70))),
                width: responsiveSizes(height, width, scale, fontScale, 175),
                backgroundColor: "white",
                borderWidth: responsiveSizes(height, width, scale, fontScale, 0.3),
                borderRadius: responsiveSizes(height, width, scale, fontScale, 3),
                borderColor: 'silver',
                elevation: 5,
                maxHeight: height / 2.5,
            }}
            data={rightMenuItems}
            keyExtractor={(item, index) => item + index}
            renderItem={({ item }) => (
                <TouchableOpacity
                    key={item}
                    activeOpacity={0.7}
                    onPress={() => {
                        setRightMenuVal(item);
                        setUserSelectedDevice(selectedDeviceIDRef.current); // lock currently selected vehicle
                        setRightMenu(false);
                    }}
                    style={{
                        padding: responsiveSizes(height, width, scale, fontScale, 15),
                        borderBottomWidth: responsiveSizes(height, width, scale, fontScale, 0.5),
                        borderColor: 'silver'
                    }}
                >
                    <Text
                        style={{
                            fontSize: resposiveFontSize(height, width, scale, fontScale, 12),
                            color: "#4F4F4F",
                            fontFamily: item === rightMenuVal ? FONTS.interBold : FONTS.interRegular,
                        }}
                    >
                        {item}
                    </Text>
                </TouchableOpacity>
            )}
        />


    }

    const setOverSpeedFontColor = (deviceStatus) => {
        if (deviceStatus) {
            try {
                var cleanedDeviceStatus = deviceStatus.toLowerCase().replace(/\s/g, "");
                if (cleanedDeviceStatus.includes("overspeed")) {
                    return "#F80000"
                } else {
                    return "white"
                }
            } catch (error) {
                return "white"
            }
        } else {
            return "white"
        }
    }

    const handleDateSelection = (param) => {
        const { VehicleId, cmp_id } = vehicle_data;
        // 2023-05-03%2000:00:00

        let tempDateTimeFrom, tempDateTimeTo;

        if (param === "today") {
            tempDateTimeFrom = new Date(moment().startOf('day'));
            tempDateTimeTo = new Date();
        } else if (param === "yesterday") {
            tempDateTimeFrom = new Date(moment().subtract(1, 'days').startOf('day'));
            tempDateTimeTo = new Date(moment().subtract(1, 'days').endOf('day'));

        } else if (param === "week") {
            tempDateTimeFrom = new Date(moment().subtract(1, 'weeks'));
            tempDateTimeTo = new Date();
        }
        dispatch(setDateTimeFrom(tempDateTimeFrom))
        dispatch(setDateTimeTo(tempDateTimeTo))
        const obj = {
            VehicleId,
            cmp_id,
            dateTimeFrom: moment(tempDateTimeFrom).format('YYYY-MM-DD%20HH:mm:ss'),
            dateTimeTo: moment(tempDateTimeTo).format('YYYY-MM-DD%20HH:mm:ss'),
        };
        setDateModalVisible(false)
        dispatch(getVehicleHistoryReplayData(obj, (flag) => {

            if (flag) {
                // console.log("===========================")
                navigation.navigate("HistoryReplay")
            }
        }))
    }

    const services = useSelector(({ services }) => services);

    const fetchDataBeforeNavigate = (nav, obj) => {
        if (nav === "DeviceDetail") {
            dispatch(getDeviceDetailsByID(obj.DeviceID, (flag) => {
                if (flag) {
                    navigation.navigate(nav, obj)
                }
            }))
        } else if (nav === "Settings") {
            dispatch(getServicesByID(obj.VehicleId, (flag) => {
                if (flag) {
                    navigation.navigate(nav, obj)
                }
            }))

        }

    }

    const fuelDeatilLoader = useSelector(({ fuelDetails }) => fuelDetails.isLoading)

    const goToFuelDetails = () => {
        let obj = {
            vehId: vehicle_data?.VehicleId,
            dateTimeFrom: moment().startOf('day').format('YYYY-MM-DD%20HH:mm:ss'),
            dateTimeTo: moment().format('YYYY-MM-DD%20HH:mm:ss')
        }
        dispatch(getFuelDetailsData(obj, (flag) => {
    if (flag) {
        navigation.navigate("FuelDetail", {
            vehId: vehicle_data?.VehicleId
        })
    }
}))
    }



    const shareLocation = () => {
        if (vehicle_data) {
            const latitude = Number(vehicle_data?.Point?.split(",")[0] || 0);
            const longitude = Number(vehicle_data?.Point?.split(",")[1] || 0);

            const locationUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
            const message = `Current vehicle location: ${locationUrl}`;

            Share.open({
                message: message,
                url: locationUrl,
                title: 'Vehicle Location',
            })
                .then((res) => {
                    console.log('Shared successfully:', res);
                })
                .catch((err) => {
                    if (err.message !== 'User did not share') {
                        console.error('Error sharing:', err);
                    } else {
                        console.log('Share sheet closed without sharing.');
                    }
                });
        } else {
            console.warn('Vehicle data not available');
        }
    };


  

const getLastUpdatedText = (recDateTime) => {
  if (!recDateTime || recDateTime === 'NA') return 'NA';

  const lastUpdated = moment(recDateTime);
  if (!lastUpdated.isValid()) return 'NA';

  const now = moment();
  const diffSeconds = now.diff(lastUpdated, 'seconds');

  // Future or invalid diff safety
  if (diffSeconds < 0) return 'Just Now';

  // Less than 60 seconds
  if (diffSeconds < 60) {
    return 'Just Now';
  }

  const totalMinutes = Math.floor(diffSeconds / 60);

  // Less than 1 hour → minutes only
  if (totalMinutes < 60) {
    return `${totalMinutes}m `;
  }

  // 1 hour or more → hours + minutes
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours.toString().padStart(2, '0')}h ${minutes
    .toString()
    .padStart(2, '0')}m `;
};

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
            <StatusBar backgroundColor='#CACACA' />
             <Modal
                transparent={true}
                animationType="slide"
                visible={dateModalVisible}
                onRequestClose={() => setDateModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setDateModalVisible(false)}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Select Date</Text>
                            <TouchableOpacity
                                style={styles.option}
                                onPress={() => handleDateSelection('today')}
                            >
                                <Text style={styles.modalText}>Today</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.option}
                                onPress={() => handleDateSelection('yesterday')}
                            >
                                <Text style={styles.modalText}>Yesterday</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.option}
                                onPress={() => handleDateSelection('week')}
                            >
                                <Text style={styles.modalText}>This Week</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.option}
                                onPress={() => {
                                    setDateModalVisible(false)
                                    setIsDateFromModalVisible(true)
                                }}
                            >
                                <Text style={styles.modalText}>Custom Date</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal> 
      
            {!trackScreen?.visible && !!DeviceID && <View style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 500 }}>
                <View style={{ height: responsiveSizes(height, width, scale, fontScale, 100), backgroundColor: "#ffffffff" }}>
                    <View
                        style={{
                            height: responsiveSizes(height, width, scale, fontScale, 100),
                            backgroundColor: "#ffffffff",
                            flexDirection: "row",
                            justifyContent: "space-evenly",
                            alignItems: "flex-end",
                        }}
                    >
                        {/* Left Menu */}
                        <View style={{ width: responsiveSizes(height, width, scale, fontScale, 175), marginLeft: responsiveSizes(height, width, scale, fontScale, 0) }}>
                            {/* Label */}
                            <Text
                                style={{
                                    fontSize: resposiveFontSize(height, width, scale, fontScale, 12),
                                    color: "#acacacff",
                                    fontFamily: FONTS.interRegular,
                                    marginBottom: responsiveSizes(height, width, scale, fontScale, 3),
                                }}
                            >
                                Select Vehicle
                            </Text>
                            {/* Dropdown */}
                            <TouchableOpacity
                                onPress={() => {
                                    setRightMenu(false);
                                    setLeftMenu(!leftMenu);
                                }}
                                activeOpacity={0.7}
                                style={{
                                    paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 10),
                                    width: "100%",
                                    height: responsiveSizes(height, width, scale, fontScale, 30),
                                    backgroundColor: "white",
                                    marginBottom: responsiveSizes(height, width, scale, fontScale, 10),
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    elevation: 5,
                                    borderRadius: responsiveSizes(height, width, scale, fontScale, 3),
                                }}
                            >
                                <Text
                                    style={{
                                        fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
                                        fontWeight: 800,
                                        color: "black",
                                        fontFamily: FONTS.interBold,
                                    }}
                                >
                                    {leftMenuVal}
                                </Text>
                                <View
                                    style={{
                                        height: responsiveSizes(height, width, scale, fontScale, 20),
                                        width: responsiveSizes(height, width, scale, fontScale, 20),
                                    }}
                                >
                                    <SVG_ICONS.DarkDown />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* Right Menu */}
                        <View style={{ width: responsiveSizes(height, width, scale, fontScale, 175), marginRight: responsiveSizes(height, width, scale, fontScale, 0) }}>
                            {/* Label */}
                            <Text
                                style={{
                                    fontSize: resposiveFontSize(height, width, scale, fontScale, 12),
                                    color: "#acacacff",
                                    fontFamily: FONTS.interRegular,
                                    marginBottom: responsiveSizes(height, width, scale, fontScale, 3),
                                }}
                            >
                                Select Group
                            </Text>
                            {/* Dropdown */}
                            <TouchableOpacity
                                onPress={() => {
                                    setLeftMenu(false);
                                    setRightMenu(!rightMenu);
                                }}
                                activeOpacity={0.7}
                                style={{
                                    paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 10),
                                    width: "100%",
                                    height: responsiveSizes(height, width, scale, fontScale, 30),
                                    backgroundColor: "white",
                                    marginBottom: responsiveSizes(height, width, scale, fontScale, 10),
                                    flexDirection: "row",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    borderRadius: responsiveSizes(height, width, scale, fontScale, 3),
                                    elevation: 5,
                                }}
                            >
                                <Text
                                    style={{
                                        fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
                                        fontWeight: 800,
                                        color: "#3c3c3cff",
                                        fontFamily: FONTS.interRegular,
                                        flex: 1,
                                    }}
                                    numberOfLines={2}
                                >
                                    {rightMenuVal}
                                </Text>
                                <View
                                    style={{
                                        height: responsiveSizes(height, width, scale, fontScale, 20),
                                        width: responsiveSizes(height, width, scale, fontScale, 20),
                                    }}
                                >
                                    <SVG_ICONS.DarkDown />
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <View>
                    {!!leftMenu && leftMenuComp()}
                    {!!rightMenu && rightMenuComp()}
                </View>
            </View>}
            {trackScreen?.visible && (trackScreen?.tracking ?
                <View style={{ height: responsiveSizes(height, width, scale, fontScale, 49), zIndex: 150, width: responsiveSizes(height, width, scale, fontScale, 300), alignSelf: "center", position: "absolute", top: responsiveSizes(height, width, scale, fontScale, 20), backgroundColor: "#0F6601", borderRadius: responsiveSizes(height, width, scale, fontScale, 10), elevation: 4, justifyContent: "center", alignItems: "center" }}>
                    <Text style={{ color: "white", fontSize: resposiveFontSize(height, width, scale, fontScale, 18), fontFamily: FONTS.interRegular }}>Jimi Technologies Bilal Road</Text>
                </View>
                :
                <View style={{ height: responsiveSizes(height, width, scale, fontScale, 60), zIndex: 150, backgroundColor: "#D4D4D4", flexDirection: "row", alignItems: "center" }}>
                    <TouchableOpacity style={{ height: responsiveSizes(height, width, scale, fontScale, 40), width: responsiveSizes(height, width, scale, fontScale, 40) }} onPress={handleGoBack} activeOpacity={0.7}>
                        <SVG_ICONS.Back />
                    </TouchableOpacity>
                    <View style={{ height: responsiveSizes(height, width, scale, fontScale, 25), width: responsiveSizes(height, width, scale, fontScale, 25) }}>
                        <SVG_ICONS.Blue />
                    </View>
                    <TextInput
                        editable={false}
                        value={""}
                        // onChangeText={(e) => setLocation(e)}
                        placeholder="Your Location"
                        placeholderTextColor={"#9A9A9A"}
                        style={{ backgroundColor: "white", color: "black", fontSize: resposiveFontSize(height, width, scale, fontScale, 14), fontFamily: FONTS.interRegular, height: responsiveSizes(height, width, scale, fontScale, 34), padding: responsiveSizes(height, width, scale, fontScale, 5), paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 10), width: responsiveSizes(height, width, scale, fontScale, 260), borderRadius: responsiveSizes(height, width, scale, fontScale, 7), borderWidth: responsiveSizes(height, width, scale, fontScale, 0.5), borderColor: "black" }}
                    />
                </View>)
            }
            {deviceOrigin ? (
                <MainMapViewComp
               
                onShare={shareLocation}
                vehicleChangedRef={vehicleChangedRef}
                styles={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }}
                deviceOrigin={deviceOrigin}
                deviceDirAngle={Number(vehicle_data?.DirAngle || 0)}
                deviceStatus={vehicle_data?.Status}
                deviceType={vehicle_data?.AssetType}
                navigation={navigation}
                mapControllsFlags={mapControllsFlags}
                // secondMetter={secondMetter}
                setTrackScreen={setTrackScreen}
                trackScreen={trackScreen}
                setDistance={setDistance}
                setTime={setTime}
                shareMessage={`https://web.teletix.pk:1950/?token=${token}&deviceId=${selectedDeviceID || DeviceID}`}
            />) :(
                <></>
            )
            }
            {!trackScreen?.visible && !!DeviceID && <View style={{ position: "absolute", bottom:  bottomNavHeight, left: 0, right: 0, backgroundColor: "#3b3b3bff", paddingBottom: responsiveSizes(height, width, scale, fontScale, 20), borderTopLeftRadius: responsiveSizes(height, width, scale, fontScale, 20), borderTopRightRadius: responsiveSizes(height, width, scale, fontScale, 20), }}>

                 <View style={{ justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
                    <View style={{ flex: 1 }} />
                    <TouchableOpacity activeOpacity={0.7} onPress={() => setBottomMenu(!bottomMenu)}>
                        <ICONS.Entypo name={`chevron-thin-${!!bottomMenu ? "down" : "up"}`} color="white" size={responsiveSizes(height, width, scale, fontScale, 20)} />
                    </TouchableOpacity>
                
                    <View style={{ flex: 1 }}>

                        {vehicle_data && renderOnlineStatus(vehicle_data.Online)}
                    </View>
                    
                      
                </View> 
                <View style={{position:'absolute', top:40, right:10, flexDirection:'column', alignItems:'center' }}>
                        <Text style={{fontSize:10, color:'silver'}}> Updated Ago</Text>
                        <Text style={{fontSize:12, color:'white', fontWeight:'600'}}>{getLastUpdatedText(vehicle_data?.RecDateTime)}</Text>

                    </View>


                <View
                    style={{
                        marginHorizontal: responsiveSizes(height, width, scale, fontScale, 10),
                        flexDirection: 'row',
                        alignItems: 'center',
                        width: responsiveSizes(height, width, scale, fontScale, 250),
                        overflow: 'hidden',
                        marginBottom: 10,
                    }}
                >


                    <View
                        style={{
                            width: 60,
                            height: 60,
                            borderRadius: 50,
                            backgroundColor: '#f4f4f4ff',
                            justifyContent: 'center',
                            alignItems: 'center',
                            paddingVertical: 4,
                            borderWidth: 1,
                            borderColor: '#0c0c0cff'
                        }}
                    >
                        <Image
                            source={vichelIcon(vehicle_data?.AssetType, vehicle_data?.Status)}
                            style={{
                                width: responsiveSizes(height, width, scale, fontScale, 50),
                                height: responsiveSizes(height, width, scale, fontScale, 25),
                                resizeMode: 'contain',
                            }}
                        />

                        <Text
                            style={{
                                fontSize: 10,
                                fontWeight: 500,
                                lineHeight: 11,
                                color: '#333',
                                marginTop: 2,
                            }}
                        >
                            {vehicle_data?.Speed}{' '}
                            <Text style={{ fontSize: 8 }}>km/h</Text>
                        </Text>
                    </View>


                    <View
                        style={{
                            marginLeft: 10,
                            justifyContent: 'center',
                        }}
                    >
                        <Text style={{ color: '#C9C9C9', fontWeight: 'bold', fontSize: 12 }}>
                            {movingStatusSection(vehicle_data?.StatusCurr)}
                        </Text>
                    </View>

                </View>
                 


  <View>


  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 1 }}>
    <View
      style={{
        marginLeft: 20,
        marginRight: 6,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <SVG_ICONS.IgnitionAcc
        width={responsiveSizes(height, width, scale, fontScale, 10)}
        height={responsiveSizes(height, width, scale, fontScale, 10)}
      />
    </View>

    <Text style={{ fontSize: 12, lineHeight: 13, color: 'white' }}>
      Ignition:
    </Text>
    <Text style={{ fontSize: 12, lineHeight: 13, color: 'white', marginLeft: 3 }}>
      {vehicle_data?.ACC}
    </Text>
  </View>


  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 1 }}>
    <View
      style={{
        marginLeft: 20,
        marginRight: 6,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <SVG_ICONS.ServerTs
        width={responsiveSizes(height, width, scale, fontScale, 10)}
        height={responsiveSizes(height, width, scale, fontScale, 10)}
      />
    </View>

    <Text style={{ fontSize: 12, lineHeight: 13, color: 'white' }}>
      Last Updated:
    </Text>
    <Text style={{ fontSize: 12, lineHeight: 13, color: 'white', marginLeft: 3 }}>
      {(vehicle_data?.RecDateTime && vehicle_data.RecDateTime !== "NA")
        ? moment(vehicle_data.RecDateTime).format('DD-MM-YYYY hh:mm:ss A')
        : "NA"}
    </Text>
  </View>

 
  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 1 }}>
    <View
      style={{
        marginLeft: 20,
        marginRight: 6,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <SVG_ICONS.GPSTs
        width={responsiveSizes(height, width, scale, fontScale, 10)}
        height={responsiveSizes(height, width, scale, fontScale, 10)}
      />
    </View>

    <Text style={{ fontSize: 12, lineHeight: 13, color: 'white' }}>
      Last Position:
    </Text>
    <Text style={{ fontSize: 12, lineHeight: 13, color: 'white', marginLeft: 3 }}>
      {(vehicle_data?.GpsDateTime && vehicle_data.GpsDateTime !== "NA")
        ? moment(vehicle_data.GpsDateTime).format('DD-MM-YYYY hh:mm:ss A')
        : "NA"}
    </Text>
  </View>

 
  {vehicle_data?.Location && (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: responsiveSizes(height, width, scale, fontScale, 20),
        marginTop: 1,
      }}
    >
      <View
        style={{
          marginRight: 6,
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: 'rgba(255,255,255,0.15)',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <SVG_ICONS.LocationMark
          width={responsiveSizes(height, width, scale, fontScale, 10)}
          height={responsiveSizes(height, width, scale, fontScale, 10)}
        />
      </View>

      <Text
        // numberOfLines={1}
        // ellipsizeMode="tail"
        style={{
          color: '#c2c2c2ff',
          fontSize: responsiveSizes(height, width, scale, fontScale, 10),
          lineHeight: 12,
          fontFamily: FONTS.interRegular,
          flex: 1,
        }}
      >
        {vehicle_data?.Location}
      </Text>
    </View>
  )}

</View>


               
              
                {!!bottomMenu && <>

                 <View style={{ height: responsiveSizes(height, width, scale, fontScale, 70),  borderColor: "white", flexDirection: "row", flex: 1, paddingTop:10  }}>
                    <View style={{ height: responsiveSizes(height, width, scale, fontScale, 70), borderColor: "white", flex: 1.5, }}>
                        <View style={{ borderColor: "white", flex: 1.5, flexDirection: "row", }}>
                            <View style={{ borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderColor: "white", flex: 1, justifyContent: "center", alignItems: "center" }}>
                                <View style={{ height: responsiveSizes(height, width, scale, fontScale, 30), width: responsiveSizes(height, width, scale, fontScale, 30) }}>
                                    {!!vehicle_data?.EngineTmp ? ((vehicle_data.EngineTmp > 100) ? <ENGINE_TEMP_ICONS.engineTempRed /> : <ENGINE_TEMP_ICONS.engineTempBlue />) : <ENGINE_TEMP_ICONS.engineTempGrey />}
                                </View>
                            </View>
                            <View style={{ borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderColor: "white", flex: 1, justifyContent: "center", alignItems: "center" }}>
                                <Text style={{ color: "#BFBFBF", fontSize: resposiveFontSize(height, width, scale, fontScale, 30), fontFamily: FONTS.interRegular }}>{vehicle_data?.EngineTmp || 0}</Text>
                            </View>
                        </View>
                        <View style={{ borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderColor: "white", flex: 1, flexDirection: "row", justifyContent: "space-evenly", alignItems: "center" }}>
                            <Text style={{ color: "white", fontSize: resposiveFontSize(height, width, scale, fontScale, 20), fontFamily: FONTS.interBold }}>{vehicle_data?.RPM || 0}</Text>
                            <Text style={{ color: "#ACACAC", fontSize: resposiveFontSize(height, width, scale, fontScale, 16), fontFamily: FONTS.interBold }}>RPM</Text>
                        </View>
                    </View>
                 
                    <View style={{ height: responsiveSizes(height, width, scale, fontScale, 70), borderColor: "white", flex: 1.5 }}>
                        <View style={{ borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderColor: "white", flex: 1.2, flexDirection: "row", justifyContent: "space-evenly", alignItems: "center" }}>
                            <Text style={{ color: "white", fontSize: resposiveFontSize(height, width, scale, fontScale, 18), fontFamily: FONTS.interRegular }}>{vehicle_data?.Mileage || 0}</Text>
                            <Text style={{ color: "#ACACAC", fontSize: resposiveFontSize(height, width, scale, fontScale, 18), fontFamily: FONTS.interRegular }}>Km</Text>
                        </View>
                        <View style={{ borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderColor: "white", flex: 1, flexDirection: "row", justifyContent: "space-evenly", alignItems: "center" }}>
                            <Text style={{ color: "#ACACAC", fontSize: resposiveFontSize(height, width, scale, fontScale, 12), fontFamily: FONTS.interRegular }}>Top Speed</Text>
                            <Text style={{ color: "white", fontSize: resposiveFontSize(height, width, scale, fontScale, 12), fontFamily: FONTS.interRegular }}>{vehicle_data?.TopSpeed || "0 Km/Hr"}</Text>

                        </View>
                        <View style={{ borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderColor: "white", flex: 1, flexDirection: "row", justifyContent: "space-evenly", alignItems: "center" }}>
                            <Text style={{ color: "#ACACAC", fontSize: resposiveFontSize(height, width, scale, fontScale, 12), fontFamily: FONTS.interRegular }}> Fuel Avg</Text>
                            <Text style={{ color: "white", fontSize: resposiveFontSize(height, width, scale, fontScale, 12), fontFamily: FONTS.interRegular }}>{vehicle_data?.FuelAvg || "0 Km/Ltr"}</Text>

                        </View>
                    </View>
                </View>

                      {<ScrollView horizontal={true} style={{ width: "100%", backgroundColor: "#C01717", marginTop:30 }}>
                    <TouchableOpacity disabled={!vehicle_data?.AlarmsCount} activeOpacity={0.7} onPress={() => { navigation.navigate("Notifications") }} style={{ paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 15), flexDirection: "row", alignItems: "center", backgroundColor: "#C01717" }}>
                        <View style={{ height: responsiveSizes(height, width, scale, fontScale, 30), width: responsiveSizes(height, width, scale, fontScale, 30) }}>
                            <SVG_ICONS.LightBell />
                        </View>
                        <Text style={{ color: !!vehicle_data?.AlarmsCount ? "white" : "#B5B5B5", fontSize: responsiveSizes(height, width, scale, fontScale, 12), fontFamily: FONTS.interRegular }} >{!!vehicle_data?.AlarmsCount ? vehicle_data?.Alarm || "No Alerts Today" : "No Alerts Today"}</Text>
                    </TouchableOpacity>
                </ScrollView>}
                  
                    <View style={{ flexDirection: "row", justifyContent: "space-evenly", alignItems: "center", borderTopColor: "white", borderTopWidth: responsiveSizes(height, width, scale, fontScale, 0.5), paddingTop: responsiveSizes(height, width, scale, fontScale, 10) }}>


                    

                        <TouchableOpacity activeOpacity={0.7} onPress={() => { navigation.navigate("CommandScreen", { DeviceID: selectedDeviceID || DeviceID, cmp_id: vehicle_data?.cmp_id, VRN: vehicle_data?.VRN }) }} style={{ alignItems: "center" }}>
                            <View style={{ height: responsiveSizes(height, width, scale, fontScale, 40), width: responsiveSizes(height, width, scale, fontScale, 40) }}>
                                <SVG_ICONS.Adjust />
                            </View>
                            <Text style={{ fontSize: resposiveFontSize(height, width, scale, fontScale, 10), fontFamily: FONTS.interRegular, color: "white" }}>Command</Text>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.7} onPress={() => { fetchDataBeforeNavigate("Settings", { VehicleId: vehicle_data?.VehicleId }) }} style={{ alignItems: "center" }}>
                            <View style={{ height: responsiveSizes(height, width, scale, fontScale, 40), width: responsiveSizes(height, width, scale, fontScale, 40) }}>
                                <SVG_ICONS.SettingsWhite />
                            </View>
                            <Text style={{ fontSize: resposiveFontSize(height, width, scale, fontScale, 10), fontFamily: FONTS.interRegular, color: "white" }}>Settings</Text>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.7} onPress={() => { fetchDataBeforeNavigate("DeviceDetail", { DeviceID: selectedDeviceID || DeviceID }) }} style={{ alignItems: "center" }}>
                            <View style={{ height: responsiveSizes(height, width, scale, fontScale, 40), width: responsiveSizes(height, width, scale, fontScale, 40) }}>
                                <SVG_ICONS.SearchInList />
                            </View>
                            <Text style={{ fontSize: resposiveFontSize(height, width, scale, fontScale, 10), fontFamily: FONTS.interRegular, color: "white" }}>Details</Text>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.7} onPress={() => setDateModalVisible(true)} style={{ alignItems: "center" }}>
                            <View style={{ height: responsiveSizes(height, width, scale, fontScale, 40), width: responsiveSizes(height, width, scale, fontScale, 40) }}>
                                <SVG_ICONS.WavyArrowUp />
                            </View>
                            <Text style={{ fontSize: resposiveFontSize(height, width, scale, fontScale, 10), fontFamily: FONTS.interRegular, color: "white" }}>Playback</Text>
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.7} onPress={() => { navigation.navigate("Reports") }} style={{ alignItems: "center" }}>
                            <View style={{ height: responsiveSizes(height, width, scale, fontScale, 50), width: responsiveSizes(height, width, scale, fontScale, 50) }}>
                                <SVG_ICONS.Documents />
                            </View>
                            <Text style={{ marginTop: -5, marginBottom: 5, fontSize: resposiveFontSize(height, width, scale, fontScale, 10), fontFamily: FONTS.interRegular, color: "white" }}>Reports</Text>
                        </TouchableOpacity>
                         <TouchableOpacity activeOpacity={0.7} onPress={() => goToFuelDetails()} style={{ alignItems: "center" }}>
                            <View style={{ height: responsiveSizes(height, width, scale, fontScale, 50), width: responsiveSizes(height, width, scale, fontScale, 50) }}>
                                <SVG_ICONS.FuelActivity 
                                width={responsiveSizes(height, width, scale, fontScale, 45)}
                                height={responsiveSizes(height, width, scale, fontScale, 50)}
                                />
                            </View>
                            <Text style={{ marginTop: -5, marginBottom: 5, fontSize: resposiveFontSize(height, width, scale, fontScale, 10), fontFamily: FONTS.interRegular, color: "white" }}>Activity</Text>
                        </TouchableOpacity>

                    </View>
                    </>
                    }
            </View>}
            {/* <DatePicker /> */}
             <DatePicker
                title="Select From Date & Time"
                modal
                mode="datetime"
                maximumDate={moment().subtract(0.5, 'hour').toDate()}
                open={isDateFromModalVisible}
                date={dateTimeFrom || moment().subtract(0.5, 'hour').toDate()}
                onConfirm={(date) => {
                    handelDateTimeForTripReply("from", date)
                }}
                onCancel={() => {
                    handelDateTimeForTripReply(false)
                }}
            />
            <DatePicker
                title="Select To Date & Time"
                modal
                mode="datetime"
                minimumDate={!!dateTimeFrom ? moment(dateTimeFrom).add(5, 'minutes').toDate() : null}
                maximumDate={(!!dateTimeFrom && moment(dateTimeFrom).isBefore(moment().subtract(7, 'days'))) ? moment(dateTimeFrom).add(7, 'days').toDate() : new Date()}
                open={isDateToModalVisible}
                date={dateTimeTo || ((!!dateTimeFrom && moment(dateTimeFrom).isBefore(moment().subtract(7, 'days'))) ? moment(dateTimeFrom).add(7, 'days').toDate() : new Date())}
                onConfirm={(date) => {
                    handelDateTimeForTripReply("to", date)
                }}
                onCancel={() => {
                    handelDateTimeForTripReply(false)
                }}
            /> 


            {
                trackScreen?.visible ?
                    <>
                        {/* {trackScreen?.tracking ?
                            <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#FFFFFF", elevation: 10, height: responsiveSizes(height, width, scale, fontScale, 65), borderTopWidth: responsiveSizes(height, width, scale, fontScale, 0.5), borderTopColor: "#9F9F9F", flexDirection: "row", justifyContent: "space-evenly", alignItems: "center" }}>
                                <TouchableOpacity style={{ height: responsiveSizes(height, width, scale, fontScale, 50), width: responsiveSizes(height, width, scale, fontScale, 50) }} onPress={() => setTrackScreen(prevState => ({ ...prevState, tracking: false }))}>
                                    <SVG_ICONS.CloseWindow />
                                </TouchableOpacity>
                                <Text style={{ color: "black", fontSize: resposiveFontSize(height, width, scale, fontScale, 20), fontFamily: FONTS.interBold }}>{time}</Text>
                                <View></View>
                                <Text style={{ color: "#5B5B5B", fontSize: resposiveFontSize(height, width, scale, fontScale, 15), fontFamily: FONTS.interRegular }}>{distance}</Text>
                                <Text style={{ color: "#5B5B5B", fontSize: resposiveFontSize(height, width, scale, fontScale, 15), fontFamily: FONTS.interRegular }}>{moment().format("hh:mm:ss A")}</Text>
                            </View>
                            :
                            <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#676767", height: responsiveSizes(height, width, scale, fontScale, 65), flexDirection: "row", alignItems: "center" }}>
                                <Text style={{ flex: 1, fontSize: resposiveFontSize(height, width, scale, fontScale, 16), fontFamily: FONTS.interRegular, color: "#FFFFFF", textAlign: "center" }}>{time}<Text style={{ color: "#D8D8D8" }}>({distance})</Text></Text>
                                <TouchableOpacity style={{ height: responsiveSizes(height, width, scale, fontScale, 30), width: responsiveSizes(height, width, scale, fontScale, 60), borderRadius: responsiveSizes(height, width, scale, fontScale, 20), elevation: 5, backgroundColor: "#F1F1F1", borderWidth: responsiveSizes(height, width, scale, fontScale, 0.5), borderColor: "black", justifyContent: "center", alignItems: "center" }} activeOpacity={0.7} onPress={() => setTrackScreen(prevState => ({ ...prevState, tracking: true }))}>
                                    <Text style={{ color: "#3D3D3D", fontSize: resposiveFontSize(height, width, scale, fontScale, 14), fontFamily: FONTS.interRegular }}>Start</Text>
                                </TouchableOpacity>
                                <View style={{ flex: 1 }}></View>
                            </View>
                        }  */}
                    </>
                    :
                    <BottomNavBar activeName="radio" />}

                          {(vehicle_loader || isLoading || deviceDetailsLoader || services.isLoading || fuelDeatilLoader) && <Loader />}
        </SafeAreaView>
    );
};

export default React.memo(MainMapView);