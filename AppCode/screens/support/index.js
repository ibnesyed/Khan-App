import React from "react";
import {
  StyleSheet,
  View,
  Text,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Linking,
  useWindowDimensions,
  Platform,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { FONTS, COLORS, ICONS, responsiveSizes, resposiveFontSize } from "../../utils";

const SUPPORT_DETAILS = {
  companyName: "Khans Tracking",
  phone: "+923118211222", // Update with your actual helpline number
  email: "info@khanstracking.com", // Update with your actual support email
  whatsapp: "+923118211222", // Phone number without + or spaces for WhatsApp link
  hours: "24/7 Customer Support",
};

const Support = ({ navigation }) => {
  const { fontScale, height, scale, width } = useWindowDimensions();

  // Action Helpers
  const handleCall = () => {
    Linking.openURL(`tel:${SUPPORT_DETAILS.phone}`);
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${SUPPORT_DETAILS.email}`);
  };

  const handleWhatsApp = () => {
    const url = `whatsapp://send?phone=${SUPPORT_DETAILS.whatsapp}&text=Hello%20Khans%20Tracking%20Support,`;
    Linking.openURL(url).catch(() => {
      // Fallback to web link if WhatsApp app is not installed
      Linking.openURL(`https://wa.me/${SUPPORT_DETAILS.whatsapp}`);
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Header Banner */}
      <LinearGradient
        colors={["#1E293B", "#0F172A"]}
        style={[
          styles.header,
          {
            paddingTop: Platform.OS === "ios" ? 54 : (StatusBar.currentHeight || 24) + 12,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <ICONS.AntDesign
              name="left"
              size={responsiveSizes(height, width, scale, fontScale, 22)}
              color="#FFFFFF"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Support Center</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Company Branding Badge */}
        <View style={styles.brandContainer}>
          <Text style={styles.companyName}>{SUPPORT_DETAILS.companyName}</Text>
          <Text style={styles.tagline}>{SUPPORT_DETAILS.hours}</Text>
        </View>
      </LinearGradient>

      {/* Main Content Area */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Get in Touch</Text>

        {/* Call Action Card */}
        <TouchableOpacity style={styles.card} onPress={handleCall} activeOpacity={0.8}>
          <View style={[styles.iconBox, { backgroundColor: "#EEF2FF" }]}>
            <ICONS.Feather name="phone-call" size={22} color="#4F46E5" />
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardLabel}>Helpline Number</Text>
            <Text style={styles.cardValue}>{SUPPORT_DETAILS.phone}</Text>
          </View>
          <ICONS.AntDesign name="right" size={16} color="#94A3B8" />
        </TouchableOpacity>

        {/* Email Action Card */}
        <TouchableOpacity style={styles.card} onPress={handleEmail} activeOpacity={0.8}>
          <View style={[styles.iconBox, { backgroundColor: "#F0FDF4" }]}>
            <ICONS.Feather name="mail" size={22} color="#16A34A" />
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardLabel}>Email Address</Text>
            <Text style={styles.cardValue}>{SUPPORT_DETAILS.email}</Text>
          </View>
          <ICONS.AntDesign name="right" size={16} color="#94A3B8" />
        </TouchableOpacity>

        {/* WhatsApp Support Card */}
        {/* <TouchableOpacity style={styles.card} onPress={handleWhatsApp} activeOpacity={0.8}>
          <View style={[styles.iconBox, { backgroundColor: "#ECFDF5" }]}>
            <ICONS.FontAwesome name="whatsapp" size={24} color="#10B981" />
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardLabel}>WhatsApp Assistance</Text>
            <Text style={styles.cardValue}>Chat with Support</Text>
          </View>
          <ICONS.AntDesign name="right" size={16} color="#94A3B8" />
        </TouchableOpacity> */}

        {/* Helpful Info Note */}
        <View style={styles.infoBanner}>
          <ICONS.Feather name="info" size={18} color="#0284C7" />
          <Text style={styles.infoText}>
            Our team is available 24/7 to assist you.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: FONTS.interBold || "System",
    fontWeight: "700",
  },
  brandContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  companyName: {
    color: "#FFFFFF",
    fontSize: 22,
    fontFamily: FONTS.interBold || "System",
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  tagline: {
    color: "#94A3B8",
    fontSize: 13,
    fontFamily: FONTS.interRegular || "System",
    marginTop: 4,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: FONTS.interBold || "System",
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 16,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  cardTextContainer: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 12,
    fontFamily: FONTS.interRegular || "System",
    color: "#64748B",
    marginBottom: 2,
  },
  cardValue: {
    fontSize: 15,
    fontFamily: FONTS.interBold || "System",
    fontWeight: "600",
    color: "#0F172A",
  },
  infoBanner: {
    flexDirection: "row",
    backgroundColor: "#E0F2FE",
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
    alignItems: "flex-start",
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 13,
    color: "#0369A1",
    lineHeight: 18,
    fontFamily: FONTS.interRegular || "System",
  },
});

export default React.memo(Support);