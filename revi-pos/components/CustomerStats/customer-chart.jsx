import { Colors } from "@/constants/theme";
import {
  ScrollView,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import { BarChart } from "react-native-chart-kit";

/**
 * Componente CustomerChart
 * Muestra un gráfico de barras de clientes por hora del día
 *
 * @param {Object} props
 * @param {number[]} props.data - Array de cantidad de clientes
 * @param {string[]} props.labels - Array de etiquetas de hora
 */
export function CustomerChart({ data, labels }) {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const { width } = useWindowDimensions();

  // Calcular ancho dinámico basado en número de barras
  // Para 18 horas, queremos que cada barra tenga ~40px de ancho
  const barWidth = 40;
  const chartWidth = Math.max(width - 80, labels.length * barWidth + 100);

  const chartData = {
    labels: labels, // Mostrar todas las etiquetas
    datasets: [
      {
        data: data.length > 0 ? data : [0],
      },
    ],
  };

  const chartConfig = {
    backgroundColor: theme.background,
    backgroundGradientFrom: theme.background,
    backgroundGradientTo: theme.background,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(32, 43, 243, ${opacity})`, // Color primary con opacidad ajustable
    labelColor: (opacity = 1) => theme.icon,
    style: {
      borderRadius: 16,
    },
    propsForBackgroundLines: {
      strokeDasharray: "", //líneas de fondo sólidas
      stroke: "#F3F4F6",
      strokeWidth: 1,
    },
    barPercentage: 0.7,
    barRadius: 4,
    fillShadowGradient: Colors.palette.primary,
    fillShadowGradientOpacity: 1,
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={true}
        style={styles.scrollView}
      >
        <BarChart
          data={chartData}
          width={chartWidth}
          height={280}
          chartConfig={chartConfig}
          style={styles.chart}
          withInnerLines={true}
          withVerticalLabels={true}
          withHorizontalLabels={true}
          fromZero={true}
          showBarTops={false}
          showValuesOnTopOfBars={false}
          yAxisSuffix=""
          yAxisInterval={1}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  scrollView: {
    marginHorizontal: -12,
  },
  chart: {
    borderRadius: 16,
    marginLeft: 12,
  },
});
