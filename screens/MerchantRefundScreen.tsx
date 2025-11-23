import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Alert,
  TextInput,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { RefundStatus } from "@/constants/mockData";

type MerchantRefundScreenProps = {
  navigation: NativeStackNavigationProp<any>;
};

export default function MerchantRefundScreen({
  navigation,
}: MerchantRefundScreenProps) {
  const { theme } = useTheme();
  const { viewMode, receipts, approveRefund, rejectRefund } = useApp();
  
  // Filter receipts with refund requests
  const refundRequests = receipts.filter(
    (receipt) => receipt.refundRequest && receipt.refundStatus !== "none"
  );

  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [merchantNote, setMerchantNote] = useState("");

  const handleProcessRefund = (
    receiptId: string,
    action: "approve" | "reject",
    note?: string
  ) => {
    const receipt = refundRequests.find((r) => r.id === receiptId);
    if (!receipt) return;

    const actionText = action === "approve" ? "Approve" : "Reject";
    const message =
      action === "approve"
        ? viewMode === "beginner"
          ? `Approve refund of $${receipt.refundRequest?.amount.toFixed(2)} to the customer?`
          : `This will stamp the NFT receipt as "Refunded" and initiate a $${receipt.refundRequest?.amount.toFixed(2)} MUSD transfer to the customer.`
        : `Reject the refund request with the following reason?\n\n${note || "No specific reason provided"}`;

    Alert.alert(`${actionText} Refund`, message, [
      { text: "Cancel", style: "cancel" },
      {
        text: actionText,
        style: action === "approve" ? "default" : "destructive",
        onPress: () => {
          // Update the shared state
          if (action === "approve") {
            approveRefund(receiptId, note);
          } else {
            rejectRefund(receiptId, note);
          }
          
          Alert.alert(
            "Success",
            action === "approve"
              ? `Refund of $${receipt.refundRequest?.amount.toFixed(2)} has been approved and will be processed.`
              : "Refund request has been rejected.",
            [{ text: "OK" }]
          );
          setSelectedRequest(null);
          setMerchantNote("");
        },
      },
    ]);
  };

  const getStatusColor = (status: RefundStatus) => {
    switch (status) {
      case "requested":
        return theme.warning;
      case "approved":
      case "refunded":
        return theme.success;
      case "rejected":
      case "expired":
        return theme.error;
      case "processing":
        return theme.primary;
      default:
        return theme.textSecondary;
    }
  };

  const getStatusIcon = (status: RefundStatus) => {
    switch (status) {
      case "requested":
        return "clock";
      case "approved":
        return "check-circle";
      case "refunded":
        return "check-square";
      case "rejected":
        return "x-circle";
      case "processing":
        return "loader";
      case "expired":
        return "alert-circle";
      default:
        return "help-circle";
    }
  };

  return (
    <ScreenScrollView>
      <View style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>Merchant Refund Portal</ThemedText>
          <ThemedText
            style={[styles.subtitle, { color: theme.textSecondary }]}
          >
            Process customer refund requests
          </ThemedText>
        </View>

        {viewMode === "advanced" && (
          <View
            style={[
              styles.infoCard,
              { backgroundColor: theme.primary + "10", borderColor: theme.primary },
            ]}
          >
            <Feather name="info" size={16} color={theme.primary} />
            <ThemedText
              style={[styles.infoText, { color: theme.primary }]}
              type="caption"
            >
              NFT receipts serve as proof of purchase. Approving a refund will
              stamp the NFT as "Refunded" on the blockchain.
            </ThemedText>
          </View>
        )}

        <View style={styles.statsContainer}>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ThemedText
              style={[styles.statValue, { color: theme.warning }]}
            >
              {refundRequests.filter((r) => r.refundStatus === "requested").length}
            </ThemedText>
            <ThemedText
              style={[styles.statLabel, { color: theme.textSecondary }]}
            >
              Pending
            </ThemedText>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ThemedText
              style={[styles.statValue, { color: theme.success }]}
            >
              {refundRequests.filter((r) => r.refundStatus === "approved" || r.refundStatus === "refunded").length}
            </ThemedText>
            <ThemedText
              style={[styles.statLabel, { color: theme.textSecondary }]}
            >
              Approved
            </ThemedText>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ThemedText
              style={[styles.statValue, { color: theme.error }]}
            >
              {refundRequests.filter((r) => r.refundStatus === "rejected").length}
            </ThemedText>
            <ThemedText
              style={[styles.statLabel, { color: theme.textSecondary }]}
            >
              Rejected
            </ThemedText>
          </View>
        </View>

        <ThemedText style={styles.sectionTitle}>Refund Requests</ThemedText>

        {refundRequests.length === 0 ? (
          <View
            style={[
              styles.emptyState,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Feather name="inbox" size={48} color={theme.textSecondary} />
            <ThemedText
              style={[styles.emptyText, { color: theme.textSecondary }]}
            >
              No refund requests at this time
            </ThemedText>
          </View>
        ) : (
          <View style={styles.requestsList}>
            {refundRequests.map((receipt) => (
              <View
                key={receipt.id}
                style={[
                  styles.requestCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                  selectedRequest === receipt.id && {
                    borderColor: theme.primary,
                    borderWidth: 2,
                  },
                ]}
              >
                <Pressable
                  onPress={() =>
                    setSelectedRequest(
                      selectedRequest === receipt.id ? null : receipt.id
                    )
                  }
                >
                  <View style={styles.requestHeader}>
                    <View style={styles.requestInfo}>
                      <View style={styles.merchantRow}>
                        <View
                          style={[
                            styles.merchantIcon,
                            { backgroundColor: receipt.merchantColor },
                          ]}
                        >
                          <ThemedText style={styles.merchantInitial}>
                            {receipt.merchantName.charAt(0)}
                          </ThemedText>
                        </View>
                        <View style={styles.merchantDetails}>
                          <ThemedText style={styles.merchantName}>
                            {receipt.merchantName}
                          </ThemedText>
                          <ThemedText
                            style={[
                              styles.requestDate,
                              { color: theme.textSecondary },
                            ]}
                          >
                            {receipt.date.toLocaleDateString()}
                          </ThemedText>
                        </View>
                      </View>
                      <View style={styles.statusBadge}>
                        <Feather
                          name={getStatusIcon(receipt.refundStatus || "none")}
                          size={14}
                          color={getStatusColor(receipt.refundStatus || "none")}
                        />
                        <ThemedText
                          style={[
                            styles.statusText,
                            { color: getStatusColor(receipt.refundStatus || "none") },
                          ]}
                        >
                          {(receipt.refundStatus || "none").toUpperCase()}
                        </ThemedText>
                      </View>
                    </View>
                    <View style={styles.amountInfo}>
                      <ThemedText
                        style={[styles.amountLabel, { color: theme.textSecondary }]}
                      >
                        Refund Amount
                      </ThemedText>
                      <ThemedText style={styles.amountValue}>
                        ${receipt.refundRequest?.amount.toFixed(2) || "0.00"}
                      </ThemedText>
                    </View>
                  </View>

                  {receipt.refundRequest && (
                    <View style={styles.reasonContainer}>
                      <ThemedText
                        style={[styles.reasonLabel, { color: theme.textSecondary }]}
                      >
                        Reason:
                      </ThemedText>
                      <ThemedText style={styles.reasonText}>
                        {receipt.refundRequest.reason}
                      </ThemedText>
                    </View>
                  )}

                  {selectedRequest === receipt.id &&
                    receipt.refundStatus === "requested" && (
                      <View style={styles.actionSection}>
                        <TextInput
                          style={[
                            styles.noteInput,
                            {
                              backgroundColor: theme.background,
                              borderColor: theme.border,
                              color: theme.text,
                            },
                          ]}
                          placeholder="Add a note (optional)..."
                          placeholderTextColor={theme.textSecondary}
                          value={merchantNote}
                          onChangeText={setMerchantNote}
                          multiline
                          numberOfLines={3}
                        />
                        <View style={styles.actionButtons}>
                          <Pressable
                            onPress={() =>
                              handleProcessRefund(
                                receipt.id,
                                "reject",
                                merchantNote
                              )
                            }
                            style={[
                              styles.actionButton,
                              styles.rejectButton,
                              { backgroundColor: theme.error }
                            ]}
                          >
                            <ThemedText style={styles.buttonText}>
                              Reject
                            </ThemedText>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              handleProcessRefund(
                                receipt.id,
                                "approve",
                                merchantNote
                              )
                            }
                            style={[
                              styles.actionButton,
                              styles.approveButton,
                              { backgroundColor: theme.success }
                            ]}
                          >
                            <ThemedText style={styles.buttonText}>
                              Approve
                            </ThemedText>
                          </Pressable>
                        </View>
                      </View>
                    )}

                  {receipt.refundRequest?.merchantNote && (
                    <View
                      style={[
                        styles.merchantNoteContainer,
                        { backgroundColor: theme.background },
                      ]}
                    >
                      <ThemedText
                        style={[styles.noteLabel, { color: theme.textSecondary }]}
                        type="caption"
                      >
                        Merchant Note:
                      </ThemedText>
                      <ThemedText style={styles.noteText} type="caption">
                        {receipt.refundRequest.merchantNote}
                      </ThemedText>
                    </View>
                  )}
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.displayMedium.fontSize,
    fontWeight: Typography.displayMedium.fontWeight,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.body.fontSize,
  },
  infoCard: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  infoText: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
  },
  statValue: {
    fontSize: Typography.displayMedium.fontSize,
    fontWeight: "700",
  },
  statLabel: {
    fontSize: Typography.caption.fontSize,
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: Typography.h2.fontWeight,
    marginBottom: Spacing.md,
  },
  emptyState: {
    padding: Spacing["3xl"],
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: Typography.body.fontSize,
  },
  requestsList: {
    gap: Spacing.md,
  },
  requestCard: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.md,
  },
  requestInfo: {
    flex: 1,
  },
  merchantRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  merchantIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  merchantInitial: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  merchantDetails: {
    marginLeft: Spacing.md,
  },
  merchantName: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
  },
  requestDate: {
    fontSize: Typography.caption.fontSize,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  statusText: {
    fontSize: Typography.caption.fontSize,
    fontWeight: "600",
  },
  amountInfo: {
    alignItems: "flex-end",
  },
  amountLabel: {
    fontSize: Typography.caption.fontSize,
  },
  amountValue: {
    fontSize: Typography.h2.fontSize,
    fontWeight: "700",
  },
  reasonContainer: {
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  reasonLabel: {
    fontSize: Typography.caption.fontSize,
    marginBottom: Spacing.xs,
  },
  reasonText: {
    fontSize: Typography.body.fontSize,
  },
  actionSection: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    fontSize: Typography.body.fontSize,
    minHeight: 80,
    textAlignVertical: "top",
    marginBottom: Spacing.md,
  },
  actionButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  rejectButton: {
    opacity: 0.9,
  },
  approveButton: {
    opacity: 1,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  merchantNoteContainer: {
    marginTop: Spacing.md,
    padding: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  noteLabel: {
    marginBottom: Spacing.xs,
  },
  noteText: {
    fontSize: Typography.caption.fontSize,
  },
});