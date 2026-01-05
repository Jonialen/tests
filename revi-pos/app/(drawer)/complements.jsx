import { SafeAreaView } from "react-native-safe-area-context";

import { ComplementsList } from "@/components/Complements";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function ComplementsScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const theme = Colors[colorScheme];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ComplementsList theme={theme} />
    </SafeAreaView>
  );
}
