import React from 'react';
import { View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { FloatingAppSwitcher } from '@/components/FloatingAppSwitcher';
import POSDashboardScreen from '@/screens/pos/POSDashboardScreen';
import POSPaymentScreen from '@/screens/pos/POSPaymentScreen';
import POSTransactionsScreen from '@/screens/pos/POSTransactionsScreen';
import POSSettingsScreen from '@/screens/pos/POSSettingsScreen';
import POSReceiptDetailsScreen from '@/screens/pos/POSReceiptDetailsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function POSDashboardStack() {
  const { theme } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.surface,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="Dashboard" 
        component={POSDashboardScreen}
        options={{ title: 'POS Dashboard' }}
      />
    </Stack.Navigator>
  );
}

function POSPaymentStack() {
  const { theme } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.surface,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="Payment" 
        component={POSPaymentScreen}
        options={{ title: 'New Payment' }}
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
  const { theme } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.surface,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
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
  const { theme } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.surface,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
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
  const { theme } = useTheme();
  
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
          tabBarActiveTintColor: '#0000EE',
          tabBarInactiveTintColor: theme.textSecondary,
          tabBarStyle: {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
          },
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