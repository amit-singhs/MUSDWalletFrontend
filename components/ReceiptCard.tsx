import React from "react";
import { View, StyleSheet, Pressable, Text, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Spacing } from "@/constants/theme";
import { Receipt, RefundStatus } from "@/constants/mockData";

interface ReceiptCardProps {
  receipt: Receipt;
  onPress?: () => void;
  compact?: boolean;
}

const RECEIPT_WIDTH = 32;

function padCenter(text: string, width: number = RECEIPT_WIDTH): string {
  const padding = Math.max(0, width - text.length);
  const leftPad = Math.floor(padding / 2);
  const rightPad = padding - leftPad;
  return " ".repeat(leftPad) + text + " ".repeat(rightPad);
}

function padRight(left: string, right: string, width: number = RECEIPT_WIDTH): string {
  const dotsNeeded = width - left.length - right.length;
  if (dotsNeeded <= 0) return left + right;
  return left + ".".repeat(dotsNeeded) + right;
}

function padSpaced(left: string, right: string, width: number = RECEIPT_WIDTH): string {
  const spacesNeeded = width - left.length - right.length;
  if (spacesNeeded <= 0) return left + right;
  return left + " ".repeat(spacesNeeded) + right;
}

export function ReceiptCard({ receipt, onPress, compact = false }: ReceiptCardProps) {
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "2-digit",
  }).format(receipt.date);

  const formattedTime = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(receipt.date);

  const storeNum = receipt.id.slice(0, 4).toUpperCase().padStart(4, "0");
  const terminalId = "T" + (parseInt(receipt.id, 36) % 99 + 1).toString().padStart(2, "0");
  const txNum = receipt.txHash.slice(-8).toUpperCase();
  
  const subtotal = receipt.amount;
  const tax = Math.round(receipt.amount * 0.0875 * 100) / 100;
  const total = subtotal + tax;
  
  const getRefundStatusColor = (status: RefundStatus) => {
    switch (status) {
      case 'requested': return '#F59E0B';
      case 'approved':
      case 'refunded': return '#10B981';
      case 'rejected':
      case 'expired': return '#EF4444';
      case 'processing': return '#049FCE';
      default: return '#6B7280';
    }
  };

  const hasRefundStatus = receipt.refundStatus && receipt.refundStatus !== 'none';

  const barcodePattern = receipt.txHash.slice(0, 24).split('').map((char, i) => {
    const code = char.charCodeAt(0);
    return code % 3 === 0 ? '█' : code % 3 === 1 ? '▌' : '▐';
  }).join('');

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.receiptWrapper}>
        {hasRefundStatus && (
          <View 
            style={[
              styles.refundStatusBadge, 
              { backgroundColor: getRefundStatusColor(receipt.refundStatus!) }
            ]}
          >
            <Text style={styles.refundStatusText}>
              {receipt.refundStatus!.toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.tornEdgeTop}>
          {Array.from({ length: 16 }).map((_, i) => (
            <View key={`top-${i}`} style={styles.tornTriangleTop} />
          ))}
        </View>

        <View style={styles.receiptPaper}>
          <View style={styles.receiptContent}>
            <Text style={styles.receiptMono}>
              {padCenter("********************************")}
            </Text>
            <Text style={[styles.receiptMono, styles.merchantName]}>
              {padCenter(receipt.merchantName.toUpperCase())}
            </Text>
            <Text style={styles.receiptMono}>
              {padCenter("STORE #" + storeNum)}
            </Text>
            <Text style={styles.receiptMono}>
              {padCenter("********************************")}
            </Text>
            
            <Text style={styles.receiptMono}>{" "}</Text>
            
            <Text style={styles.receiptMono}>
              {padSpaced("DATE: " + formattedDate, "TIME: " + formattedTime)}
            </Text>
            <Text style={styles.receiptMono}>
              {padSpaced("TERM: " + terminalId, "TRANS: " + txNum)}
            </Text>
            
            <Text style={styles.receiptMono}>{" "}</Text>
            <Text style={styles.receiptMono}>
              {"--------------------------------"}
            </Text>
            
            <Text style={styles.receiptMono}>
              {padSpaced("1 PURCHASE", "$" + subtotal.toFixed(2))}
            </Text>
            
            <Text style={styles.receiptMono}>
              {"--------------------------------"}
            </Text>
            
            <Text style={styles.receiptMono}>
              {padRight("  SUBTOTAL", "$" + subtotal.toFixed(2))}
            </Text>
            <Text style={styles.receiptMono}>
              {padRight("  TAX 8.75%", "$" + tax.toFixed(2))}
            </Text>
            
            <Text style={styles.receiptMono}>{" "}</Text>
            
            <Text style={[styles.receiptMono, styles.totalLine]}>
              {padSpaced("  TOTAL", "$" + total.toFixed(2))}
            </Text>
            
            <Text style={styles.receiptMono}>{" "}</Text>
            <Text style={styles.receiptMono}>
              {"--------------------------------"}
            </Text>
            
            <Text style={styles.receiptMono}>
              {padSpaced("MUSD PAYMENT", "$" + total.toFixed(2))}
            </Text>
            <Text style={[styles.receiptMono, styles.approved]}>
              {padCenter("** APPROVED **")}
            </Text>
            
            <Text style={styles.receiptMono}>{" "}</Text>
            
            <View style={styles.barcodeContainer}>
              <Text style={styles.barcode}>{barcodePattern}</Text>
              <Text style={styles.barcodeNumber}>{txNum}</Text>
            </View>
            
            <Text style={styles.receiptMono}>{" "}</Text>
            
            <View style={styles.nftBadge}>
              <Feather name="shield" size={10} color="#1a1a1a" />
              <Text style={styles.nftText}>NFT VERIFIED ON CHAIN</Text>
            </View>
            
            <Text style={styles.receiptMono}>{" "}</Text>
            <Text style={styles.receiptMono}>
              {padCenter("THANK YOU FOR YOUR PURCHASE")}
            </Text>
            <Text style={styles.receiptMono}>
              {padCenter("PLEASE COME AGAIN")}
            </Text>
            <Text style={styles.receiptMono}>{" "}</Text>
            
            <Text style={styles.receiptSmall}>
              {padCenter("Powered by Moria.money")}
            </Text>
          </View>
        </View>

        <View style={styles.tornEdgeBottom}>
          {Array.from({ length: 16 }).map((_, i) => (
            <View key={`bottom-${i}`} style={styles.tornTriangleBottom} />
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  receiptWrapper: {
    alignItems: "center",
  },
  tornEdgeTop: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    maxWidth: 300,
    overflow: "hidden",
  },
  tornTriangleTop: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderBottomWidth: 10,
    borderStyle: "solid",
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#F5F5F0",
    marginHorizontal: 0.5,
  },
  tornEdgeBottom: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    maxWidth: 300,
    overflow: "hidden",
  },
  tornTriangleBottom: {
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderTopWidth: 10,
    borderStyle: "solid",
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#F5F5F0",
    marginHorizontal: 0.5,
  },
  receiptPaper: {
    backgroundColor: "#F5F5F0",
    width: "100%",
    maxWidth: 300,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  receiptContent: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  receiptMono: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 10,
    color: "#2a2a2a",
    lineHeight: 14,
    letterSpacing: 0,
  },
  merchantName: {
    fontWeight: "700",
    fontSize: 12,
    lineHeight: 16,
  },
  totalLine: {
    fontWeight: "700",
    fontSize: 11,
  },
  approved: {
    fontWeight: "600",
  },
  barcodeContainer: {
    alignItems: "center",
    paddingVertical: Spacing.xs,
  },
  barcode: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 20,
    letterSpacing: -2,
    color: "#1a1a1a",
    lineHeight: 22,
  },
  barcodeNumber: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 9,
    color: "#4a4a4a",
    marginTop: 2,
    letterSpacing: 2,
  },
  nftBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    borderStyle: "dashed",
    alignSelf: "center",
  },
  nftText: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 8,
    fontWeight: "600",
    color: "#2a2a2a",
    letterSpacing: 0.5,
  },
  receiptSmall: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 8,
    color: "#6a6a6a",
    lineHeight: 12,
  },
  refundStatusBadge: {
    position: "absolute",
    top: 20,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 10,
    gap: 4,
  },
  refundStatusText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "700",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    letterSpacing: 0.5,
  },
});
