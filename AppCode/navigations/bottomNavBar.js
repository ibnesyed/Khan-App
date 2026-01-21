import React, { useEffect } from "react";
import { View, TouchableOpacity, StyleSheet, useWindowDimensions, Text, Image, Platform } from 'react-native';
import { COLORS, ICONS, responsiveSizes, tabNavigation } from '../utils';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';


const BottomNavBar = ({ activeName = "home" }) => {
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();
    const alarmsCount = useSelector(({ alarmData }) => alarmData.alarmsCount);
    const { fontScale, height, scale, width } = useWindowDimensions();
  
    const navigation = useNavigation();
    const { liveDataByGroup } = useSelector(({ liveData }) => liveData);

    const goToMainMapView = async () => {
        const rightMenuItems = await Object.keys(liveDataByGroup) || [];
        if (
            rightMenuItems.length &&
            liveDataByGroup[rightMenuItems[0]] &&
            liveDataByGroup[rightMenuItems[0]][0] &&
            (liveDataByGroup[rightMenuItems[0]][0].DeviceID || liveDataByGroup[rightMenuItems[0]][0].deviceId)
        ) {
            navigation.navigate("MainMapView", { DeviceID: liveDataByGroup[rightMenuItems[0]][0].DeviceID || liveDataByGroup[rightMenuItems[0]][0].deviceId });
        }
    };
// const isGestureEnabled = insets.bottom > 0; // true if gesture navigation
// const containerHeight = isGestureEnabled ? 70 + insets.bottom : 100;


const BASE_NAV_HEIGHT = responsiveSizes(
  height,
  width,
  scale,
  fontScale,
  60
);

// Android button navigation fix
const SAFE_BOTTOM_INSET =
  Platform.OS === 'android'
    ? Math.max(insets.bottom, 24)
    : insets.bottom;

// Shadow / elevation bleed fix (5–10px issue)
const VISUAL_BUFFER = 8;

// 👉 exportable value
const bottomNavHeight =
  BASE_NAV_HEIGHT + SAFE_BOTTOM_INSET + VISUAL_BUFFER;


  const containerHeight =
  BASE_NAV_HEIGHT + SAFE_BOTTOM_INSET;






   const styles = StyleSheet.create({
container: {
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 0,
  height: containerHeight,
  paddingBottom: SAFE_BOTTOM_INSET,
  backgroundColor: '#ffffffff',
  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-evenly',
  elevation: 10,
},
    boxSize: {
        flex: 1,
        height: 60,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 5, // box near top
       
    },
    iconSize: {
        width: 25,   // reasonable icon size
        height: 25,  // keeps text visible below
        marginBottom: 2,
        resizeMode: "contain",
    },
    // bellIcon: {
    //     shadowColor: '#000',
    //     shadowOffset: { width: 0, height: 4 },
    //     shadowOpacity: 0.3,
    //     shadowRadius: 4,
    //     elevation: 5,
    //     borderRadius: 100,
    //     padding: 5,
        
    // },
});

    return (
        <View style={styles.container}>
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => activeName === "home" ? null : navigation.navigate("Dashboard")}
                style={[styles.boxSize, activeName === "home" ]}
            >
                <Image
                    source={tabNavigation[`${activeName === "home" ? "activeTab" : "nonActiveTab"}`].dashboard}
                    style={styles.iconSize}
                />
                <Text style={{ color: activeName === "home" ? "red" : "silver", fontSize: 10, lineHeight: 10 }}>
                    Dashboard
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => activeName === "car" ? null : navigation.navigate("Assets")}
                style={[styles.boxSize, activeName === "car" ]}
            >
                <Image
                    source={tabNavigation[`${activeName === "car" ? "activeTab" : "nonActiveTab"}`].car}
                    style={styles.iconSize}
                />
                <Text style={{ color: activeName === "car" ? "red" : "silver", fontSize: 10, marginTop: 4 }}>
                    Asset
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => activeName === "bell" ? null : navigation.navigate("Notifications")}
                style={[styles.boxSize, activeName === "bell" ]}
            >
                {!!alarmsCount && (
                    <View style={{ backgroundColor: "blue", position: "absolute", top: 0, right: 0, height: 18, width: 18, borderRadius: 100, justifyContent: "center", alignItems: "center" }}>
                        <Text style={{ color: "white", fontSize: 10 }}>{alarmsCount}</Text>
                    </View>
                )}
                <Image
                    source={tabNavigation[`${activeName === "bell" ? "activeTab" : "nonActiveTab"}`].alrm}
                    style={styles.iconSize}
                />
                <Text style={{ color: activeName === "bell" ? "red" : "silver", fontSize: 10, marginTop: 4 }}>
                    Alarm
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => activeName === "radio" ? null : goToMainMapView()}
                style={[styles.boxSize, activeName === "radio" ]}
            >
                <Image
                    source={tabNavigation[`${activeName === "radio" ? "activeTab" : "nonActiveTab"}`].mark}
                    style={styles.iconSize}
                />
                <Text style={{ color: activeName === "radio" ? "red" : "silver", fontSize: 10, marginTop: 4 }}>
                    Tacking
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => activeName === "user" ? null : navigation.navigate("Profile")}
                style={[styles.boxSize, activeName === "user" ]}
            >
                <Image
                    source={tabNavigation[`${activeName === "user" ? "activeTab" : "nonActiveTab"}`].profile}
                    style={styles.iconSize}
                />
                <Text style={{ color: activeName === "user" ? "red" : "silver", fontSize: 10, marginTop: 4 }}>
                    Profile
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default React.memo(BottomNavBar);
