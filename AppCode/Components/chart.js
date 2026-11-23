import React from 'react';
import { StyleSheet, Text, View, ImageBackground, TouchableOpacity, useWindowDimensions } from 'react-native';
import { FONTS, IMAGES, responsiveSizes, resposiveFontSize } from '../utils';

const TestChart = ({
    widthAndHeight = 240,
    green = 0,
    yellow = 0,
    red = 0,
    blue = 0,
    grey = 0,
    total = 0,
    onClickTotal = null
}) => {

    const { fontScale, height, scale, width } = useWindowDimensions();
    const styles = StyleSheet.create({
        container: { alignItems: "center", justifyContent: "center",  borderColor: "#E0E2D0", borderRadius: responsiveSizes(height, width, scale, fontScale, 220) },
       
countBg: {
    width: responsiveSizes(height, width, scale, fontScale, 30),
    height: responsiveSizes(height, width, scale, fontScale, 20),
    borderRadius: responsiveSizes(height, width, scale, fontScale, 50),
    position: "absolute",
    zIndex: 1,
},

chartBoxes: {
    width: responsiveSizes(height, width, scale, fontScale, 30),
    height: responsiveSizes(height, width, scale, fontScale, 20),
    lineHeight: responsiveSizes(height, width, scale, fontScale, 20),
    textAlign: "center",
    textAlignVertical: "center", // Android fix
    color: "#FFFFFF",
    fontSize: resposiveFontSize(height, width, scale, fontScale, 13),
    fontFamily: FONTS.interBold,
    position: "absolute",
    zIndex: 2,
},
        circleChart: { position: "absolute", top: 10, bottom: 0, right: 0, left: 5, justifyContent: "center", alignItems: "center" },
        label: { textAlign: "center", color: "#717171", fontSize: resposiveFontSize(height, width, scale, fontScale, 18), fontFamily: FONTS.interRegular,  },
        value: { marginTop: responsiveSizes(height, width, scale, fontScale, -5), textAlign: "center", fontSize: resposiveFontSize(height, width, scale, fontScale, 30), color: "#424242", fontFamily: FONTS.interBold },
    });

    return (
        <TouchableOpacity activeOpacity={onClickTotal ? 0.7 : 1}
            onPress={() => onClickTotal ? onClickTotal() : null} style={[styles.container, { width: responsiveSizes(height, width, scale, fontScale, widthAndHeight + 1), height: responsiveSizes(height, width, scale, fontScale, widthAndHeight + 1) }]}>
           <ImageBackground source={IMAGES.circleChart} style={[
      styles.circleChart,
      {
        width: responsiveSizes(height, width, scale, fontScale, widthAndHeight * 0.9), // 70% of container
        height: responsiveSizes(height, width, scale, fontScale, widthAndHeight * 0.9),
      },
    ]}
    resizeMode="contain">

    {/* GREEN */}
    <View
        style={[
            styles.countBg,
            {
                backgroundColor: "#14cb00ff",
                top: responsiveSizes(height, width, scale, fontScale, 0),
                left: responsiveSizes(height, width, scale, fontScale, 75),
            },
        ]}
    />
    <Text
        style={[
            styles.chartBoxes,
            {
                top: responsiveSizes(height, width, scale, fontScale, 0),
                left: responsiveSizes(height, width, scale, fontScale, 75),
            },
        ]}
    >
        {green}
    </Text>

    {/* YELLOW */}
    <View
        style={[
            styles.countBg,
            {
                backgroundColor: "#e7aa00ff",
                top: responsiveSizes(height, width, scale, fontScale, 55),
                right: responsiveSizes(height, width, scale, fontScale, 10),
            },
        ]}
    />
    <Text
        style={[
            styles.chartBoxes,
            {
                top: responsiveSizes(height, width, scale, fontScale, 55),
                right: responsiveSizes(height, width, scale, fontScale, 10),
            },
        ]}
    >
        {yellow}
    </Text>

    {/* RED */}
    <View
        style={[
            styles.countBg,
            {
                backgroundColor: "#ff2d1eff",
                bottom: responsiveSizes(height, width, scale, fontScale, 60),
                right: responsiveSizes(height, width, scale, fontScale, 5),
            },
        ]}
    />
    <Text
        style={[
            styles.chartBoxes,
            {
                bottom: responsiveSizes(height, width, scale, fontScale, 60),
                right: responsiveSizes(height, width, scale, fontScale, 5),
            },
        ]}
    >
        {red}
    </Text>

    {/* BLUE */}
    <View
        style={[
            styles.countBg,
            {
                backgroundColor: "#0086f4ff",
                bottom: responsiveSizes(height, width, scale, fontScale, 0),
                left: responsiveSizes(height, width, scale, fontScale, 90),
            },
        ]}
    />
    <Text
        style={[
            styles.chartBoxes,
            {
                bottom: responsiveSizes(height, width, scale, fontScale, 0),
                left: responsiveSizes(height, width, scale, fontScale, 90),
            },
        ]}
    >
        {blue}
    </Text>

    {/* GREY */}
    <View
        style={[
            styles.countBg,
            {
                backgroundColor: "#8b8b8bff",
                bottom: responsiveSizes(height, width, scale, fontScale, 110),
                left: responsiveSizes(height, width, scale, fontScale, 0),
            },
        ]}
    />
    <Text
        style={[
            styles.chartBoxes,
            {
                bottom: responsiveSizes(height, width, scale, fontScale, 110),
                left: responsiveSizes(height, width, scale, fontScale, 0),
            },
        ]}
    >
        {grey}
    </Text>

    {/* TOTAL */}
    <Text style={styles.label}>Total</Text>
    <Text style={styles.value}>{total || 0}</Text>

</ImageBackground>

        </TouchableOpacity>
    );
}
export default React.memo(TestChart);