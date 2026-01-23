import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  Platform,
  useWindowDimensions,
  Animated,
  Easing
} from "react-native";
import {
  FONTS,
  SVG_ICONS,
  resposiveFontSize,
  responsiveSizes,
  IMAGES
} from "../../utils";
import MapView, {
  Marker,
  PROVIDER_GOOGLE,
  PROVIDER_DEFAULT,
  AnimatedRegion
} from "react-native-maps";
import { markerIconForMap } from "../../helpers";
import MapViewDirections from "react-native-maps-directions";

const GRACE_MULTIPLIER = 1.3;     // stop only after interval * 1.3
const MIN_ANIM_DURATION = 3000;  // never too fast
const MAX_ANIM_DURATION = 30000; // safety cap

const MainMapViewComp = ({
  deviceOrigin,
  deviceDirAngle,
  deviceType,
  deviceStatus,
  navigation,
  styles,
  mapControllsFlags,
  secondMetter,
  trackScreen,
  setTrackScreen,
  setDistance,
  setTime,
  shareMessage,
  onShare,
  vehicleChangedRef 
}) => {
  const { fontScale, height, scale, width } = useWindowDimensions();
  const currentDeviceRef = useRef(null);
  const rotationIntervalRef = useRef(null);

  let typeOfMap = ["standard", "terrain", "satellite"];
  const [mapTypeNumber, setMapTypeNumber] = useState(0);
  const [showTrafic, setShowTrafic] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
const lastMoveDurationRef = useRef(10000);
  const mapRef = useRef(null);
const moveProgress = useRef(new Animated.Value(0)).current;
const targetRotationRef = useRef(deviceDirAngle || 0);

  /* ---------------------------------- */
  /* ANIMATION STATE                     */
  /* ---------------------------------- */
const getHeadingFromCoords = (from, to) => {
  const dx = to.longitude - from.longitude;
  const dy = to.latitude - from.latitude;
  const angle = (Math.atan2(dx, dy) * 180) / Math.PI;
  return (angle + 360) % 360; // normalize to 0-360
};


  useEffect(() => {
  targetRotationRef.current = deviceDirAngle || 0;
}, [deviceDirAngle]);


const normalizeAngle = (from, to) => {
  let delta = to - from;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return from + delta;
};

  const animatedCoordinate = useRef(
    new AnimatedRegion({
      latitude: deviceOrigin?.latitude || 0,
      longitude: deviceOrigin?.longitude || 0,
      latitudeDelta: 0.009,
      longitudeDelta: 0.009
    })
  ).current;

  const animatedRotation = useRef(
    new Animated.Value(deviceDirAngle || 0)
  ).current;

  const lastCoordinateRef = useRef(null);
  const lastRotationRef = useRef(deviceDirAngle || 0);
  const lastUpdateTimeRef = useRef(null);
  const expectedIntervalRef = useRef(10000); // auto-learned

  /* ---------------------------------- */
  /* RECENTER LOGIC (unchanged)          */
  /* ---------------------------------- */

  const EDGE_PADDING = 80;

  const checkAndRecenter = async (coordinate) => {
    if (!mapRef.current) return;

    try {
      const point = await mapRef.current.pointForCoordinate(coordinate);

      const isNearEdge =
        point.x < EDGE_PADDING ||
        point.y < EDGE_PADDING ||
        point.x > width - EDGE_PADDING ||
        point.y > height - EDGE_PADDING;

      if (isNearEdge) {
        mapRef.current.animateCamera(
          {
            center: coordinate,
            pitch: 0,
            heading: 0,
            zoom: 16
          },
          { duration: 800 }
        );
      }
    } catch (e) {}
  };

  /* ---------------------------------- */
  /* MAIN TRACKING EFFECT                */
  /* ---------------------------------- */


useEffect(() => {
  if (!deviceOrigin) return;

  const { latitude, longitude, deviceId } = deviceOrigin;
  const now = Date.now();

  // ---------- VEHICLE CHANGE DETECTION ----------
  const isVehicleChanged = currentDeviceRef.current !== deviceId || vehicleChangedRef.current;

  if (isVehicleChanged) {
    // Snap marker instantly
    animatedCoordinate.stopAnimation();
    animatedCoordinate.setValue({
      latitude,
      longitude,
      latitudeDelta: 0.009,
      longitudeDelta: 0.009,
    });

    // Snap rotation
    animatedRotation.setValue(deviceDirAngle || 0);

    // Snap map instantly
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        { latitude, longitude, latitudeDelta: 0.009, longitudeDelta: 0.009 },
        0 // instant jump
      );
    }

    // Reset refs
    lastCoordinateRef.current = { latitude, longitude };
    lastRotationRef.current = deviceDirAngle || 0;
    lastUpdateTimeRef.current = now;
    expectedIntervalRef.current = 10000;
    currentDeviceRef.current = deviceId;
    vehicleChangedRef.current = false; // reset vehicle change flag

    return; // skip live animation
  }

  // ----------------------
  // LIVE UPDATE for SAME VEHICLE
  // ----------------------
  const timeSinceLastUpdate = now - (lastUpdateTimeRef.current || now);
  expectedIntervalRef.current = timeSinceLastUpdate;
  lastUpdateTimeRef.current = now;

  const movementHeading = getHeadingFromCoords(lastCoordinateRef.current, { latitude, longitude });
  lastCoordinateRef.current = { latitude, longitude };

  // Animate marker smoothly
  animatedCoordinate.timing({
    latitude,
    longitude,
    duration: Math.min(Math.max(timeSinceLastUpdate, MIN_ANIM_DURATION), MAX_ANIM_DURATION),
    easing: Easing.linear,
    useNativeDriver: false,
  }).start(() => {
    // Recenter map if marker near edges
    checkAndRecenter({ latitude, longitude });
  });

  // Animate rotation smoothly
  const currentRotation = lastRotationRef.current;
  const delta = ((movementHeading - currentRotation + 540) % 360) - 180; // shortest path
  const targetRotation = currentRotation + delta;

  Animated.timing(animatedRotation, {
    toValue: targetRotation,
    duration: Math.min(Math.max(timeSinceLastUpdate, MIN_ANIM_DURATION), MAX_ANIM_DURATION),
    easing: Easing.linear,
    useNativeDriver: false,
  }).start();

  lastRotationRef.current = targetRotation;

}, [deviceOrigin?.latitude, deviceOrigin?.longitude, deviceOrigin?.deviceId]);



  

  /* ---------------------------------- */
  /* STALE DATA STOP (NO FREEZE RULE)    */
  /* ---------------------------------- */

  useEffect(() => {
    const interval = setInterval(() => {
      if (!lastUpdateTimeRef.current) return;

      const now = Date.now();
      const staleTime =
        expectedIntervalRef.current * GRACE_MULTIPLIER;

      if (now - lastUpdateTimeRef.current > staleTime) {
        animatedCoordinate.stopAnimation(); // true offline
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);




  /* ---------------------------------- */
  /* RENDER (UNCHANGED)                  */
  /* ---------------------------------- */

  return (
    <View style={styles}>
      {!trackScreen?.visible && secondMetter?.visible && (
        <View
          style={{
            zIndex: 90,
            position: "absolute",
            top: responsiveSizes(height, width, scale, fontScale, 90),
            left: responsiveSizes(height, width, scale, fontScale, 20),
            width: responsiveSizes(height, width, scale, fontScale, 80),
            height: responsiveSizes(height, width, scale, fontScale, 40),
            borderRadius: responsiveSizes(height, width, scale, fontScale, 20),
            elevation: 5,
            backgroundColor: "white",
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <Text
            style={{
              fontSize: resposiveFontSize(height, width, scale, fontScale, 18),
              fontFamily: FONTS.interBold,
              color: "#5E77F9"
            }}
          >
            {secondMetter?.value || ""}
          </Text>
        </View>
      )}



      {mapControllsFlags && (
  <View style={{ position: "absolute", top: responsiveSizes(height, width, scale, fontScale, trackScreen?.visible ? 120 : 140), left: responsiveSizes(height, width, scale, fontScale, 20), zIndex: 100 }}>
    {mapControllsFlags.traffic && (
      <TouchableOpacity onPress={() => setShowTrafic(!showTrafic)} activeOpacity={0.7} style={{ height: responsiveSizes(height, width, scale, fontScale, 40), marginBottom: responsiveSizes(height, width, scale, fontScale, 5), width: responsiveSizes(height, width, scale, fontScale, 40), padding: responsiveSizes(height, width, scale, fontScale, 5), elevation: 5, backgroundColor: "white", borderColor: "#000000", borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderRadius: responsiveSizes(height, width, scale, fontScale, 5), justifyContent: "center", alignItems: "center" }}>
        <SVG_ICONS.TrafficLight />
      </TouchableOpacity>
    )}
    {mapControllsFlags.modes && (
      <TouchableOpacity onPress={() => setMapTypeNumber((mapTypeNumber > 1) ? 0 : (mapTypeNumber + 1))} activeOpacity={0.7} style={{ height: responsiveSizes(height, width, scale, fontScale, 40), marginBottom: responsiveSizes(height, width, scale, fontScale, 5), width: responsiveSizes(height, width, scale, fontScale, 40), padding: responsiveSizes(height, width, scale, fontScale, 5), elevation: 5, backgroundColor: "white", borderColor: "#000000", borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderRadius: responsiveSizes(height, width, scale, fontScale, 5), justifyContent: "center", alignItems: "center" }}>
        <SVG_ICONS.Layers />
      </TouchableOpacity>
    )}
    {mapControllsFlags.share && !trackScreen?.tracking && (
      <TouchableOpacity activeOpacity={0.7} onPress={() => onShare()} style={{ height: responsiveSizes(height, width, scale, fontScale, 40), marginBottom: responsiveSizes(height, width, scale, fontScale, 5), width: responsiveSizes(height, width, scale, fontScale, 40), padding: responsiveSizes(height, width, scale, fontScale, 5), elevation: 5, backgroundColor: "white", borderColor: "#000000", borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderRadius: responsiveSizes(height, width, scale, fontScale, 5), justifyContent: "center", alignItems: "center" }}>
        <SVG_ICONS.Connect />
      </TouchableOpacity>
    )}
    {mapControllsFlags.tracking && !trackScreen?.tracking && (
      <TouchableOpacity activeOpacity={0.7} onPress={() => setTrackScreen(prev => ({ ...prev, visible: true }))} style={{ height: responsiveSizes(height, width, scale, fontScale, 40), marginBottom: responsiveSizes(height, width, scale, fontScale, 5), width: responsiveSizes(height, width, scale, fontScale, 40), padding: responsiveSizes(height, width, scale, fontScale, 5), elevation: 5, backgroundColor: "white", borderColor: "#000000", borderWidth: responsiveSizes(height, width, scale, fontScale, 0.4), borderRadius: responsiveSizes(height, width, scale, fontScale, 5), justifyContent: "center", alignItems: "center" }}>
        <SVG_ICONS.LocationUpdate />
      </TouchableOpacity>
    )}
  </View>
)}


      <MapView
        ref={mapRef}
        mapType={typeOfMap[mapTypeNumber]}
        provider={Platform.OS === "ios" ? PROVIDER_DEFAULT : PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        showsTraffic={showTrafic}
        rotateEnabled={true}
        pitchEnabled={false}
        onMapReady={() => {
          if (mapRef.current && deviceOrigin) {
            mapRef.current.animateCamera(
              {
                center: deviceOrigin,
                pitch: 0,
                heading: 0,
                zoom: 16
              },
              { duration: 0 }
            );
          }
        }}
      >
        {deviceOrigin && (
          <Marker.Animated
           key={deviceOrigin?.deviceId} 
            coordinate={animatedCoordinate}
            anchor={{ x: 0.5, y: 0.5 }}
            flat
        rotation={animatedRotation}
          >
            <View
              style={{
                height: responsiveSizes(height, width, scale, fontScale, 50),
                width: responsiveSizes(height, width, scale, fontScale, 50)
              }}
            >
              {markerIconForMap(deviceType, deviceStatus)}
            </View>
          </Marker.Animated>
        )}

        {currentLocation && deviceOrigin && trackScreen?.visible && (
          <MapViewDirections
            origin={currentLocation}
            destination={deviceOrigin}
            apikey={"AIzaSyAiRbJHSsHy9Y2tp4-yjOHXouUc98IjkOk"}
            strokeWidth={7}
            strokeColor="#3A66FF"
            mode="DRIVING"
          />
        )}
      </MapView>
    </View>
  );
};

export default React.memo(MainMapViewComp);
