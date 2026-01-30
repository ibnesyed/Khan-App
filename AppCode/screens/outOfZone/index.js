import React, { useEffect } from "react";
import { Text, SafeAreaView, View, StyleSheet, TouchableOpacity, FlatList, RefreshControl, useWindowDimensions } from "react-native";
import { useDispatch, useSelector } from 'react-redux'
import { FONTS, ICONS, resposiveFontSize, responsiveSizes } from "../../utils";
import LinearGradient from 'react-native-linear-gradient';
import { getFLeetOutOfZone } from "../../store/actions";
import moment from "moment/moment";

const OutOfZone = ({ navigation }) => {
    const { fontScale, height, scale, width } = useWindowDimensions();
const styles = StyleSheet.create({
    headerContainer: {
        height: responsiveSizes(height, width, scale, fontScale, 100), // slightly taller
        width: "100%",
        flexDirection: "row",
        alignItems: "flex-end", // align items at the bottom
        justifyContent: "center",
        paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 15),
        borderBottomWidth: 0.5,
        borderBottomColor: "#D1D1D1",
      
        backgroundColor: "#F5F5F5",
        elevation: 1,
        paddingTop: responsiveSizes(height, width, scale, fontScale, 15), // extra top padding
    },

    headerContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
    },

    backButton: {
        padding: 5,
    },

    headerTitle: {
        flex: 1,
        textAlign: "center",
        color: "#333",
        fontSize: resposiveFontSize(height, width, scale, fontScale, 16),
        fontFamily: FONTS.interBold,
    },

    totalText: {
        color: "#666",
        fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
        fontFamily: FONTS.interMedium,
    },
});

    const dispatch = useDispatch();
    const { OutOfZoneList, isLoading } = useSelector(({ dashboard }) => dashboard)
    useEffect(() => {
        dispatch(getFLeetOutOfZone())
    }, [])


    useEffect(() => {
  console.log("🟢 OutOfZoneList from Redux:", OutOfZoneList);

}, [OutOfZoneList, isLoading]);
    // [{ "deviceId": "352503094240741", "deviceStatus": "ACC Off,Immobilizer Off,Parked", "gpsDateTime": "2023-09-29T00:48:12", "location": "0.991KM FROM CHAK MUSLIM GUJRANWALA", "recDateTime": "2023-09-29T00:53:14", "vrn": "ADJ-21-019" }]
    const Item = ({ item }) => {
        return (
            <>
                <Text style={{ color: "black", fontSize: resposiveFontSize(height, width, scale, fontScale,12), fontFamily: FONTS.interMedium, marginLeft: responsiveSizes(height, width, scale, fontScale,20) }}>{item.vrn}</Text>
                <View style={{ backgroundColor: "#7D7D7D", borderRadius: responsiveSizes(height, width, scale, fontScale,10), padding: responsiveSizes(height, width, scale, fontScale,10), marginHorizontal: responsiveSizes(height, width, scale, fontScale,10), marginBottom: responsiveSizes(height, width, scale, fontScale,5) }}>
                    <Text style={{ color: "white", fontSize: resposiveFontSize(height, width, scale, fontScale,12), fontFamily: FONTS.interMedium }}>{item.deviceStatus}</Text>
                    <Text style={{ color: "black", fontSize: resposiveFontSize(height, width, scale, fontScale,12), fontFamily: FONTS.interMedium, marginVertical: responsiveSizes(height, width, scale, fontScale,2) }}>{moment(item.gpsDateTime).format("DD-MMM-YYYY hh:mm:ss A")}</Text>
                    <Text style={{ color: "white", fontSize: resposiveFontSize(height, width, scale, fontScale,12), fontFamily: FONTS.interMedium }}>{item.location}</Text>
                </View>
            </>
        )
    }
    return (
  <SafeAreaView style={{ flex: 1, backgroundColor: "#F8F8F8" }}>
  <LinearGradient 
    colors={["#ffffffff", "#ffffffff"]} 
    style={styles.headerContainer}
  >
    <View style={styles.headerContent}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <ICONS.AntDesign 
          name="left" 
          size={responsiveSizes(height, width, scale, fontScale, 24)} 
          color="#555" 
        />
      </TouchableOpacity>

      <Text style={styles.headerTitle}>Out of Zone</Text>

      <Text style={styles.totalText}>Total: {OutOfZoneList?.length || 0}</Text>
    </View>
  </LinearGradient>

  <FlatList
    style={{ flex: 1, paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 15), marginTop: 10 }}
    contentContainerStyle={{ paddingBottom: responsiveSizes(height, width, scale, fontScale, 30) }}
    data={OutOfZoneList}
    renderItem={({ item }) => <Item item={item} />}
    keyExtractor={item => item.deviceId + item.gpsDateTime}
    refreshControl={
      <RefreshControl
        refreshing={isLoading}
        onRefresh={() => dispatch(getFLeetOutOfZone())}
        colors={["#888"]}
        tintColor="#888"
      />
    }
  />
</SafeAreaView>


    );
};
export default React.memo(OutOfZone);
