import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "@/screens/HomeScreen";
import SendScreen from "@/screens/SendScreen";
import ReceiveScreen from "@/screens/ReceiveScreen";
import ScanScreen from "@/screens/ScanScreen";
import PaymentScreen from "@/screens/PaymentScreen";
import YieldScreen from "@/screens/YieldScreen";
import { RefundScanScreen } from "@/screens/RefundScanScreen";
import AddFamilyMemberScreen from "@/screens/AddFamilyMemberScreen";
import EvangelismToolkitScreen from "@/screens/EvangelismToolkitScreen";
import RequestMoneyScreen from "@/screens/RequestMoneyScreen";
import RoscaCollectionScreen from "@/screens/RoscaCollectionScreen";
import RoscaSendScreen from "@/screens/RoscaSendScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/contexts/AppContext";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type HomeStackParamList = {
  Home: undefined;
  Send: undefined;
  Receive: undefined;
  Scan: undefined;
  RefundScan: undefined;
  Savings: undefined;
  AddFamily: undefined;
  EvangelismToolkit: { contactId?: string };
  RequestMoney: { contactId?: string };
  RoscaCollection: undefined;
  RoscaSend: undefined;
  Payment: {
    qrData: {
      type: string;
      merchantId: string;
      merchantName: string;
      amount: number;
      supportsNFT: boolean;
    };
  };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
  const { theme, isDark } = useTheme();
  const { viewMode } = useApp();
  const isBeginnerMode = viewMode === 'beginner';

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerTitle: () => <HeaderTitle title="MUSD Wallet" />,
        }}
      />
      <Stack.Screen
        name="Send"
        component={SendScreen}
        options={{
          headerTitle: "Send MUSD",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Receive"
        component={ReceiveScreen}
        options={{
          headerTitle: "Receive MUSD",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Scan"
        component={ScanScreen}
        options={{
          headerTitle: "Scan to Pay",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Savings"
        component={YieldScreen}
        options={{
          headerTitle: isBeginnerMode ? "Savings" : "Earn Yield",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="Payment"
        component={PaymentScreen}
        options={{
          headerTitle: "Payment",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="RefundScan"
        component={RefundScanScreen}
        options={{
          headerTitle: "Scan Refund QR",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="AddFamily"
        component={AddFamilyMemberScreen}
        options={{
          headerTitle: "Add Family Member",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="EvangelismToolkit"
        component={EvangelismToolkitScreen}
        options={{
          headerTitle: "Share with Family",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="RequestMoney"
        component={RequestMoneyScreen}
        options={{
          headerTitle: "Request Money",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="RoscaCollection"
        component={RoscaCollectionScreen}
        options={{
          headerTitle: "ROSCA Collection",
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="RoscaSend"
        component={RoscaSendScreen}
        options={{
          headerTitle: "Send from ROSCA",
          presentation: "modal",
        }}
      />
    </Stack.Navigator>
  );
}
