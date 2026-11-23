import React, { useEffect, useState } from "react";
import { Text, SafeAreaView, View, StyleSheet, ScrollView, FlatList, TextInput, RefreshControl, TouchableOpacity, useWindowDimensions , Modal, StatusBar} from "react-native";
import { FONTS, SVG_ICONS, resposiveFontSize, responsiveSizes } from "../../utils";
import { useDispatch, useSelector } from 'react-redux'
import BottomNavBar from "../../navigations/bottomNavBar";
import AssetGroup from "./assetGroups"

import { addFilterForLiveDataInReducer, getLiveData } from "../../store/actions";
import { Loader } from "../../Components";
// import { setFuelPrice } from "../../store/actions";

// let num = 1
const Assets = ({ navigation }) => {

    const fuelPrice = useSelector(({ auth }) => auth.fuelPrice)
    const isDisconnected = useSelector(
  state => state.network?.isDisconnected
);
  
    const { fontScale, height, scale, width } = useWindowDimensions();
    const styles = StyleSheet.create({
        container: { flex: 1, backgroundColor: "white" },
        scrollView: { flex: 1, marginBottom: responsiveSizes(height, width, scale, fontScale,60) },
        subContainer: { backgroundColor: "#f2f2f2ff", height: responsiveSizes(height, width, scale, fontScale,200), elevation: 10, paddingHorizontal: responsiveSizes(height, width, scale, fontScale,15), padding: responsiveSizes(height, width, scale, fontScale,10) },
        box: {  display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop:30 },
        div: { justifyContent: "center", alignItems: "center" },
        numbers: { fontSize: resposiveFontSize(height, width, scale, fontScale,18), fontFamily: FONTS.interBold, color: "#3F3F3F" },
        filterheading: { fontSize: resposiveFontSize(height, width, scale, fontScale,12), fontFamily: FONTS.interBold, color: "#4D4D4D" },
        heading: { color: "#656565", fontSize: resposiveFontSize(height, width, scale, fontScale,16), fontFamily: FONTS.interBold, marginLeft: responsiveSizes(height, width, scale, fontScale,5) },
        InputBox: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#F0EEEE',
            borderRadius: responsiveSizes(height, width, scale, fontScale,50),
            marginVertical: responsiveSizes(height, width, scale, fontScale,10),
            width: responsiveSizes(height, width, scale, fontScale,300),
            height: responsiveSizes(height, width, scale, fontScale,42),
            alignSelf: "center",
            paddingHorizontal: responsiveSizes(height, width, scale, fontScale,10),
            backgroundColor: "white",
            elevation: 5,
    
        },

    offlineBanner: {
  position: 'absolute',
  top: 30,
  alignSelf: 'center',
  backgroundColor: '#2b2b2b',
  paddingHorizontal: 16,
  paddingVertical: 4,
  borderRadius: 20,
  zIndex: 999,
  elevation: 6,
},
serverText: {
  color: '#ffffff',
  fontSize: 12,
  fontWeight: '500',
},
       
    });
    const dispatch = useDispatch();
    const { liveDataList, vehicle_loader, moving, idle, parked, offline, online, filter, inAlarm, sumTotal, liveDataByGroup } = useSelector(({ liveData }) => liveData)


    const [searchInput, setSearchInput] = useState("")

    const addFilterForLiveData = (v) => {
        dispatch(addFilterForLiveDataInReducer(v))
    }
   useEffect(() => {
  if (isDisconnected) return;

  dispatch(getLiveData());

  return () => {
    dispatch(addFilterForLiveDataInReducer("liveDataList"));
  };
}, [isDisconnected]);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar
            backgroundColor="#D5D5D5"
            ></StatusBar>
            {isDisconnected && (
  <View style={styles.offlineBanner}>
    <Text style={styles.serverText}>
      Server disconnected. Reload app
    </Text>
  </View>
)}
            {vehicle_loader && !isDisconnected && <Loader />}
            <View style={styles.subContainer}>
                {/* <Text style={styles.heading}>Assets</Text> */}
                <View style={styles.box}>
                    <TouchableOpacity onPress={() => addFilterForLiveData("liveDataList")} style={[styles.div]}>
                        <Text style={styles.filterheading}>All</Text>
                        <View style={[filter === "liveDataList" ? { backgroundColor: "#B6B6B6", borderRadius: 5 } : {}]}>
                            <SVG_ICONS.Filterall size={responsiveSizes(height, width, scale, fontScale,50)} />
                        </View>
                        <Text style={styles.numbers}>{liveDataList.length || sumTotal}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => addFilterForLiveData("online")} style={[styles.div]}>
                    <Text style={styles.filterheading}>Online</Text>
                        <View style={[filter === "online" ? { backgroundColor: "#B6B6B6", borderRadius: 5 } : {}]}>
                            <SVG_ICONS.FilterOnline size={responsiveSizes(height, width, scale, fontScale,45)} />
                        </View>
                        <Text style={styles.numbers}>{online.length || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => addFilterForLiveData("offline")} style={[styles.div]}>
                    <Text style={styles.filterheading}>Offline</Text>
                        <View style={[{ height: responsiveSizes(height, width, scale, fontScale,45), width: responsiveSizes(height, width, scale, fontScale,45) }, filter === "offline" ? { backgroundColor: "#B6B6B6", borderRadius: 5 } : {}]}>
                            <SVG_ICONS.Filteroffline />
                        </View>
                        <Text style={styles.numbers}>{offline.length || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => addFilterForLiveData("moving")} style={[styles.div]}>
                    <Text style={styles.filterheading}>Moving</Text>
                        <View style={[{ height: responsiveSizes(height, width, scale, fontScale,43), width: responsiveSizes(height, width, scale, fontScale,43) }, filter === "moving" ? { backgroundColor: "#B6B6B6", borderRadius: 5 } : {}]}>
                            <SVG_ICONS.Filtermoving />
                        </View>
                        <Text style={styles.numbers}>{moving.length || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => addFilterForLiveData("idle")} style={[styles.div]}>
                    <Text style={styles.filterheading}>Idle</Text>
                        <View style={[{ height: responsiveSizes(height, width, scale, fontScale,43), width: responsiveSizes(height, width, scale, fontScale,43) }, filter === "idle" ? { backgroundColor: "#B6B6B6", borderRadius: 5 } : {}]}>
                            <SVG_ICONS.Filteridle />
                        </View>
                        <Text style={styles.numbers}>{idle.length || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => addFilterForLiveData("parked")} style={[styles.div]}>
                    <Text style={styles.filterheading}>Parked</Text>
                        <View style={[{ height: responsiveSizes(height, width, scale, fontScale,43), width: responsiveSizes(height, width, scale, fontScale,43) }, filter === "parked" ? { backgroundColor: "#B6B6B6", borderRadius: 5 } : {}]}>
                            <SVG_ICONS.Filterparked />
                        </View>
                        <Text style={styles.numbers}>{parked.length || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => addFilterForLiveData("inAlarm")} style={[styles.div]}>
                    <Text style={styles.filterheading}>InAlarm</Text>
                        <View style={[{ height: responsiveSizes(height, width, scale, fontScale,43), width: responsiveSizes(height, width, scale, fontScale,43), justifyContent: "center", alignItems: "center" }, filter === "inAlarm" ? { backgroundColor: "#B6B6B6", borderRadius: 5 } : {}]}>
                            <View style={[{ height: responsiveSizes(height, width, scale, fontScale,35), width: responsiveSizes(height, width, scale, fontScale,35), borderRadius: responsiveSizes(height, width, scale, fontScale,10), borderColor: "red", borderWidth: responsiveSizes(height, width, scale, fontScale,3) }, filter === "inAlarm" ? { backgroundColor: "#B6B6B6", borderRadius: 5 } : {}]}>
                                <SVG_ICONS.Bell />
                            </View>
                        </View>
                        <Text style={styles.numbers}>{inAlarm.length || 0}</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.InputBox}>
                    <View style={{ height: responsiveSizes(height, width, scale, fontScale,30), width: responsiveSizes(height, width, scale, fontScale,30) }}>
                        <SVG_ICONS.Search />
                    </View>
                    <TextInput
                        style={styles.input}
                        onChangeText={(e) => setSearchInput(e)}
                        value={searchInput}
                        placeholder="Search Vehicles"
                        placeholderTextColor="#808080"
                    />
                </View>
            </View>
            
            <View style={styles.scrollView}>
                <FlatList
                    data={Object.keys(liveDataByGroup)} // Use group names as keys
                    initialNumToRender={1}
                    maxToRenderPerBatch={1}
                    renderItem={({ item }) => {
                        const groupName = item;
                        const items = liveDataByGroup[groupName];
                        const arrayOfItems = !!searchInput ? items.filter((e) => e.VRN.toUpperCase().includes(searchInput.toUpperCase())) : items;

                        if (arrayOfItems.length > 0) {
                            return <AssetGroup data={arrayOfItems} groupName={groupName} navigation={navigation} key={groupName} />;
                        } else {
                            return null; // Render nothing for groups with no matching items
                        }
                    }}
                    keyExtractor={(item) => item}
                  refreshControl={
  <RefreshControl
    refreshing={false}
    onRefresh={() => {
      if (!isDisconnected) {
        dispatch(getLiveData());
      }
    }}
  />
}
                />
        
            </View>
          
            <BottomNavBar activeName="car" />
        </SafeAreaView>
    );
};
export default React.memo(Assets);