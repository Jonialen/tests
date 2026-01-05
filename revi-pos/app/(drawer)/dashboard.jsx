import { Feather } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AdditionalMetricsComponent } from "@/components/AdditionalMetrics";
import { CustomerStatsComponent } from "@/components/CustomerStats";
import { MostPopularItemsComponent } from "@/components/MostPopularItems";
import { OverviewComponent } from "@/components/Overview";
import { SalesSummaryComponent } from "@/components/SalesSummary";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/contexts/auth-context";
import { DashboardProvider } from "@/contexts/dashboard-context";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function DashboardScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];
  const { user } = useAuth();

  return (
    <DashboardProvider>
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.background }]}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.welcomeContainer}>
              <Text style={[styles.welcomeTitle, { color: theme.tint }]}>
                ¡Bienvenid@ de Nuevo!{" "}
                <Feather name="send" size={36} color={theme.tint} />
              </Text>
              <Text style={[styles.userName, { color: theme.text }]}>
                {user?.name ?? "Usuario"}
              </Text>
            </View>
          </View>

          <OverviewComponent />

          <AdditionalMetricsComponent />

          <SalesSummaryComponent />

          <CustomerStatsComponent />

          <MostPopularItemsComponent />
        </ScrollView>
      </SafeAreaView>
    </DashboardProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  header: {
    marginBottom: 32,
  },
  welcomeContainer: {
    alignItems: "center",
    gap: 8,
  },
  welcomeTitle: {
    fontSize: 36,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  userName: {
    fontSize: 28,
    fontWeight: "600",
    textAlign: "center",
    textTransform: "capitalize",
    marginTop: 8,
  },
});
