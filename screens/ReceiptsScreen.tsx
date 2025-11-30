import React, { useState, useMemo } from "react";
import { View, StyleSheet, TextInput, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ReceiptCard } from "@/components/ReceiptCard";
import { ActivityRow } from "@/components/ActivityRow";
import { ThemedText } from "@/components/ThemedText";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useApp, WalletTransaction } from "@/contexts/AppContext";
import { ReceiptsStackParamList } from "@/navigation/ReceiptsStackNavigator";
import { Receipt } from "@/constants/mockData";

type ReceiptsScreenProps = {
  navigation: NativeStackNavigationProp<ReceiptsStackParamList, "Receipts">;
};

type ActivityItem = {
  item: WalletTransaction | Receipt;
  type: 'transaction' | 'receipt';
  date: Date;
};

export default function ReceiptsScreen({ navigation }: ReceiptsScreenProps) {
  const { theme } = useTheme();
  const { receipts, transactions, viewMode } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const isBeginnerMode = viewMode === 'beginner';

  const allActivity = useMemo(() => {
    const activity: ActivityItem[] = [];
    
    transactions.forEach((tx) => {
      activity.push({ item: tx, type: 'transaction', date: tx.date });
    });
    
    receipts.forEach((receipt) => {
      activity.push({ item: receipt, type: 'receipt', date: receipt.date });
    });
    
    activity.sort((a, b) => b.date.getTime() - a.date.getTime());
    
    return activity;
  }, [transactions, receipts]);

  const filteredActivity = useMemo(() => {
    if (!searchQuery) return allActivity;
    
    const query = searchQuery.toLowerCase();
    return allActivity.filter((item) => {
      if (item.type === 'transaction') {
        return (item.item as WalletTransaction).merchant.toLowerCase().includes(query);
      } else {
        return (item.item as Receipt).merchantName.toLowerCase().includes(query);
      }
    });
  }, [allActivity, searchQuery]);

  const handleItemPress = (item: ActivityItem) => {
    if (item.type === 'receipt') {
      navigation.navigate("NFTDetail", { 
        type: 'receipt',
        data: item.item as Receipt
      });
    }
  };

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
            placeholder={isBeginnerMode ? "Search activity..." : "Search receipts..."}
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery("")}>
              <Feather name="x" size={20} color={theme.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.activityContainer}>
          {isBeginnerMode ? (
            filteredActivity.map((activity, index) => {
              if (activity.type === 'receipt') {
                return (
                  <ReceiptCard
                    key={(activity.item as Receipt).id}
                    receipt={activity.item as Receipt}
                    onPress={() => handleItemPress(activity)}
                  />
                );
              } else {
                return (
                  <ActivityRow
                    key={(activity.item as WalletTransaction).id}
                    item={activity.item}
                    onPress={() => handleItemPress(activity)}
                  />
                );
              }
            })
          ) : (
            receipts
              .filter((receipt) =>
                receipt.merchantName.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((receipt) => (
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
              ))
          )}
          
          {filteredActivity.length === 0 && isBeginnerMode ? (
            <View style={styles.emptyState}>
              <Feather name="inbox" size={48} color={theme.textSecondary} />
              <ThemedText
                type="bodyLarge"
                style={[styles.emptyText, { color: theme.textSecondary }]}
              >
                No activity yet
              </ThemedText>
              <ThemedText
                type="body"
                style={[styles.emptySubtext, { color: theme.textSecondary }]}
              >
                Your transactions will appear here
              </ThemedText>
            </View>
          ) : null}
          
          {receipts.filter((receipt) =>
            receipt.merchantName.toLowerCase().includes(searchQuery.toLowerCase())
          ).length === 0 && !isBeginnerMode ? (
            <View style={styles.emptyState}>
              <Feather name="inbox" size={48} color={theme.textSecondary} />
              <ThemedText
                type="bodyLarge"
                style={[styles.emptyText, { color: theme.textSecondary }]}
              >
                No receipts found
              </ThemedText>
            </View>
          ) : null}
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
  activityContainer: {
    gap: Spacing.sm,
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
  emptySubtext: {
    textAlign: "center",
  },
});
