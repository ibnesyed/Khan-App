import React, { useEffect } from "react";
import { Text, SafeAreaView, View, StyleSheet, TouchableOpacity, FlatList, useWindowDimensions } from "react-native";
import { useDispatch, useSelector } from 'react-redux';
import { FONTS, ICONS, resposiveFontSize, responsiveSizes } from "../../utils";
import { getMessages } from "../../store/actions/messages";

const Messages = ({ navigation }) => {
  const { fontScale, height, scale, width } = useWindowDimensions();
  const messages = useSelector(({ messages }) => messages.messages);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getMessages(() => null));
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString("default", { month: "short" });
    const year = date.getFullYear();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    const ampm = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 || 12;

    return `${day < 10 ? "0" : ""}${day}-${month}-${year} ${hour12 < 10 ? "0" : ""}${hour12}:${minutes < 10 ? "0" : ""}${minutes}:${seconds < 10 ? "0" : ""}${seconds}${ampm}`;
  };

  // Map alarm type to icon & color
  const getAlarmIcon = (event) => {
    switch (event) {
      case "Power Off":
        return { icon: "flash", color: "#F50000" }; // red
      case "ACC On":
        return { icon: "power", color: "#1EFABC" }; // green
      case "Geofence In":
        return { icon: "triangle", color: "#3B82F6" }; // blue
      default:
        return { icon: "alert", color: "#9E9E9E" }; // gray
    }
  };

  const Item = ({ item }) => {
    const { icon, color } = getAlarmIcon(item.Event);

    return (
      <View
        style={{
          flexDirection: "row",
          backgroundColor: "#fff",
          borderRadius: 14,
          padding: 15,
          marginVertical: 6,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 6,
      
          alignItems: "flex-start",
        }}
      >
        {/* Left Icon */}
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 8,
            backgroundColor: color + "20", // light transparent background
            justifyContent: "center",
            alignItems: "center",
            marginRight: 12,
          }}
        >
          <ICONS.MaterialCommunityIcons name={icon} size={22} color={color} />
        </View>

        {/* Content */}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: resposiveFontSize(height, width, scale, fontScale, 16),
              fontFamily: FONTS.interBold,
              color: "#333",
            }}
          >
            {item.Event}
          </Text>

          <Text
            style={{
              fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
              fontFamily: FONTS.interMedium,
              color: "#555",
              marginTop: 2,
            }}
          >
            Reg: {item.VRN}
          </Text>

          <Text
            style={{
              fontSize: resposiveFontSize(height, width, scale, fontScale, 12),
              fontFamily: FONTS.interRegular,
              color: "#888",
              marginTop: 2,
            }}
          >
            {formatDate(item.RecDateTime)}
          </Text>

          <Text
            style={{
              fontSize: resposiveFontSize(height, width, scale, fontScale, 12),
              fontFamily: FONTS.interRegular,
              color: "#757575",
              marginTop: 4,
            }}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.Location}
          </Text>
        </View>
      </View>
    );
  };

  const styles = StyleSheet.create({
    header: {
      height: responsiveSizes(height, width, scale, fontScale, 80),
      width: "100%",
      flexDirection: "row",
      alignItems: "flex-end",
      paddingBottom: responsiveSizes(height, width, scale, fontScale, 10),
      justifyContent: "space-between",
      paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 15),
      backgroundColor: "#fff",
      borderBottomWidth: 0.5,
      borderBottomColor: "#E0E0E0",
    },
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#e5e6ebff" }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ICONS.AntDesign
            name="left"
            size={responsiveSizes(height, width, scale, fontScale, 25)}
            color="#555"
          />
        </TouchableOpacity>

        <Text
          style={{
            fontSize: resposiveFontSize(height, width, scale, fontScale, 18),
            fontFamily: FONTS.interBold,
            color: "#333",
          }}
        >
          Notifications
        </Text>

        <View
          style={{
            backgroundColor: "#E0E0E0",
            borderRadius: 12,
            paddingHorizontal: 10,
            paddingVertical: 4,
          }}
        >
          <Text
            style={{
              fontSize: resposiveFontSize(height, width, scale, fontScale, 14),
              fontFamily: FONTS.interBold,
              color: "#555",
            }}
          >
            {messages.length} Total
          </Text>
        </View>
      </View>

      {/* Notifications List */}
      {!!messages.length ? (
        <FlatList
          style={{ flex: 1, paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 10) }}
          contentContainerStyle={{
            paddingVertical: responsiveSizes(height, width, scale, fontScale, 10),
            paddingBottom: responsiveSizes(height, width, scale, fontScale, 25),
          }}
          data={messages}
          keyExtractor={(item) => item.RecNo}
          renderItem={({ item }) => <Item item={item} />}
          refreshing={false}
          onRefresh={() => dispatch(getMessages(() => null))}
        />
      ) : (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text
            style={{
              fontFamily: FONTS.interBold,
              fontSize: resposiveFontSize(height, width, scale, fontScale, 22),
              color: "#B0B0B0",
              textAlign: "center",
              paddingHorizontal: 20,
            }}
          >
            No notifications available
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Messages;
