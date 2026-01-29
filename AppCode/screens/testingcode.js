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
  Keyboard 
} from "react-native";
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
        <Text style={{ color: "red", fontSize: 11 }}>v4.0</Text>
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
