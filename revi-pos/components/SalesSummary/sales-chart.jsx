import { Colors } from "@/constants/theme";
import {
  StyleSheet,
  View,
  useColorScheme,
  useWindowDimensions,
} from "react-native";
import { LineChart } from "react-native-chart-kit";

/**
 * SalesChart Component
 * Muestra un gráfico de línea de ventas diarias
 *
 * @param {Object} props
 * @param {number[]} props.data - Array de ventas por día
 */
export function SalesChart({ data }) {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const { width } = useWindowDimensions();

  // Configurar datos del chart
  // Mostrar solo algunos labels para evitar sobrelapamiento
  const totalDays = data.length;
  const labelInterval = Math.ceil(totalDays / 8); // Mostrar aprox 8 labels

  const chartData = {
    labels: data.map((_, index) => {
      // Mostrar label solo en intervalos específicos
      if (index % labelInterval === 0 || index === totalDays - 1) {
        return `${index + 1}`;
      }
      return "";
    }),
    datasets: [
      {
        data: data.length > 0 ? data : [0],
        color: (opacity = 1) => Colors.palette.primary,
        strokeWidth: 3,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: theme.background,
    backgroundGradientFrom: theme.background,
    backgroundGradientTo: theme.background,
    decimalPlaces: 0,
    color: (opacity = 1) => Colors.palette.primary,
    labelColor: (opacity = 1) => theme.icon,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: "4",
      strokeWidth: "2",
      stroke: Colors.palette.primary,
    },
    propsForBackgroundLines: {
      strokeDasharray: "", // lineas de fondo sólidas
      stroke: "#F3f4F6",
      strokeWidth: 1,
    },
  };

  return (
    <View style={styles.container}>
      <LineChart
        data={chartData}
        width={width - 96} // Ancho menos padding (24*2 del container + 24*2 del scroll)
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
        withInnerLines={true}
        withOuterLines={true}
        withVerticalLines={false}
        withHorizontalLines={true}
        withVerticalLabels={true}
        withHorizontalLabels={true}
        fromZero={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    alignItems: "center",
  },
  chart: {
    borderRadius: 16,
  },
});
