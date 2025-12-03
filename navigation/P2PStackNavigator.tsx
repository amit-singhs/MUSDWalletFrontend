import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import { useTheme } from "@/hooks/useTheme";
import { P2POffer, Trade } from "@/contexts/P2PMarketplaceContext";

import MarketplaceScreen from "@/screens/p2p/MarketplaceScreen";
import BuyOffersScreen from "@/screens/p2p/BuyOffersScreen";
import SellOffersScreen from "@/screens/p2p/SellOffersScreen";
import CreateOfferScreen from "@/screens/p2p/CreateOfferScreen";
import TradeScreen from "@/screens/p2p/TradeScreen";
import MyTradesScreen from "@/screens/p2p/MyTradesScreen";
import TraderProfileScreen from "@/screens/p2p/TraderProfileScreen";

export type P2PStackParamList = {
  Marketplace: undefined;
  BuyOffers: { amount?: number };
  SellOffers: { amount?: number };
  CreateOffer: { editOfferId?: string; offerType?: 'buy' | 'sell' };
  Trade: { tradeId: string };
  MyTrades: { initialTab?: 'active' | 'completed' | 'cancelled' | 'disputed' };
  TraderProfile: { userId: string };
};

const Stack = createNativeStackNavigator<P2PStackParamList>();

export default function P2PStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator screenOptions={getCommonScreenOptions({ theme, isDark })}>
      <Stack.Screen
        name="Marketplace"
        component={MarketplaceScreen}
        options={{ title: "P2P Market" }}
      />
      <Stack.Screen
        name="BuyOffers"
        component={BuyOffersScreen}
        options={{ title: "Buy MUSD" }}
      />
      <Stack.Screen
        name="SellOffers"
        component={SellOffersScreen}
        options={{ title: "Sell MUSD" }}
      />
      <Stack.Screen
        name="CreateOffer"
        component={CreateOfferScreen}
        options={{ title: "Create Offer" }}
      />
      <Stack.Screen
        name="Trade"
        component={TradeScreen}
        options={{ title: "Trade" }}
      />
      <Stack.Screen
        name="MyTrades"
        component={MyTradesScreen}
        options={{ title: "My Trades" }}
      />
      <Stack.Screen
        name="TraderProfile"
        component={TraderProfileScreen}
        options={{ title: "Trader Profile" }}
      />
    </Stack.Navigator>
  );
}
