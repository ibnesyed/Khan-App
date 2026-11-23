import React, { useEffect, useState } from "react";
import { Text, SafeAreaView, View, StyleSheet, Image, ScrollView, Dimensions, TouchableOpacity, RefreshControl, Modal, TextInput, ActivityIndicator, StatusBar } from "react-native";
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
import { httpRequest } from "../../../config";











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
                    //  console.log("Async Retrieved for TripsSummary:", parsedTripsSummary);
                    setSynchtripdata(parsedTripsSummary);
                }
    
                if (driveractivityData) {
                    const parsedDriverActivity = JSON.parse(driveractivityData);
                    // console.log("Async Retrieved for Driver Activity:", parsedDriverActivity);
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
            console.log("Complete API Response:", response);
    
            const updatedTripsSummary = response?.TripsSummary || {};
            const updatedDriverActivity = response?.DriverActivityDetail || [];  // Ensure the correct key name from the API response
    
            console.log("After Update Tripsummery Response:", updatedTripsSummary);
            console.log("After Update DriverActivity Response:", updatedDriverActivity);
    
            // Store TripsSummary in AsyncStorage
            if (updatedTripsSummary) {
                await AsyncStorage.setItem('TripsSummary', JSON.stringify(updatedTripsSummary));
                console.log("TripsSummary stored successfully:", updatedTripsSummary);
                setSynchtripdata(updatedTripsSummary);
            } else {
                console.log("TripsSummary is null or undefined, data won't be stored!");
            }
    
            // Store DriverActivityDetailObj in AsyncStorage under a separate key
            if (updatedDriverActivity && updatedDriverActivity.length > 0) {
                console.log("DriverActivityDetail before storing:", updatedDriverActivity);
                await AsyncStorage.setItem('DriverActivityDetail', JSON.stringify(updatedDriverActivity));  // Change key name
                console.log("DriverActivityDetail stored successfully:", updatedDriverActivity);
                setSynchdriveractivity(updatedDriverActivity);
            } else {
                console.log("DriverActivityDetailObj is null or empty, data won't be stored!");
            }
    
        } catch (error) {
            console.error("Error in handleSynchdata:", error);
        } finally {
            setLoading(false);
        }
    };


  useEffect(()=>{
    handleSynchdata();
  }, []);  
    



    useEffect(() => {
      

        if (synctripdata) {
            console.log("TripsSummary Data:", synctripdata);
        }
        if (synchdriveractivty) {
            console.log("Driver Activity State Data:", synchdriveractivty);
        }
    }, [synctripdata, synchdriveractivty]);



    return (
        <></>
    );
};
export default React.memo(Dashboard);