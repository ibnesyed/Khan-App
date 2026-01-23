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
    const { fontScale, height, scale, width } = useWindowDimensions();
  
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

}, [vehicle_data?.Point]);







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

 

 
   

   
 



   


  



    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
            <StatusBar backgroundColor='#CACACA' />
           
      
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
                key={selectedDeviceID} 
                onShare={shareLocation}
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
        
        </SafeAreaView>
    );
};

export default React.memo(MainMapView);