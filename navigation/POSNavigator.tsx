import React from 'react';
import { Platform, StyleSheet, View, Pressable } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { FloatingAppSwitcher } from '@/components/FloatingAppSwitcher';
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
  const { theme, isDark } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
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
  const { theme, isDark } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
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
  const { theme, isDark } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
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
  const { theme, isDark } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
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
  const { theme, isDark } = useTheme();
  
  return (
    <View style={{ flex: 1 }} pointerEvents="box-none">
      <FloatingAppSwitcher currentApp="pos" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            let iconName: keyof typeof Feather.glyphMap = 'grid';
            
            if (route.name === 'DashboardTab') {
              iconName = 'grid';
            } else if (route.name === 'PaymentTab') {
              iconName = 'dollar-sign';
            } else if (route.name === 'TransactionsTab') {
              iconName = 'list';
            } else if (route.name === 'SettingsTab') {
              iconName = 'settings';
            }
            
            return <Feather name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: theme.tabIconSelected,
          tabBarInactiveTintColor: theme.tabIconDefault,
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: Platform.select({
              ios: 'transparent',
              android: theme.backgroundRoot,
            }),
            borderTopWidth: 0,
            elevation: 0,
          },
          tabBarBackground: () =>
            Platform.OS === 'ios' ? (
              <BlurView
                intensity={100}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
            ) : null,
          headerShown: false,
        })}
      >
        <Tab.Screen 
          name="DashboardTab" 
          component={POSDashboardStack}
          options={{ tabBarLabel: 'Dashboard' }}
        />
        <Tab.Screen 
          name="PaymentTab" 
          component={POSPaymentStack}
          options={{ tabBarLabel: 'Payment' }}
        />
        <Tab.Screen 
          name="TransactionsTab" 
          component={POSTransactionsStack}
          options={{ tabBarLabel: 'Transactions' }}
        />
        <Tab.Screen 
          name="SettingsTab" 
          component={POSSettingsStack}
          options={{ tabBarLabel: 'Settings' }}
        />
      </Tab.Navigator>
    </View>
  );
}
