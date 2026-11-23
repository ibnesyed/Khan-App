import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  useWindowDimensions,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  Animated  
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CompleteLogo } from "../../Components";
import {
  FONTS,
  ICONS,
  ICON_IMAGES,
  responsiveSizes,
  resposiveFontSize,
} from "../../utils";
import { useSelector } from "react-redux";
import FastImage from "react-native-fast-image";

const Login = ({
  rememberMe,
  setRememberMe,
  userName,
  setUserName,
  password,
  setPassword,
  onSumbit,
}) => {
  const { fontScale, height, width, scale } = useWindowDimensions();
  const isLoading = useSelector(({ auth }) => auth.isLoading);
  const [isPasswordVisible, setPasswordVisibility] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
    const [serverMessage, setServerMessage] = useState("");
    const [fadeAnim] = useState(new Animated.Value(0));



  useEffect(() => {
  const showListener = Keyboard.addListener("keyboardDidShow", () => {
    setIsKeyboardVisible(true);
  });

  const hideListener = Keyboard.addListener("keyboardDidHide", () => {
    setIsKeyboardVisible(false);
  });

  return () => {
    showListener.remove();
    hideListener.remove();
  };
}, []);



useEffect(() => {
  let timer;
  const loadServerMessage = async () => {
    const message = await AsyncStorage.getItem("USER_REMARKS_MESSAGE");
    if (message && message !== "NA") {
      setServerMessage(message);
      await AsyncStorage.removeItem("USER_REMARKS_MESSAGE");

      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      timer = setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => setServerMessage(""));
      }, 4000);
    }
  };
  loadServerMessage();

  return () => {
    if (timer) clearTimeout(timer);
  };
}, []);



  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#FFFFFF",
    },

    /** TOP **/
    topSection: {
      paddingTop: responsiveSizes(height, width, scale, fontScale, 20),
      alignItems: "center",
      marginTop: responsiveSizes(height, width, scale, fontScale, 30),
    },

   welcomeText: {
  fontFamily: FONTS.interBold,           // bold stylish font
  fontSize: resposiveFontSize(height, width, scale, fontScale, 18), // bigger
  color: "#9d9d9dff",                      // stylish red-orange color
  marginBottom: 12,                      // more space from logo
  letterSpacing: 0.5,
  textShadowColor: "#505050ff",            // subtle shadow
  textShadowOffset: { width: 1, height: 1 },
  textShadowRadius: 2,
},

    /** MIDDLE **/
    middleSection: {
      paddingHorizontal: responsiveSizes(height, width, scale, fontScale, 24),
  paddingTop: responsiveSizes(height, width, scale, fontScale, 16),
  minHeight: responsiveSizes(height, width, scale, fontScale, 320),
     
    
      marginTop: responsiveSizes(height, width, scale, fontScale, 10),
  
    },

    label: {
      fontFamily: FONTS.interRegular,
      fontSize: 12,
      color: "#888",
      marginBottom: 4,
    },

    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      borderBottomWidth: 1.2,
      borderBottomColor: "#DADADA",
      height: 46,
      marginBottom: 18,
    },

    input: {
      flex: 1,
      marginLeft: 10,
      fontSize: resposiveFontSize(height, width, scale, fontScale, 15),
      fontFamily: FONTS.interRegular,
      color: "#333",
      paddingVertical: 0,
    },

    rememberRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 6,
    },

    rememberText: {
      fontFamily: FONTS.interRegular,
      fontSize: 12,
      color: "#555",
      marginLeft: 6,
    },

    loginButton: {
      marginTop: 28,
      height: 48,
      borderRadius: 12,
      backgroundColor: "#2d2d2dff",
      justifyContent: "center",
      alignItems: "center",
    },

    loginText: {
      fontFamily: FONTS.interBold,
      fontSize: 15,
      color: "#FFFFFF",
    },

    /** FOOTER **/
    footer: {
      position:'absolute',
      paddingBottom: responsiveSizes(height, width, scale, fontScale, 12),
      alignItems: "center",
      alignSelf:'center',
      bottom:40
    },

    footerText: {
      fontFamily: FONTS.interRegular,
      fontSize: 11,
      color: "#c6c6c6ff",
    },
  });

  // CONTENT of the screen (used in ScrollView)
  const content = (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* ---------- TOP ---------- */}
      <View style={styles.topSection}>
        <Text style={styles.welcomeText}>Welcome to</Text>
        <CompleteLogo />
      </View>



<Animated.View
  style={{
    opacity: fadeAnim,
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    paddingHorizontal: 20,
  }}
>

{serverMessage ? (
  <View
    style={{
      position: "absolute",
      top: 50,
      left: 0,
      right: 0,
      justifyContent: "center",
      alignItems: "center",
      zIndex: 9999,
      paddingHorizontal: 20,
    }}
  >
    <View
      style={{
        backgroundColor: "#ffe5e5",
        paddingHorizontal: 30,
        paddingVertical: 5,
        borderRadius: 8,
     
      }}
    >
      <Text
        style={{
          color: "red",
          fontSize: 14,
          fontFamily: FONTS.interMedium,
          textAlign: "center",
        }}
      >
        {serverMessage}
      </Text>
    </View>
  </View>
) : null}


</Animated.View>

      {/* ---------- MIDDLE ---------- */}
      <View style={[
    styles.middleSection,
    {
      marginTop: isKeyboardVisible
        ? responsiveSizes(height, width, scale, fontScale, 130)
        : responsiveSizes(height, width, scale, fontScale, 130),
    },
  ]}
  >
        <Text style={styles.label}>Username</Text>
        <View style={styles.inputRow}>
          <FastImage
            source={ICON_IMAGES.User}
            style={{ width: 18, height: 18 }}
          />
          <TextInput
            placeholder="Enter your username"
            placeholderTextColor="#AAA"
            style={styles.input}
            value={userName}
            onChangeText={setUserName}
          />
        </View>

        <Text style={styles.label}>Password</Text>
        <View style={styles.inputRow}>
          <FastImage
            source={ICON_IMAGES.Password_key}
            style={{ width: 18, height: 18 }}
          />
          <TextInput
            placeholder="Enter your password"
            placeholderTextColor="#AAA"
            secureTextEntry={!isPasswordVisible}
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            onPress={() => setPasswordVisibility(!isPasswordVisible)}
          >
            <ICONS.Ionicons
              name={isPasswordVisible ? "eye" : "eye-off"}
              size={20}
              color="#888"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.rememberRow}>
          <TouchableOpacity
            style={{ flexDirection: "row", alignItems: "center" }}
            onPress={() => setRememberMe(!rememberMe)}
          >
            <ICONS.MaterialIcons
              name={
                rememberMe ? "check-box" : "check-box-outline-blank"
              }
              size={18}
              color="#27479A"
            />
            <Text style={styles.rememberText}>Remember me</Text>
          </TouchableOpacity>

          <Text style={styles.rememberText}>Forgot Password?</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.loginButton}
          onPress={onSumbit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.loginText}>Login</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* ---------- FOOTER ---------- */}
      <View style={styles.footer}>
        <Text style={{ color: "red", fontSize: 11 }}>v 1.0</Text>
        <Text style={styles.footerText}>
          All Rights Reserved Timeline Telematics 2026-2027
        </Text>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      {Platform.OS === "ios" ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior="padding"
          keyboardVerticalOffset={60}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
};

export default React.memo(Login);
