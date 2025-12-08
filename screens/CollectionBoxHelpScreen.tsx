import React from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Localization from 'expo-localization';
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { BlueprintBackground } from "@/components/BlueprintBackground";
import { Spacing, BorderRadius, Typography, BlueprintColors } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { HomeStackParamList } from "@/navigation/HomeStackNavigator";

type CollectionBoxHelpScreenProps = {
  navigation: NativeStackNavigationProp<HomeStackParamList, "CollectionBoxHelp">;
};

const EXPLANATIONS: Record<string, string> = {
  nigeria: `Collection Box gives you a separate address to receive money.

In Nigeria, many people save together in groups called ajo, esusu, or adashe. Each time the group meets, one person collects contributions from everyone and gives the total to whoever's turn it is.

If you're the one collecting, use this address. The money stays separate from your personal balance, so you always know what belongs to the group and what's yours.

When it's time to hand over the contributions, tap "Send from this balance" to transfer it to the person who won.

You can also use Collection Box anytime you want to receive money and keep it separate—for events, group purchases, or anything else.`,

  kenya: `Collection Box gives you a separate address to receive money.

In Kenya, many people save together in groups called chamas. When it's your turn to collect contributions from members, you need to keep that money separate from your own.

Use this address when collecting for your chama. The money stays apart from your personal balance, so you always know what belongs to the group.

When it's time to send the contributions to whoever's turn it is, tap "Send from this balance."

You can also use Collection Box anytime you want to keep received money separate—for harambees, group purchases, or events.`,

  south_africa: `Collection Box gives you a separate address to receive money.

In South Africa, many people save together in groups called stokvels. Members contribute regularly, and the money goes to one member each round.

If you're collecting contributions for your stokvel, use this address. The money stays separate from your personal balance, so there's no confusion about what's yours and what belongs to the group.

When it's time to pay out, tap "Send from this balance" to transfer the money.

You can also use Collection Box for any situation where you need to receive and hold money separately—for events, societies, or group savings.`,

  pakistan: `Collection Box gives you a separate address to receive money.

In Pakistan, many people save together in groups called committees. Each month, members contribute and one person receives the full amount.

If you're organizing the committee or collecting that month's contributions, use this address. The money stays separate from your personal balance, so you can easily track what belongs to the group.

When it's time to give the money to whoever's turn it is, tap "Send from this balance."

You can also use Collection Box whenever you need to receive money and keep it apart from your own—for family pooling, events, or shared expenses.`,

  india: `Collection Box gives you a separate address to receive money.

In India, many people save together in groups called committees or chit funds. Members contribute regularly, and the collected amount goes to one member each cycle.

If you're the one collecting contributions, use this address. The money stays separate from your personal balance, making it clear what's the group's money and what's yours.

When it's time to hand over the amount, tap "Send from this balance."

You can also use Collection Box anytime you want to keep received money separate—for family collections, events, or group purchases.`,

  philippines: `Collection Box gives you a separate address to receive money.

In the Philippines, many people save together in groups called paluwagan. Members contribute a fixed amount regularly, and one member receives the total each round.

If you're the one collecting contributions from the group, use this address. The money stays separate from your personal balance, so you always know what's yours and what belongs to the paluwagan.

When it's time to give the pot to whoever's turn it is, tap "Send from this balance."

You can also use Collection Box for any situation where you want to receive money and keep it separate—for events, group purchases, or shared savings.`,

  mexico: `Collection Box te da una dirección separada para recibir dinero.

En México, muchas personas ahorran juntas en grupos llamados tandas. Los miembros contribuyen regularmente y una persona recibe el total en cada ronda.

Si te toca recolectar las contribuciones, usa esta dirección. El dinero se mantiene separado de tu saldo personal, para que siempre sepas qué es del grupo y qué es tuyo.

Cuando sea momento de entregar el dinero, toca "Enviar desde este saldo."

También puedes usar Collection Box cuando quieras recibir dinero y mantenerlo aparte—para eventos, compras grupales, o cualquier otra cosa.`,

  latin_america: `Collection Box te da una dirección separada para recibir dinero.

En muchos países, las personas ahorran juntas en grupos donde cada miembro contribuye regularmente. El total se entrega a un miembro diferente en cada ronda. Esto se conoce como tanda, pandero, san, vaca, o natillera, según el país.

Si te toca recolectar las contribuciones del grupo, usa esta dirección. El dinero se mantiene separado de tu saldo personal.

Cuando sea momento de entregar el dinero al ganador, toca "Enviar desde este saldo."

También puedes usar Collection Box cuando quieras recibir dinero y mantenerlo aparte de tus fondos personales.`,

  default: `Collection Box gives you a separate address to receive money.

Around the world, people save together in groups. Members contribute regularly, and the total goes to one member each round. This practice has many names—ajo, chama, stokvel, committee, tanda, paluwagan, and others.

If you're collecting contributions for your group, use this address. The money stays separate from your personal balance, so you always know what belongs to the group and what's yours.

When it's time to send the money to whoever's turn it is, tap "Send from this balance."

You can also use Collection Box anytime you want to receive money and keep it separate—for events, shared expenses, or any purpose where you need to track funds apart from your own.`,
};

