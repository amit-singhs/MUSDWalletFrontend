import React from 'react';
import { Platform, StyleSheet, View, Pressable } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { FloatingAppSwitcher } from '@/components/FloatingAppSwitcher';
import { VenmoTabBar } from '@/components/VenmoTabBar';
import { getCommonScreenOptions } from '@/navigation/screenOptions';
import POSDashboardScreen from '@/screens/pos/POSDashboardScreen';
import POSPaymentScreen from '@/screens/pos/POSPaymentScreen';
import POSTransactionsScreen from '@/screens/pos/POSTransactionsScreen';
import POSSettingsScreen from '@/screens/pos/POSSettingsScreen';
import POSReceiptDetailsScreen from '@/screens/pos/POSReceiptDetailsScreen';
import POSRefundScreen from '@/screens/pos/POSRefundScreen';
import POSOwnerDashboardScreen from '@/screens/pos/POSOwnerDashboardScreen';
import POSScanReceiptScreen from '@/screens/pos/POSScanReceiptScreen';
import POSRefundDetailsScreen from '@/screens/pos/POSRefundDetailsScreen';
import POSManagerApprovalScreen from '@/screens/pos/POSManagerApprovalScreen';
import POSRefundConfirmationScreen from '@/screens/pos/POSRefundConfirmationScreen';
import POSEmployeeCashRegisterScreen from '@/screens/pos/POSEmployeeCashRegisterScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function POSDashboardStack() {
  return (
    <Stack.Navigator 
      screenOptions={({ navigation }) => {
        // Get theme when needed, not during navigator creation
        try {
          const { theme, isDark } = useTheme();
          return getCommonScreenOptions({ theme, isDark });
        } catch {
          // Fallback if theme not available yet
          return getCommonScreenOptions({ theme: {} as any, isDark: false });
        }
      }}
    >
      <Stack.Screen 
        name="Dashboard" 
        component={POSDashboardScreen}
        options={{ title: 'POS Dashboard' }}
      />
      <Stack.Screen 
        name="POSScanReceipt" 
        component={POSScanReceiptScreen}
        options={{ 
          title: 'Scan Receipt',
          headerTransparent: false,
          headerStyle: { backgroundColor: '#000000' },
          headerTintColor: '#FFFFFF',
        }}
      />
      <Stack.Screen 
        name="POSRefundDetails" 
        component={POSRefundDetailsScreen}
        options={{ title: 'Refund Details' }}
      />
      <Stack.Screen 
        name="POSManagerApproval" 
        component={POSManagerApprovalScreen}
        options={{ title: 'Manager Approval' }}
      />
      <Stack.Screen 
        name="POSRefundConfirmation" 
        component={POSRefundConfirmationScreen}
        options={{ title: 'Refund Confirmed' }}
      />
      <Stack.Screen 
        name="POSEmployeeCashRegister" 
        component={POSEmployeeCashRegisterScreen}
        options={{ title: 'Cash Register' }}
      />
      <Stack.Screen 
        name="POSRefund" 
        component={POSRefundScreen}
        options={{ title: 'Manual Refund' }}
      />
      <Stack.Screen 
        name="OwnerDashboard" 
        component={POSOwnerDashboardScreen}
        options={{ title: 'Owner Dashboard' }}
      />
    </Stack.Navigator>
  );
}

function PaymentBackButton({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  return (
    <Pressable 
      onPress={() => navigation.getParent()?.navigate('DashboardTab')}
      style={{ paddingHorizontal: 8, paddingVertical: 4 }}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Feather name="arrow-left" size={24} color={theme.text} />
    </Pressable>
  );
}

function POSPaymentStack() {
  return (
    <Stack.Navigator 
      screenOptions={({ navigation }) => {
        try {
          const { theme, isDark } = useTheme();
          return getCommonScreenOptions({ theme, isDark });
        } catch {
          return getCommonScreenOptions({ theme: {} as any, isDark: false });
        }
      }}
    >
      <Stack.Screen 
        name="Payment" 
        component={POSPaymentScreen}
        options={({ navigation }) => ({ 
          title: 'New Payment',
          headerLeft: () => <PaymentBackButton navigation={navigation} />,
        })}
      />
      <Stack.Screen 
        name="ReceiptDetails" 
        component={POSReceiptDetailsScreen}
        options={{ title: 'Receipt Details' }}
      />
    </Stack.Navigator>
  );
}

function POSTransactionsStack() {
  return (
    <Stack.Navigator 
      screenOptions={({ navigation }) => {
        try {
          const { theme, isDark } = useTheme();
          return getCommonScreenOptions({ theme, isDark });
        } catch {
          return getCommonScreenOptions({ theme: {} as any, isDark: false });
        }
      }}
    >
      <Stack.Screen 
        name="Transactions" 
        component={POSTransactionsScreen}
        options={{ title: 'Transactions' }}
      />
    </Stack.Navigator>
  );
}

function POSSettingsStack() {
  return (
    <Stack.Navigator 
      screenOptions={({ navigation }) => {
        try {
          const { theme, isDark } = useTheme();
          return getCommonScreenOptions({ theme, isDark });
        } catch {
          return getCommonScreenOptions({ theme: {} as any, isDark: false });
        }
      }}
    >
      <Stack.Screen 
        name="Settings" 
        component={POSSettingsScreen}
        options={{ title: 'POS Settings' }}
      />
    </Stack.Navigator>
  );
}

export default function POSNavigator() {
  return (
    <View style={{ flex: 1 }} pointerEvents="box-none">
      <FloatingAppSwitcher currentApp="pos" />
      <Tab.Navigator
        initialRouteName="DashboardTab"
        tabBar={(props) => <VenmoTabBar {...props} />}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tab.Screen
          name="DashboardTab"
          component={POSDashboardStack}
          options={{ title: "Dashboard" }}
        />
        <Tab.Screen
          name="PaymentTab"
          component={POSPaymentStack}
          options={{ title: "Payment" }}
        />
        <Tab.Screen
          name="TransactionsTab"
          component={POSTransactionsStack}
          options={{ title: "Transactions" }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={POSSettingsStack}
          options={{ title: "Settings" }}
        />
      </Tab.Navigator>
    </View>
  );
}
