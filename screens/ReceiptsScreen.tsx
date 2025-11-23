import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ReceiptCard } from "@/components/ReceiptCard";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { ReceiptsStackParamList } from "@/navigation/ReceiptsStackNavigator";

type ReceiptsScreenProps = {
  navigation: NativeStackNavigationProp<ReceiptsStackParamList, "Receipts">;
};

export default function ReceiptsScreen({ navigation }: ReceiptsScreenProps) {
  const { theme } = useTheme();
  const { receipts } = useApp();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredReceipts = receipts.filter((receipt) =>
    receipt.merchantName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <Feather name="search" size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search receipts..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Feather name="x" size={20} color={theme.textSecondary} />
            </Pressable>
          )}
        </View>

        <View style={styles.receiptsContainer}>
          {filteredReceipts.map((receipt) => (
            <ReceiptCard
              key={receipt.id}
              receipt={receipt}
              onPress={() =>
                navigation.navigate("NFTDetail", { 
                  type: 'receipt',
                  data: receipt 
                })
              }
            />
          ))}
          {filteredReceipts.length === 0 && (
            <View style={styles.emptyState}>
              <Feather name="inbox" size={48} color={theme.textSecondary} />
              <ThemedText
                type="bodyLarge"
                style={[styles.emptyText, { color: theme.textSecondary }]}
              >
                No receipts found
              </ThemedText>
            </View>
          )}
        </View>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.bodyLarge.fontSize,
    fontWeight: "400",
  },
  receiptsContainer: {
    gap: Spacing.sm,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["3xl"],
    gap: Spacing.md,
  },
  emptyText: {
    textAlign: "center",
  },
});
