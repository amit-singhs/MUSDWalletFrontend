import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Alert,
  TextInput,
  Dimensions,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { RefundStatus } from "@/constants/mockData";
import QRCode from 'react-native-qrcode-svg';
// Slider removed - using buttons for refund amount selection

const { width } = Dimensions.get('window');

type MerchantRefundScreenProps = {
  navigation: NativeStackNavigationProp<any>;
};

export default function MerchantRefundScreen({
  navigation,
}: MerchantRefundScreenProps) {
  const { theme } = useTheme();
  const { 
    viewMode, 
    receipts, 
    approveRefund, 
    rejectRefund,
    refundSession,
    beginCustomerRefund,
    setMerchantScanned,
    merchantConfigureRefund,
    resetRefundSession 
  } = useApp();
  
  // Filter receipts with refund requests
  const refundRequests = receipts.filter(
    (receipt) => receipt.refundRequest && receipt.refundStatus !== "none"
  );

  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [merchantNote, setMerchantNote] = useState("");
  
  // Customer-initiated refund states
  const [customerQRScanned, setCustomerQRScanned] = useState(false);
  const [refundAmount, setRefundAmount] = useState(0);
  const [showMerchantQR, setShowMerchantQR] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  
  // If there's an active refund session from CustomerRefundQRScreen
  useEffect(() => {
    if (refundSession.status === 'merchant_scanned' && refundSession.originalAmount) {
      setCustomerQRScanned(true);
      // Set default refund amount to 50% of original amount
      setRefundAmount(refundSession.originalAmount * 0.5);
    }
  }, [refundSession]);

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

  // Simulate scanning customer QR code
  const handleScanCustomerQR = () => {
    setIsScanning(true);
    
    setTimeout(() => {
      // Mock customer QR data - in production this would come from actual scanning
      const mockCustomerData = {
        type: 'CUSTOMER_REFUND_REQUEST',
        customerToken: refundSession.customerToken || `CUST_${Date.now()}`,
        receiptId: receipts[0]?.id || 'receipt_001',
        merchantName: receipts[0]?.merchantName || 'Coffee House',
        originalAmount: receipts[0]?.amount || 12.50,
        timestamp: Date.now(),
      };
      
      setCustomerQRScanned(true);
      // Set default refund amount to 50% of original amount
      setRefundAmount(mockCustomerData.originalAmount * 0.5);
      setIsScanning(false);
      
      // Update refund session status
      if (refundSession.refundAmount === null) {
        // Simulate merchant_scanned state
        Alert.alert(
          'Customer QR Scanned',
          `Customer is requesting a refund for their purchase of $${mockCustomerData.originalAmount.toFixed(2)}. You can now configure the refund amount.`,
          [{ text: 'OK' }]
        );
      }
    }, 2000);
  };

  // Generate merchant confirmation QR
  const handleGenerateMerchantQR = () => {
    if (refundAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid refund amount.');
      return;
    }
    
    // Update refund session with configured amount
    merchantConfigureRefund(refundAmount);
    setShowMerchantQR(true);
    
    Alert.alert(
      'QR Code Generated',
      `Show this QR code to the customer. They need to scan it to confirm the refund of $${refundAmount.toFixed(2)}.`,
      [{ text: 'OK' }]
    );
  };

  // Reset customer-initiated refund flow
  const handleResetCustomerFlow = () => {
    setCustomerQRScanned(false);
    setRefundAmount(0);
    setShowMerchantQR(false);
    resetRefundSession();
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

        {/* Customer-Initiated Refund Section */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Customer-Initiated Refunds</ThemedText>
          
          {!customerQRScanned ? (
            <Card elevation="small" style={styles.scanCard}>
              <Feather name="camera" size={48} color={theme.primary} />
              <ThemedText style={styles.scanTitle}>Scan Customer's Refund QR</ThemedText>
              <ThemedText style={[styles.scanDescription, { color: theme.textSecondary }]}>
                Customer will show you a QR code from their NFT receipt to initiate a refund
              </ThemedText>
              <Button
                onPress={handleScanCustomerQR}
                disabled={isScanning}
                style={[styles.scanButton, { backgroundColor: theme.primary }]}
              >
                {isScanning ? (
                  <>
                    <Feather name="loader" size={20} color="white" />
                    <ThemedText style={styles.scanButtonText}>Scanning...</ThemedText>
                  </>
                ) : (
                  <>
                    <Feather name="camera" size={20} color="white" />
                    <ThemedText style={styles.scanButtonText}>Scan Customer QR</ThemedText>
                  </>
                )}
              </Button>
            </Card>
          ) : !showMerchantQR ? (
            <Card elevation="small" style={styles.configureCard}>
              <ThemedText style={styles.configureTitle}>Configure Refund Amount</ThemedText>
              <View style={styles.amountInfo}>
                <ThemedText style={[styles.amountLabel, { color: theme.textSecondary }]}>
                  Original Purchase Amount
                </ThemedText>
                <ThemedText style={styles.originalAmount}>
                  ${refundSession.originalAmount?.toFixed(2) || refundAmount.toFixed(2)}
                </ThemedText>
              </View>
              
              <View style={styles.refundAmountContainer}>
                <ThemedText style={[styles.refundLabel, { color: theme.textSecondary }]}>
                  Select Refund Amount
                </ThemedText>
                
                {/* Preset percentage buttons */}
                <View style={styles.percentageButtonsContainer}>
                  {[40, 50, 75, 100].map((percentage) => {
                    const amount = ((refundSession.originalAmount || refundAmount) * percentage) / 100;
                    const isSelected = Math.abs(refundAmount - amount) < 0.01;
                    return (
                      <Pressable
                        key={percentage}
                        onPress={() => setRefundAmount(amount)}
                        style={[
                          styles.percentageButton,
                          {
                            backgroundColor: isSelected ? theme.primary : theme.surface,
                            borderColor: isSelected ? theme.primary : theme.border,
                          }
                        ]}
                      >
                        <ThemedText
                          style={[
                            styles.percentageButtonText,
                            { color: isSelected ? 'white' : theme.text }
                          ]}
                        >
                          {percentage}%
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.percentageButtonAmount,
                            { color: isSelected ? 'white' : theme.textSecondary }
                          ]}
                        >
                          ${amount.toFixed(2)}
                        </ThemedText>
                      </Pressable>
                    );
                  })}
                </View>
                
                {/* Custom amount input */}
                <View style={styles.customAmountSection}>
                  <ThemedText style={[styles.customAmountLabel, { color: theme.textSecondary }]}>
                    Or enter custom amount
                  </ThemedText>
                  <View style={styles.amountInputRow}>
                    <ThemedText style={styles.currencySymbol}>$</ThemedText>
                    <TextInput
                      style={[styles.amountInput, { 
                        backgroundColor: theme.surface,
                        color: theme.text,
                        borderColor: theme.border
                      }]}
                      value={refundAmount.toFixed(2)}
                      onChangeText={(text) => {
                        const value = parseFloat(text) || 0;
                        const maxAmount = refundSession.originalAmount || refundAmount;
                        const minAmount = maxAmount * 0.4; // 40% minimum
                        if (value < minAmount) {
                          setRefundAmount(minAmount);
                        } else if (value > maxAmount) {
                          setRefundAmount(maxAmount);
                        } else {
                          setRefundAmount(value);
                        }
                      }}
                      keyboardType="decimal-pad"
                      placeholder="0.00"
                      placeholderTextColor={theme.textSecondary}
                    />
                  </View>
                  <ThemedText style={[styles.amountHint, { color: theme.textSecondary }]} type="caption">
                    Amount must be between 40% and 100% of original purchase
                  </ThemedText>
                </View>
                
                {/* Selected amount display */}
                <View style={[styles.selectedAmountCard, { backgroundColor: theme.surface }]}>
                  <ThemedText style={[styles.selectedAmountLabel, { color: theme.textSecondary }]}>
                    Refund Amount
                  </ThemedText>
                  <ThemedText style={[styles.selectedAmountValue, { color: theme.primary }]}>
                    ${refundAmount.toFixed(2)}
                  </ThemedText>
                  <ThemedText style={[styles.selectedAmountPercentage, { color: theme.textSecondary }]} type="caption">
                    {((refundAmount / (refundSession.originalAmount || refundAmount)) * 100).toFixed(0)}% of original
                  </ThemedText>
                </View>
              </View>

              <View style={styles.configureButtons}>
                <Button
                  onPress={handleGenerateMerchantQR}
                  style={[styles.generateButton, { backgroundColor: theme.primary }]}
                >
                  <Feather name="check" size={20} color="white" />
                  <ThemedText style={styles.generateButtonText}>
                    Generate Merchant QR
                  </ThemedText>
                </Button>
                <Button
                  onPress={handleResetCustomerFlow}
                  style={[styles.cancelFlowButton, { borderColor: theme.error }]}
                >
                  <ThemedText style={[styles.cancelFlowButtonText, { color: theme.error }]}>
                    Cancel
                  </ThemedText>
                </Button>
              </View>
            </Card>
          ) : (
            <Card elevation="medium" style={styles.merchantQRCard}>
              <ThemedText style={styles.merchantQRTitle}>Show QR to Customer</ThemedText>
              <ThemedText style={[styles.merchantQRDescription, { color: theme.textSecondary }]}>
                Customer needs to scan this code to confirm refund
              </ThemedText>
              
              <View style={styles.qrContainer}>
                <QRCode
                  value={JSON.stringify({
                    type: 'MERCHANT_REFUND_CONFIRMATION',
                    merchantToken: refundSession.merchantToken || `MERCH_${Date.now()}`,
                    receiptId: refundSession.receiptId,
                    refundAmount: refundAmount,
                    timestamp: Date.now(),
                  })}
                  size={width * 0.5}
                  color={theme.text}
                  backgroundColor="white"
                />
              </View>

              <View style={[styles.refundSummary, { backgroundColor: theme.surface }]}>
                <ThemedText style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                  Refund Amount
                </ThemedText>
                <ThemedText style={styles.summaryAmount}>
                  ${refundAmount.toFixed(2)}
                </ThemedText>
              </View>

              <Button
                onPress={handleResetCustomerFlow}
                style={[styles.newScanButton, { borderColor: theme.primary }]}
              >
                <Feather name="refresh-cw" size={20} color={theme.primary} />
                <ThemedText style={[styles.newScanButtonText, { color: theme.primary }]}>
                  Start New Refund
                </ThemedText>
              </Button>
            </Card>
          )}
        </View>

        <View style={styles.divider} />

        <ThemedText style={styles.sectionTitle}>Online Refund Requests</ThemedText>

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
  section: {
    marginBottom: Spacing.xl,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: Spacing.xl,
  },
  scanCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  scanTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  scanDescription: {
    fontSize: Typography.body.fontSize,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.medium,
    marginTop: Spacing.md,
  },
  scanButtonText: {
    color: 'white',
    fontSize: Typography.body.fontSize,
    fontWeight: '600',
  },
  configureCard: {
    padding: Spacing.xl,
  },
  configureTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
    marginBottom: Spacing.lg,
  },
  amountInfo: {
    marginBottom: Spacing.lg,
  },
  amountLabel: {
    fontSize: Typography.caption.fontSize,
    marginBottom: Spacing.xs,
  },
  originalAmount: {
    fontSize: Typography.displayMedium.fontSize,
    fontWeight: '700',
  },
  refundAmountContainer: {
    marginBottom: Spacing.xl,
  },
  refundLabel: {
    fontSize: Typography.body.fontSize,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  percentageButtonsContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  percentageButton: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.small,
    borderWidth: 2,
    alignItems: 'center',
  },
  percentageButtonText: {
    fontSize: Typography.body.fontSize,
    fontWeight: '600',
  },
  percentageButtonAmount: {
    fontSize: Typography.caption.fontSize,
    marginTop: Spacing.xs,
  },
  customAmountSection: {
    marginBottom: Spacing.lg,
  },
  customAmountLabel: {
    fontSize: Typography.caption.fontSize,
    marginBottom: Spacing.sm,
  },
  amountHint: {
    marginTop: Spacing.sm,
  },
  selectedAmountCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.small,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  selectedAmountLabel: {
    fontSize: Typography.caption.fontSize,
    marginBottom: Spacing.xs,
  },
  selectedAmountValue: {
    fontSize: Typography.displayMedium.fontSize,
    fontWeight: '700',
  },
  selectedAmountPercentage: {
    marginTop: Spacing.xs,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  currencySymbol: {
    fontSize: Typography.h1.fontSize,
    fontWeight: '600',
    marginRight: Spacing.sm,
  },
  amountInput: {
    flex: 1,
    fontSize: Typography.h1.fontSize,
    fontWeight: '600',
    padding: Spacing.md,
    borderRadius: BorderRadius.small,
    borderWidth: 1,
  },
  configureButtons: {
    gap: Spacing.md,
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.medium,
  },
  generateButtonText: {
    color: 'white',
    fontSize: Typography.body.fontSize,
    fontWeight: '600',
  },
  cancelFlowButton: {
    padding: Spacing.md,
    borderRadius: BorderRadius.medium,
    borderWidth: 2,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  cancelFlowButtonText: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
  },
  merchantQRCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  merchantQRTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  merchantQRDescription: {
    fontSize: Typography.body.fontSize,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  qrContainer: {
    padding: Spacing.lg,
    backgroundColor: 'white',
    borderRadius: BorderRadius.medium,
    marginBottom: Spacing.lg,
  },
  refundSummary: {
    padding: Spacing.md,
    borderRadius: BorderRadius.small,
    width: '100%',
    marginBottom: Spacing.lg,
  },
  summaryLabel: {
    fontSize: Typography.caption.fontSize,
    marginBottom: Spacing.xs,
  },
  summaryAmount: {
    fontSize: Typography.displayMedium.fontSize,
    fontWeight: '700',
  },
  newScanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.medium,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  newScanButtonText: {
    fontSize: Typography.body.fontSize,
    fontWeight: '500',
  },
});