import React from "react";
import { View, StyleSheet, Image, useWindowDimensions } from "react-native";
import { IMAGES, responsiveSizes } from "../utils";

const CompleteLogo = () => {
    const { fontScale, height, scale, width } = useWindowDimensions();
    const styles = StyleSheet.create({
        logo_container: {
            position:'absolute',
            alignItems: "center",
         
            alignSelf:'center',
            marginTop:'5%'
        },
        logo: {
            width: responsiveSizes(height, width, scale, fontScale,70),
            height: responsiveSizes(height, width, scale, fontScale,70),
        },
        logo_name: {
            width: responsiveSizes(height, width, scale, fontScale,250),
            height: responsiveSizes(height, width, scale, fontScale,50),
            marginTop:10,
        }
    });
    return (
        <View style={styles.logo_container}>
            <Image resizeMode="contain" source={IMAGES.logo} style={styles.logo} />
            <Image resizeMode="contain" source={IMAGES.logo_name} style={styles.logo_name} />
        </View>
    );
};
export default React.memo(CompleteLogo);