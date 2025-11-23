import React from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Receipt, RefundStatus } from "@/constants/mockData";

interface ReceiptCardProps {
  receipt: Receipt;
  onPress?: () => void;
}

export function ReceiptCard({ receipt, onPress }: ReceiptCardProps) {
  const { theme } = useTheme();

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(receipt.date);

  const formattedTime = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(receipt.date);

  // Create a simple transaction ID based on the date
  const txId = `#${Math.floor(Date.now() / 1000).toString().slice(-6)}`;
  
  const getRefundStatusColor = (status: RefundStatus) => {
    switch (status) {
      case 'requested':
        return '#F59E0B'; // Warning
      case 'approved':
      case 'refunded':
        return '#10B981'; // Success
      case 'rejected':
      case 'expired':
        return '#EF4444'; // Error
      case 'processing':
        return '#049FCE'; // Primary
      default:
        return '#6B7280'; // Text secondary
    }
  };

  const getRefundStatusIcon = (status: RefundStatus) => {
    switch (status) {
      case 'requested':
        return 'clock';
      case 'approved':
        return 'check-circle';
      case 'refunded':
        return 'check-square';
      case 'rejected':
        return 'x-circle';
      case 'processing':
        return 'loader';
      case 'expired':
        return 'alert-circle';
      default:
        return null;
    }
  };

  const hasRefundStatus = receipt.refundStatus && receipt.refundStatus !== 'none';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      {/* Receipt Paper Background */}
      <View style={styles.receiptPaper}>
        {/* Refund Status Badge */}
        {hasRefundStatus && (
          <View 
            style={[
              styles.refundStatusBadge, 
              { backgroundColor: getRefundStatusColor(receipt.refundStatus!) }
            ]}
          >
            {getRefundStatusIcon(receipt.refundStatus!) && (
              <Feather 
                name={getRefundStatusIcon(receipt.refundStatus!) as any} 
                size={12} 
                color="#FFFFFF" 
              />
            )}
            <Text style={styles.refundStatusText}>
              {receipt.refundStatus!.toUpperCase()}
            </Text>
          </View>
        )}
        
        {/* Top edge (perforated look) */}
        <View style={styles.perforatedEdge} />
        
        {/* Receipt Content */}
        <View style={styles.receiptContent}>
          {/* Merchant Header */}
          <Text style={[styles.merchantHeader, { color: receipt.merchantColor }]}>
            {receipt.merchantName.toUpperCase()}
          </Text>
          <Text style={styles.receiptText}>{"━".repeat(22)}</Text>
          
          {/* Date and Time */}
          <Text style={styles.receiptText}>{formattedDate}</Text>
          <Text style={styles.receiptText}>TIME: {formattedTime}</Text>
          <Text style={styles.receiptText}>{"- ".repeat(11)}</Text>
          
          {/* Items */}
          <Text style={styles.receiptText}>PURCHASE</Text>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptText}>SUBTOTAL</Text>
            <Text style={styles.receiptText}>${receipt.amount.toFixed(2)}</Text>
          </View>
          
          {/* Total */}
          <Text style={styles.receiptText}>{"- ".repeat(11)}</Text>
          <View style={styles.receiptRow}>
            <Text style={styles.receiptBold}>TOTAL</Text>
            <Text style={styles.receiptBold}>${receipt.amount.toFixed(2)}</Text>
          </View>
          <Text style={styles.receiptText}>{"━".repeat(22)}</Text>
          
          {/* Footer */}
          <Text style={styles.receiptSmall}>NFT RECEIPT {txId}</Text>
          <Text style={styles.receiptSmall}>BLOCKCHAIN VERIFIED</Text>
        </View>
        
        {/* Bottom edge (perforated look) */}
        <View style={styles.perforatedEdge} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  pressed: {
    opacity: 0.95,
    transform: [{ scale: 0.98 }],
  },
  receiptPaper: {
    backgroundColor: "#FAFAF8", // Off-white paper color
    borderRadius: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  perforatedEdge: {
    height: 8,
    backgroundColor: "#FAFAF8",
    borderStyle: "dashed",
    borderTopWidth: 1,
    borderColor: "#DDD",
  },
  receiptContent: {
    padding: Spacing.lg,
    backgroundColor: "#FAFAF8",
  },
  merchantHeader: {
    fontFamily: "Courier",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 4,
  },
  receiptText: {
    fontFamily: "Courier",
    fontSize: 11,
    color: "#333",
    lineHeight: 16,
  },
  receiptBold: {
    fontFamily: "Courier",
    fontSize: 12,
    color: "#000",
    fontWeight: "700",
  },
  receiptSmall: {
    fontFamily: "Courier",
    fontSize: 9,
    color: "#666",
    textAlign: "center",
    marginTop: 4,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 2,
  },
  refundStatusBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 1,
    gap: 4,
  },
  refundStatusText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Courier',
  },
});
