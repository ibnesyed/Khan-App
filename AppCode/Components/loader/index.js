import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet, useWindowDimensions, Animated, Easing } from 'react-native';
import { COLORS, responsiveSizes } from '../../utils';

const Loader = () => {
   

    const rotateAnim = useRef(new Animated.Value(0)).current;
  const { fontScale, height, scale, width } = useWindowDimensions();


  useEffect(() => {
    const startRotation = () => {
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 500, // Speed of the spinner (lower is faster)
          useNativeDriver: true,
          easing: Easing.linear,
        })
      ).start();
    };

    startRotation();
  }, [rotateAnim]);

  const rotateInterpolation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const circleSize = responsiveSizes(height, width, scale, fontScale, 50);









    return (
        // <View style={styles.container}>
        //     <ActivityIndicator size={responsiveSizes(height, width, scale, fontScale,100)} color={COLORS.Pacific_Blue} />
        // </View>

        <View style={styles.container}>
      <Animated.View
        style={[
          styles.circle,
          {
            width: circleSize,
            height: circleSize,
            borderRadius: circleSize / 2,
            transform: [{ rotate: rotateInterpolation }],
          },
        ]}
      >
        <View style={styles.halfCircle} />
      </Animated.View>
    </View>
    );
};
export default React.memo(Loader);


const styles = StyleSheet.create({
  container: {
  justifyContent: 'center',
  alignItems: 'center',
  position: 'absolute',
  top: 0,
  bottom: 0,
  right: 0,
  left: 0,
  zIndex: 5000,
  backgroundColor: 'rgba(167, 167, 167, 0.5)',
},
      circle: {
        borderWidth: 5,
        // borderColor: COLORS.Pacific_Blue,
        borderColor:'#EEEEEE',
        borderTopColor: 'transparent', // Spinner effect
      },
      halfCircle: {
        width: 5,
        height: 5,
        // backgroundColor: '#00637C', 
        backgroundColor: '#B5B5B5',
        borderTopRightRadius: 50,
        borderBottomRightRadius: 50,
        borderTopLeftRadius: 50,
        borderBottomLeftRadius: 50,


        position: 'absolute',
        top:3,
        right: 0,
      },
});
