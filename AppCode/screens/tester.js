import React, { useEffect, useState } from "react";
import { Text, SafeAreaView, View, StyleSheet, Image, ScrollView, Dimensions, TouchableOpacity, RefreshControl, Modal, TextInput, ActivityIndicator } from "react-native";
import { useDispatch, useSelector } from 'react-redux'
import { Loader, TestChart } from "../../Components";
import { FONTS, COLORS, IMAGES, ICONS, ICON_IMAGES,SVG_ICONS, resposiveFontSize, responsiveSizes } from "../../utils";
import LinearGradient from 'react-native-linear-gradient';
import BottomNavBar from "../../navigations/bottomNavBar";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
    LineChart,
} from "react-native-chart-kit";
import { getAlarmData, getDashboardData, getDashboarddetaildata, getLiveData, getMessages, setFuelPrice } from "../../store/actions";
import { useWindowDimensions } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
// setFuelPrice
const Dashboard = ({ navigation }) => {
    const { fontScale, height, scale, width } = useWindowDimensions();
    const fuelPrice = useSelector(({ auth }) => auth.fuelPrice)
    const [enteredFuelPrice, setEnteredFuelPrice] = useState(0);
   
    const dispatch = useDispatch();
    const messagesCount = useSelector(({ messages }) => messages.messagesCount)
    const { DashBoard, DrivingBehaviourObj, DriverActivityDetailObj, TripsSummary, isLoading } = useSelector(({ dashboard }) => dashboard)
    const [loading, setLoading] = useState(false);

    const [synctripdata,  setSynchtripdata] = useState(null);
    const [synchdriveractivty, setSynchdriveractivity] =useState(null);



    useEffect(() => {
        const loadsynchdata = async () => {
            try {
                const tripsummerydata = await AsyncStorage.getItem('TripsSummary');
                const driveractivityData = await AsyncStorage.getItem('DriverActivityDetailObj');
    
                if (tripsummerydata) {
                    const parsedTripsSummary = JSON.parse(tripsummerydata);
                     console.log("Async Retrieved for TripsSummary:", parsedTripsSummary);
                    setSynchtripdata(parsedTripsSummary);
                }
    
                if (driveractivityData) {
                    const parsedDriverActivity = JSON.parse(driveractivityData);
                    console.log("Async Retrieved for Driver Activity:", parsedDriverActivity);
                    setSynchdriveractivity(parsedDriverActivity);
                }
            } catch (error) {
                console.error('Error loading sync data:', error);
            }
        };
    
        loadsynchdata();
    }, []);

    

    const mainPageRefresh = () => {
        dispatch(getDashboardData())
    
        dispatch(getLiveData())
        dispatch(getMessages())
        dispatch(getAlarmData())
    }

    useFocusEffect(React.useCallback(() => {
        mainPageRefresh()
    }, []))

    const handleSynchdata = async () => {
        setLoading(true);
        try {
            
            const response = await dispatch(getDashboarddetaildata());
    
          
            const updatedTripsSummary = response?.TripsSummary || TripsSummary;
            const updatedDriverActivity = response?.DriverActivityDetailObj || DriverActivityDetailObj;
    
            if (updatedTripsSummary) {
                await AsyncStorage.setItem('TripsSummary', JSON.stringify(updatedTripsSummary));
                console.log("TripsSummary stored successfully:", updatedTripsSummary);
                setSynchtripdata(updatedTripsSummary);
            } else {
                console.log("TripsSummary is null or undefined, data won't be stored!");
            }
    
            if (updatedDriverActivity) {
                console.log("DriverActivityDetailObj before storing:", updatedDriverActivity);
                await AsyncStorage.setItem('DriverActivityDetailObj', JSON.stringify(updatedDriverActivity));
                const storedDriverActivity = await AsyncStorage.getItem('DriverActivityDetailObj');
                console.log("Stored DriverActivityDetailObj:", JSON.parse(storedDriverActivity));
                setSynchdriveractivity(updatedDriverActivity);
            } else {
                console.log("DriverActivityDetailObj is null or undefined, data won't be stored!");
            }
        } catch (error) {
            console.error("Error in handleSynchdata:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
      

        if (synctripdata) {
            console.log("TripsSummary Data:", synctripdata);
        }
        if (synchdriveractivty) {
            console.log("Driver Activity State Data:", synchdriveractivty);
        }
    }, [synctripdata, synchdriveractivty]);



    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
            {isLoading && <Loader />}
     
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={false} onRefresh={mainPageRefresh} />
                }
                style={{ flex: 1, marginBottom: responsiveSizes(height, width, scale, fontScale, 60) }}>
                <Text style={{ marginHorizontal: responsiveSizes(height, width, scale, fontScale, 20), marginTop: responsiveSizes(height, width, scale, fontScale, 20), color: "#656565", fontSize: resposiveFontSize(height, width, scale, fontScale, 14), fontFamily: FONTS.interRegular }}>Asset</Text>
           
                <View style={{ borderBottomWidth: responsiveSizes(height, width, scale, fontScale, 0.5), borderBottomColor: "grey", marginHorizontal: responsiveSizes(height, width, scale, fontScale, 20), marginVertical: responsiveSizes(height, width, scale, fontScale, 10) }} />
               
                <View>
                    { loading ? (
                        <ActivityIndicator size="small"/>
                                   
                    ): (
                        <TouchableOpacity style={{ height: responsiveSizes(height, width, scale, fontScale, 30), marginBottom: responsiveSizes(height, width, scale, fontScale, 0), width: responsiveSizes(height, width, scale, fontScale, 120), padding: responsiveSizes(height, width, scale, fontScale, 0), marginTop: responsiveSizes(height, width, scale, fontScale, 15, ), alignSelf:'center' }}onPress={handleSynchdata}>

                        <View style={{alignSelf:'center', display:'flex', flexDirection:'row'}}>
                        <ICONS.Ionicons name='refresh' size={20}/><Text style={{fontSize: 16, marginLeft:3}} >Sync Latest Data</Text>
                        </View>
                       
                    </TouchableOpacity>
                    )

                    }
                </View>
                <LinearGradient colors={["#CB7A00", "#FFBA09"]} style={{ margin: responsiveSizes(height, width, scale, fontScale, 10), marginTop: responsiveSizes(height, width, scale, fontScale, 5), borderRadius: responsiveSizes(height, width, scale, fontScale, 10) }}>
                    <View style={{ paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 15), paddingVertical: responsiveSizes(height, width, scale, fontScale, 5) }}>
                        <Text style={{ color: "#FFFFFF", fontSize: resposiveFontSize(height, width, scale, fontScale, 18), fontFamily: FONTS.interExtraBold }}>Today Fuel Usage</Text>
                        <View style={{ flexDirection: "row", paddingVertical: responsiveSizes(height, width, scale, fontScale, 15), paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 25) }}>
                            <Image source={ICON_IMAGES.GasPump} style={{ width: responsiveSizes(height, width, scale, fontScale, 70), height: responsiveSizes(height, width, scale, fontScale, 73), marginRight: responsiveSizes(height, width, scale, fontScale, 20) }} />
                            <View>
                                <Text style={{ fontSize: resposiveFontSize(height, width, scale, fontScale, 45), fontFamily: FONTS.interExtraBold, color: "white" }}>{synctripdata?.FuelConsume|| 0} <Text style={{ fontSize: resposiveFontSize(height, width, scale, fontScale, 16), fontFamily: FONTS.interRegular, }}> Liter</Text></Text>
                                <Text style={{ fontSize: resposiveFontSize(height, width, scale, fontScale, 16), fontFamily: FONTS.interRegular, color: "white" }}>{synctripdata?.FuelAverage || 0} -km/L</Text>
                            </View>
                        </View>
                    </View>
                    <View style={{ borderTopWidth: responsiveSizes(height, width, scale, fontScale, 0.5), borderTopColor: "#FFFFFF", flexDirection: "row", flex: 1 }}>
                        <View style={{ flex: 1, borderRightWidth: responsiveSizes(height, width, scale, fontScale, 0.5), borderRightColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
                            <Text style={{ color: "#FFFFFF", fontSize: resposiveFontSize(height, width, scale, fontScale, 20), fontFamily: FONTS.interBold }}>{synctripdata?.TripDistance || 0} <Text style={{ color: "#AE6900", fontSize: resposiveFontSize(height, width, scale, fontScale, 16), fontFamily: FONTS.interMedium }}> KM</Text></Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={{ padding: responsiveSizes(height, width, scale, fontScale, 5), flex: 1, borderBottomWidth: responsiveSizes(height, width, scale, fontScale, 0.5), borderBottomColor: "#FFFFFF", alignItems: "flex-start", justifyContent: "center", paddingLeft: responsiveSizes(height, width, scale, fontScale, 25) }}>
                                <Text style={{ color: "#FFFFFF", fontSize: resposiveFontSize(height, width, scale, fontScale, 16), fontFamily: FONTS.interBold }}>{synctripdata?.TravelTime || ""} <Text style={{ color: "#AE6900" }}> Drive</Text></Text>
                            </View>
                            <View style={{ padding: responsiveSizes(height, width, scale, fontScale, 5), flex: 1, alignItems: "flex-start", justifyContent: "center", paddingLeft: responsiveSizes(height, width, scale, fontScale, 25) }}>
                                <Text style={{ color: "#FFFFFF", fontSize: resposiveFontSize(height, width, scale, fontScale, 16), fontFamily: FONTS.interBold }}>{synctripdata?.IdleTime || ""} <Text style={{ color: "#AE6900" }}> Idle</Text></Text>
                            </View>
                        </View>

                    </View>
                </LinearGradient>
                <Text style={{ alignSelf: "center", textAlign: "center", color: "orange", fontFamily: FONTS.interBold, fontSize: resposiveFontSize(height, width, scale, fontScale, 16) }}>Driver Behavior</Text>
                <View style={{ alignItems: "center", justifyContent: "center" }}>
                    <LineChart
                        data={{
                            // labels: ["Over Speed", "Harsh Break", "Accident", "Harsh Acceleration", "Harsh Cornering"],
                            labels: ["Cornering", "Breaking", "Accelerating", "OverSpeed"],
                            datasets: [
                                {
                                    data: [
                                        // DrivingBehaviourObj["Accident"] || 0,
                                        synchdriveractivty?.["Harsh Cornering"] || 0,
                                        synchdriveractivty?.["Harsh Break"] || 0,
                                        synchdriveractivty?.["Harsh Acceleration"] || 0,
                                        synchdriveractivty?.["Over Speed"] || 0,
                                    ]
                                }
                            ]
                        }}
                        width={width - responsiveSizes(height, width, scale, fontScale, 20)} // from react-native
                        height={responsiveSizes(height, width, scale, fontScale, 220)}
                        yAxisInterval={4} // optional, defaults to 1
                        withShadow={true}
                        withInnerLines={true}
                        withOuterLines={true}
                        withVerticalLines={true}
                        chartConfig={{
                            backgroundColor: "#0F52BA",
                            backgroundGradientFrom: "#0F52BA",
                            backgroundGradientTo: "#0F52BA",
                            decimalPlaces: 2, // optional, defaults to 2dp
                            color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            propsForLabels: {
                                alignmentBaseline: "text-top",
                                fontFamily: FONTS.interMedium,

                            },
                            style: {
                            },
                            propsForDots: {
                                r: "5",
                                strokeWidth: "2",
                                stroke: "#0F52BA"
                            }
                        }}
                        style={{
                            marginVertical: responsiveSizes(height, width, scale, fontScale, 10),
                            marginBottom: responsiveSizes(height, width, scale, fontScale, 25),
                            borderRadius: responsiveSizes(height, width, scale, fontScale, 10),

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
        </SafeAreaView>
    );
};
export default React.memo(Dashboard);