import React, { useEffect, useState } from "react";

import { Text, SafeAreaView, View, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions, TextInput } from "react-native";
import { signOut } from "../../store/actions";
import { useDispatch, useSelector } from 'react-redux'
import { FONTS, responsiveSizes, resposiveFontSize, SVG_ICONS } from "../../utils";
import LinearGradient from 'react-native-linear-gradient';
import BottomNavBar from "../../navigations/bottomNavBar";
import { Button } from "react-native-share";
import {  setFuelPrice } from "../../store/actions";

const Profile = ({ navigation }) => {

    const fuelPrice = useSelector(({ auth }) => auth.fuelPrice)
    const [enteredFuelPrice, setEnteredFuelPrice] = useState(fuelPrice || 0);


    const { fontScale, height, scale, width } = useWindowDimensions();
    const styles = StyleSheet.create({
        linearGradient: {
            height: responsiveSizes(height, width, scale, fontScale,250),
            // flex: 0.5,
            // width: "100%",
            elevation: 5,
            borderBottomWidth: responsiveSizes(height, width, scale, fontScale,0.1),
            borderBottomColor: "#C9C9C9",
            justifyContent: "center",
            alignItems: "center"
        },
        fuelpriceinput: {
            borderWidth: 1,
            borderColor: '#ccc',
            fontSize:18,
            
            paddingLeft:16,
            fontWeight:'bold',
            color:'grey',
            marginRight: 10, // Spacing between TextInput and button
            width: '60%',
            borderTopLeftRadius:5,
            borderTopRightRadius:5,
            borderBottomLeftRadius:5,
            borderBottomRightRadius:5,


        },
        userinputstyle:{
            flexDirection: 'row', // Align items horizontally
            alignItems: 'center', // Vertically align items
            justifyContent: 'space-between', // Adjust spacing
            padding: 3,
            marginLeft: 5,
           

        },
        inputheading:{
           
            marginLeft:10,
            marginTop:10,

        },
        updatebtn: {
            backgroundColor: '#007bff', // Button background color
            paddingVertical: 8,         // Vertical padding
            paddingHorizontal: 16,      // Horizontal padding
            borderRadius: 5,            // Rounded corners
            alignItems: 'center',  
            marginRight:10,     // Center text horizontally
          },
          updateText: {
            color: '#fff',              // Text color
            fontSize: 14,               // Text size
            fontWeight: 'normal',         // Bold text
            
          },
    });
    const dispatch = useDispatch();
    const user = useSelector(({ auth }) => auth.user);
    
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
            <LinearGradient colors={["#C3C3C3", "#E5E5E5"]} style={styles.linearGradient}>
                <TouchableOpacity onPress={() => dispatch(signOut())} style={{ position: "absolute", top: responsiveSizes(height, width, scale, fontScale,20), right: responsiveSizes(height, width, scale, fontScale,20) }}>
                    <View style={{ height: responsiveSizes(height, width, scale, fontScale,50), width: responsiveSizes(height, width, scale, fontScale,50) }}>
                        <SVG_ICONS.Logout />
                    </View>
                </TouchableOpacity>
                <View style={{ justifyContent: "center", alignItems: "center" }}>
                    <View style={{ marginBottom: responsiveSizes(height, width, scale, fontScale,10), height: responsiveSizes(height, width, scale, fontScale,100), width: responsiveSizes(height, width, scale, fontScale,100), backgroundColor: "#F1F1F1", borderRadius: responsiveSizes(height, width, scale, fontScale,100), justifyContent: "center", alignItems: "center", borderWidth: responsiveSizes(height, width, scale, fontScale,1), borderColor: "black" }}>
                        <View style={{ height: responsiveSizes(height, width, scale, fontScale,60), width: responsiveSizes(height, width, scale, fontScale,60) }}>
                            <SVG_ICONS.Avatar />
                        </View>
                    </View>
                    <Text onPress={() => navigation.navigate("EditProfile")} style={{ fontSize: resposiveFontSize(height, width, scale, fontScale,18), color: "#4A4A4A", fontFamily: FONTS.interRegular }}>{user?.userName || "---"}</Text>
                </View>
            </LinearGradient>
            <ScrollView style={{ flex: 1 }}>
                <TouchableOpacity onPress={() => navigation.navigate("Support")} activeOpacity={0.5} style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-start", padding: responsiveSizes(height, width, scale, fontScale,15), borderBottomColor: "#E9E9E9", borderBottomWidth: responsiveSizes(height, width, scale, fontScale,1) }}>
                    <View style={{ height: responsiveSizes(height, width, scale, fontScale,40), width: responsiveSizes(height, width, scale, fontScale,40) }}>
                        <SVG_ICONS.User />
                    </View>
                    <Text style={{ color: "black", fontSize: resposiveFontSize(height, width, scale, fontScale,14), fontFamily: FONTS.interRegular, marginLeft: responsiveSizes(height, width, scale, fontScale,15) }}>Contact Support 24/7</Text>
                </TouchableOpacity>
                {/* <TouchableOpacity onPress={() => navigation.navigate("ddd")} activeOpacity={0.5} style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-start", padding: responsiveSizes(height, width, scale, fontScale,15), borderBottomColor: "Black", borderBottomWidth: responsiveSizes(height, width, scale, fontScale,1) }}>
                    <View style={{ height: responsiveSizes(height, width, scale, fontScale,35), width: responsiveSizes(height, width, scale, fontScale,35) }}>
                        <SVG_ICONS.HandWithPen />
                    </View>
                    <Text style={{ color: "black", fontSize: resposiveFontSize(height, width, scale, fontScale,14), fontFamily: FONTS.interRegular, marginLeft: responsiveSizes(height, width, scale, fontScale,15) }}>Feedback</Text>
                </TouchableOpacity> */}
                <View >
                    <Text style={styles.inputheading}>Update Current Fuel Price</Text>
                    <View style={styles.userinputstyle}>
                    <TextInput
                    style={styles.fuelpriceinput}
                    keyboardType="numeric"
                    onChangeText={(text)=> setEnteredFuelPrice(text)}
                    value={String(enteredFuelPrice)}
                    >

                    </TextInput>
                    <TouchableOpacity 
                    style={styles.updatebtn}
                    onPress={() => dispatch(setFuelPrice(enteredFuelPrice))}
                    >
                       

                        <Text style={styles.updateText}>Update</Text>
                      
                    </TouchableOpacity>
                    </View>
                </View>
                {/* <TouchableOpacity onPress={() => navigation.navigate("Settings")} activeOpacity={0.5} style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-start", padding: responsiveSizes(height, width, scale, fontScale,15), borderBottomColor: "Black", borderBottomWidth: responsiveSizes(height, width, scale, fontScale,1) }}>
                    <View style={{ height: responsiveSizes(height, width, scale, fontScale,30), width: responsiveSizes(height, width, scale, fontScale,30) }}>
                        <SVG_ICONS.Settings />
                    </View>
                    <Text style={{ color: "black", fontSize: resposiveFontSize(height, width, scale, fontScale,14), fontFamily: FONTS.interRegular, marginLeft: responsiveSizes(height, width, scale, fontScale,15) }}>Settings</Text>
                </TouchableOpacity> */}
            </ScrollView>
            <View style={{ flex: 0.35, justifyContent: "center", alignItems: "center", marginBottom: responsiveSizes(height, width, scale, fontScale,50), flexDirection: "row" }}>
                <View style={{ height: responsiveSizes(height, width, scale, fontScale,40), width: responsiveSizes(height, width, scale, fontScale,40) }}>
                    <SVG_ICONS.Versions />
                </View>
                <Text style={{ color: "#646464", fontSize: resposiveFontSize(height, width, scale, fontScale,12), fontFamily: FONTS.interRegular, marginLeft: responsiveSizes(height, width, scale, fontScale,5) }}>Version: 2.1</Text>
            </View>
            <BottomNavBar activeName="user" />
        </SafeAreaView>
    );
};
export default React.memo(Profile);