function getLocaleKey(): string {
  const locales = Localization.getLocales();
  if (!locales || locales.length === 0) {
    return 'default';
  }

  const locale = locales[0];
  const languageCode = locale.languageCode || '';
  const regionCode = locale.regionCode || '';
  const fullLocale = `${languageCode}-${regionCode}`.toLowerCase();

  if (fullLocale === 'en-ng' || regionCode.toLowerCase() === 'ng') {
    return 'nigeria';
  }
  if (fullLocale === 'en-ke' || regionCode.toLowerCase() === 'ke') {
    return 'kenya';
  }
  if (fullLocale === 'en-za' || regionCode.toLowerCase() === 'za') {
    return 'south_africa';
  }
  if (fullLocale === 'en-pk' || regionCode.toLowerCase() === 'pk') {
    return 'pakistan';
  }
  if (fullLocale === 'en-in' || regionCode.toLowerCase() === 'in') {
    return 'india';
  }
  if (fullLocale === 'en-ph' || regionCode.toLowerCase() === 'ph') {
    return 'philippines';
  }
  if (fullLocale === 'es-mx' || regionCode.toLowerCase() === 'mx') {
    return 'mexico';
  }
  if (languageCode === 'es') {
    return 'latin_america';
  }

  return 'default';
}

export default function CollectionBoxHelpScreen({ navigation }: CollectionBoxHelpScreenProps) {
  const { isDark } = useTheme();
  const localeKey = getLocaleKey();
  const explanation = EXPLANATIONS[localeKey] || EXPLANATIONS.default;

  const glassCardBackground = isDark ? 'rgba(26, 92, 149, 0.4)' : 'rgba(248, 251, 253, 0.85)';
  const glassCardBorder = isDark ? 'rgba(126, 200, 227, 0.25)' : 'rgba(74, 144, 217, 0.2)';

  const handleDismiss = () => {
    navigation.goBack();
  };

  return (
    <BlueprintBackground intensity="subtle">
      <ScreenScrollView>
        <View style={styles.container}>
          <View
            style={[
              styles.contentCard,
              { 
                backgroundColor: glassCardBackground, 
                borderColor: glassCardBorder, 
                borderWidth: 1 
              },
            ]}
          >
            <Text style={[styles.explanationText, { color: isDark ? BlueprintColors.paper : BlueprintColors.ink }]}>
              {explanation}
            </Text>
          </View>

          <Pressable
            onPress={handleDismiss}
            style={({ pressed }) => [
              styles.gotItButton,
              { 
                backgroundColor: BlueprintColors.azure,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text style={styles.gotItButtonText}>GOT IT</Text>
          </Pressable>
        </View>
      </ScreenScrollView>
    </BlueprintBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.xl,
  },
  contentCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
  },
  explanationText: {
    fontSize: Typography.body.fontSize,
    lineHeight: 24,
    letterSpacing: 0,
  },
  gotItButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  gotItButtonText: {
    fontSize: Typography.button.fontSize,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
