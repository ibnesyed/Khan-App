import React, { useEffect, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import LinearGradient from "react-native-linear-gradient";
import moment from "moment";

import {
  FONTS,
  ICONS,
  resposiveFontSize,
  responsiveSizes,
} from "../../utils";
import { getTodayTrips } from "../../store/actions";

const TotalTrip = ({ navigation }) => {
  const { height, width, scale, fontScale } = useWindowDimensions();
  const dispatch = useDispatch();

  const { TodayTrips, isLoading } = useSelector(
    ({ dashboard }) => dashboard
  );

  useEffect(() => {
    dispatch(getTodayTrips());
  }, []);

  /* ===================== RENDER ITEM ===================== */

  const renderItem = useCallback(
    ({ item, index }) => (
      <View style={styles.card(height, width, scale, fontScale)}>

        {/* TRIP BADGE */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>TRIP {index + 1}</Text>
        </View>

        {/* VRN */}
        <Text style={styles.vrn(height, width, scale, fontScale)}>
          VRN: {item.vrn}
        </Text>

        {/* START */}
        <View style={styles.row}>
          <ICONS.MaterialIcons
            name="flag"
            size={responsiveSizes(height, width, scale, fontScale, 16)}
            color="#2ECC71"
          />
          <View style={styles.textBlock}>
            <Text style={styles.timeText(height, width, scale, fontScale)}>
              Started:{" "}
              {moment(item.start_at).format("DD-MMM-YYYY hh:mm:ss A")}
            </Text>
            <Text style={styles.locationText(height, width, scale, fontScale)}>
              {item.start_distance || "0.5 km"} away from {item.start_loc}
            </Text>
          </View>
        </View>

        {/* DIVIDER */}
        <View style={styles.divider} />

        {/* END */}
        <View style={styles.row}>
          <ICONS.MaterialIcons
            name="flag"
            size={responsiveSizes(height, width, scale, fontScale, 16)}
            color="#E74C3C"
          />
          <View style={styles.textBlock}>
            <Text style={styles.timeText(height, width, scale, fontScale)}>
              Ended:{" "}
              {moment(item.end_at).format("DD-MMM-YYYY hh:mm:ss A")}
            </Text>
            <Text style={styles.locationText(height, width, scale, fontScale)}>
              {item.end_distance || "0.7 km"} away from {item.end_loc}
            </Text>
          </View>
        </View>
      </View>
    ),
    []
  );

  /* ===================== MAIN UI ===================== */

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
    <LinearGradient
    colors={["#ffffffff", "#ffffffff"]}
    style={{
        height: responsiveSizes(height, width, scale, fontScale, 100),
        width: "100%",
        elevation: 1,
        borderBottomWidth: 0.5,
        borderBottomColor: "#C9C9C9",
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
        paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 15),
        paddingTop: responsiveSizes(height, width, scale, fontScale, 15), // extra top margin
        paddingBottom: responsiveSizes(height, width, scale, fontScale, 10),
        backgroundColor: "#F8F8F8",
    }}
>
    <View style={{ flexDirection: "row", alignItems: "center" }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
            <ICONS.AntDesign name="left" size={responsiveSizes(height, width, scale, fontScale, 24)} color="#3C3C3C" /> 
            {/* compact back icon */}
        </TouchableOpacity>
        <Text
            style={{
                marginLeft: responsiveSizes(height, width, scale, fontScale, 10),
                color: "#3C3C3C",
                fontSize: resposiveFontSize(height, width, scale, fontScale, 16),
                fontFamily: FONTS.interBold,
            }}
        >
            Total Trip
        </Text>
    </View>
    <Text
        style={{
            color: "#3C3C3C",
            fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
            fontFamily: FONTS.interBlack,
        }}
    >
        Total: {TodayTrips?.length || 0}
    </Text>
</LinearGradient>

      {/* LIST */}
      <FlatList
        data={TodayTrips}
        renderItem={renderItem}
        keyExtractor={(item, index) =>
          `${index}-${item.start_at}-${item.end_at}`
        }
        contentContainerStyle={{
          padding: responsiveSizes(height, width, scale, fontScale, 12),
          paddingBottom: 30,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => dispatch(getTodayTrips())}
          />
        }
      />
    </SafeAreaView>
  );
};

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: (h, w, s, fs) => ({
    height: responsiveSizes(h, w, s, fs, 60),
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: responsiveSizes(h, w, s, fs, 15),
    paddingBottom: responsiveSizes(h, w, s, fs, 10),
    borderBottomWidth: 0.5,
    borderBottomColor: "#C9C9C9",
  }),

  headerLeft: {
    flexDirection: "row",
    alignItems: "flex-end",
  },

  title: (h, w, s, fs) => ({
    marginLeft: responsiveSizes(h, w, s, fs, 8),
    color: "#3C3C3C",
    fontSize: resposiveFontSize(h, w, s, fs, 16),
    fontFamily: FONTS.interBold,
  }),

  totalText: (h, w, s, fs) => ({
    color: "#000",
    fontSize: resposiveFontSize(h, w, s, fs, 12),
    fontFamily: FONTS.interBlack,
  }),

  card: (h, w, s, fs) => ({
    backgroundColor: "#FFFFFF",
    borderRadius: responsiveSizes(h, w, s, fs, 12),
    padding: responsiveSizes(h, w, s, fs, 14),
    marginBottom: responsiveSizes(h, w, s, fs, 12),
    borderWidth: 1,
    borderColor: "#E5E5E5",
  }),

  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#CFE2F3",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },

  badgeText: {
    color: "#2C5AA0",
    fontSize: 12,
    fontFamily: FONTS.interBold,
  },

  vrn: (h, w, s, fs) => ({
    fontSize: resposiveFontSize(h, w, s, fs, 14),
    fontFamily: FONTS.interBold,
    color: "#000",
    marginBottom: 10,
  }),

  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  textBlock: {
    marginLeft: 10,
    flex: 1,
  },

  timeText: (h, w, s, fs) => ({
    fontSize: resposiveFontSize(h, w, s, fs, 12),
    fontFamily: FONTS.interMedium,
    color: "#000",
  }),

  locationText: (h, w, s, fs) => ({
    fontSize: resposiveFontSize(h, w, s, fs, 11),
    fontFamily: FONTS.interRegular,
    color: "#555",
    marginTop: 2,
  }),

  divider: {
    height: 1,
    backgroundColor: "#EAEAEA",
    marginVertical: 10,
  },
});

export default React.memo(TotalTrip);
