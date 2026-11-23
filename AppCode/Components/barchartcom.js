// DashboardChartCard.js
import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { BarChart } from "react-native-chart-kit";
import { FONTS } from "../../utils";

const DashboardChartCard = ({ title, data, labels }) => {
  const { width } = useWindowDimensions();

  return (
    <View style={{
      backgroundColor: "#fff",
      borderRadius: 12,
      padding: 15,
      marginVertical: 10,
      marginHorizontal: 15,
      shadowColor: "#000",
      shadowOpacity: 0.05,
      shadowRadius: 10,
      elevation: 2
    }}>
      <Text style={{ fontFamily: FONTS.interBold, fontSize: 16, marginBottom: 10 }}>
        {title}
      </Text>

      <BarChart
        data={{
          labels: labels,
          datasets: [
            {
              data: data,
              colors: [
                (opacity = 1) => `rgba(255, 107, 107, ${opacity})`,
                (opacity = 1) => `rgba(255, 217, 61, ${opacity})`,
                (opacity = 1) => `rgba(78, 205, 196, ${opacity})`,
                (opacity = 1) => `rgba(26, 83, 92, ${opacity})`,
              ]
            }
          ]
        }}
        width={width - 40} // Adjust to screen width
        height={220}
        fromZero={true}
        showValuesOnTopOfBars={true}
        withInnerLines={true}
        withHorizontalLabels={true}
        chartConfig={{
          backgroundColor: "#fff",
          backgroundGradientFrom: "#f0f4f8",
          backgroundGradientTo: "#d9e2ec",
          decimalPlaces: 0,
          labelColor: (opacity = 1) => `rgba(0,0,0, ${opacity})`,
          propsForLabels: { fontFamily: FONTS.interMedium },
          propsForBackgroundLines: { stroke: "#e0e0e0" },
        }}
        style={{ borderRadius: 12 }}
        animate={true}
        animationDuration={1000}
      />
    </View>
  );
};

export default DashboardChartCard;
