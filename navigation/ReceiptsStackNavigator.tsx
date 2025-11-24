import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ReceiptsScreen from "@/screens/ReceiptsScreen";
import ReceiptDetailScreen from "@/screens/ReceiptDetailScreen";
import NFTDetailScreen from "@/screens/NFTDetailScreen";
import CustomerRefundQRScreen from "@/screens/CustomerRefundQRScreen";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import { Receipt } from "@/constants/mockData";

export type ReceiptsStackParamList = {
  Receipts: undefined;
  ReceiptDetail: { receiptId: string };
  NFTDetail: {
    type: 'receipt' | 'membership' | 'coupon';
    data: any;
  };
  CustomerRefundQR: { receiptId: string };
};

const Stack = createNativeStackNavigator<ReceiptsStackParamList>();

export default function ReceiptsStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator screenOptions={getCommonScreenOptions({ theme, isDark })}>
      <Stack.Screen
        name="Receipts"
        component={ReceiptsScreen}
        options={{ title: "Receipts" }}
      />
      <Stack.Screen
        name="ReceiptDetail"
        component={ReceiptDetailScreen}
        options={{ title: "Receipt" }}
      />
      <Stack.Screen
        name="NFTDetail"
        component={NFTDetailScreen}
        options={{ title: "NFT Details" }}
      />
      <Stack.Screen
        name="CustomerRefundQR"
        component={CustomerRefundQRScreen}
        options={{ title: "Request Refund" }}
      />
    </Stack.Navigator>
  );
}
