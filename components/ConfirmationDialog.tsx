import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import {
  Colors,
  Spacing,
  BorderRadius,
  Typography,
  BlueprintColors,
  Animation,
  GlassEffect,
} from '@/constants/theme';

export type DialogType = 'info' | 'success' | 'error' | 'warning' | 'confirm';

interface DialogButton {
  text: string;
  onPress: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface ConfirmationDialogProps {
  visible: boolean;
  type?: DialogType;
  title: string;
  message: string;
  buttons?: DialogButton[];
  onDismiss?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const iconMap: Record<DialogType, { name: keyof typeof Feather.glyphMap; color: string }> = {
  info: { name: 'info', color: BlueprintColors.azure },
  success: { name: 'check-circle', color: BlueprintColors.success },
  error: { name: 'alert-circle', color: BlueprintColors.error },
  warning: { name: 'alert-triangle', color: BlueprintColors.warning },
  confirm: { name: 'help-circle', color: BlueprintColors.azure },
};

function DialogButton({ 
  text, 
  onPress, 
  style = 'default',
  isLast,
  isDark,
  colors,
}: DialogButton & { isLast: boolean; isDark: boolean; colors: typeof Colors.light }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, {
      damping: Animation.spring.damping,
      stiffness: Animation.spring.stiffness,
    });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: Animation.spring.damping,
      stiffness: Animation.spring.stiffness,
    });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const getButtonStyle = () => {
    switch (style) {
      case 'destructive':
        return {
          backgroundColor: isDark ? BlueprintColors.errorMuted : colors.errorContainer,
          borderColor: isDark ? 'rgba(224, 128, 128, 0.3)' : 'rgba(199, 91, 91, 0.2)',
        };
      case 'cancel':
        return {
          backgroundColor: 'transparent',
          borderColor: isDark ? 'rgba(126, 200, 227, 0.2)' : colors.border,
        };
      default:
        return {
          backgroundColor: BlueprintColors.azure,
          borderColor: BlueprintColors.azure,
        };
    }
  };

  const getTextColor = () => {
    switch (style) {
      case 'destructive':
        return isDark ? '#E08080' : BlueprintColors.error;
      case 'cancel':
        return colors.textSecondary;
      default:
        return '#FFFFFF';
    }
  };

  const buttonStyle = getButtonStyle();

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.button,
        {
          backgroundColor: buttonStyle.backgroundColor,
          borderColor: buttonStyle.borderColor,
          borderWidth: 1,
          marginRight: isLast ? 0 : Spacing.sm,
        },
        animatedStyle,
      ]}
    >
      <ThemedText
        style={[
          styles.buttonText,
          { color: getTextColor() },
        ]}
      >
        {text}
      </ThemedText>
    </AnimatedPressable>
  );
}

export function ConfirmationDialog({
  visible,
  type = 'info',
  title,
  message,
  buttons,
  onDismiss,
}: ConfirmationDialogProps) {
  const { isDark } = useTheme();
  const colors = isDark ? Colors.dark : Colors.light;
  const glassStyle = isDark ? GlassEffect.dark : GlassEffect.light;
  
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.9);

  React.useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: Animation.timing.fast });
      scale.value = withSpring(1, {
        damping: Animation.spring.damping,
        stiffness: Animation.spring.stiffness,
      });
    } else {
      opacity.value = withTiming(0, { duration: Animation.timing.fast });
      scale.value = withTiming(0.9, { duration: Animation.timing.fast });
    }
  }, [visible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const dialogStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const iconConfig = iconMap[type];

  const defaultButtons: DialogButton[] = buttons || [
    { text: 'OK', onPress: onDismiss || (() => {}), style: 'default' },
  ];

  const handleBackdropPress = () => {
    if (onDismiss) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onDismiss();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable style={styles.backdropPressable} onPress={handleBackdropPress}>
            {Platform.OS === 'ios' ? (
              <BlurView intensity={30} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            ) : (
              <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
            )}
          </Pressable>
        </Animated.View>

        <Animated.View
          style={[
            styles.dialog,
            {
              backgroundColor: isDark 
                ? 'rgba(26, 92, 149, 0.95)' 
                : 'rgba(248, 251, 253, 0.98)',
              borderColor: isDark 
                ? 'rgba(126, 200, 227, 0.25)' 
                : 'rgba(74, 144, 217, 0.15)',
            },
            dialogStyle,
          ]}
        >
          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: isDark
                  ? `${iconConfig.color}20`
                  : `${iconConfig.color}15`,
              },
            ]}
          >
            <Feather
              name={iconConfig.name}
              size={28}
              color={iconConfig.color}
            />
          </View>

          <ThemedText
            style={[
              styles.title,
              { color: isDark ? BlueprintColors.paper : BlueprintColors.ink },
            ]}
          >
            {title}
          </ThemedText>

          <ThemedText
            style={[
              styles.message,
              { color: isDark ? BlueprintColors.frost : BlueprintColors.graphite },
            ]}
          >
            {message}
          </ThemedText>

          <View style={styles.buttonContainer}>
            {defaultButtons.map((button, index) => (
              <DialogButton
                key={index}
                {...button}
                isLast={index === defaultButtons.length - 1}
                isDark={isDark}
                colors={colors}
              />
            ))}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

export function useConfirmationDialog() {
  const [dialogState, setDialogState] = React.useState<{
    visible: boolean;
    type: DialogType;
    title: string;
    message: string;
    buttons: DialogButton[];
  }>({
    visible: false,
    type: 'info',
    title: '',
    message: '',
    buttons: [],
  });

  const showDialog = React.useCallback((
    type: DialogType,
    title: string,
    message: string,
    buttons?: DialogButton[],
  ) => {
    const defaultButtons: DialogButton[] = buttons || [
      { text: 'OK', onPress: () => setDialogState(prev => ({ ...prev, visible: false })), style: 'default' },
    ];
    
    setDialogState({
      visible: true,
      type,
      title,
      message,
      buttons: defaultButtons,
    });
  }, []);

  const hideDialog = React.useCallback(() => {
    setDialogState(prev => ({ ...prev, visible: false }));
  }, []);

  const showInfo = React.useCallback((title: string, message: string, onOk?: () => void) => {
    showDialog('info', title, message, [
      { 
        text: 'OK', 
        onPress: () => {
          hideDialog();
          onOk?.();
        }, 
        style: 'default' 
      },
    ]);
  }, [showDialog, hideDialog]);

  const showSuccess = React.useCallback((title: string, message: string, onOk?: () => void) => {
    showDialog('success', title, message, [
      { 
        text: 'OK', 
        onPress: () => {
          hideDialog();
          onOk?.();
        }, 
        style: 'default' 
      },
    ]);
  }, [showDialog, hideDialog]);

  const showError = React.useCallback((title: string, message: string, onOk?: () => void) => {
    showDialog('error', title, message, [
      { 
        text: 'OK', 
        onPress: () => {
          hideDialog();
          onOk?.();
        }, 
        style: 'default' 
      },
    ]);
  }, [showDialog, hideDialog]);

  const showWarning = React.useCallback((title: string, message: string, onOk?: () => void) => {
    showDialog('warning', title, message, [
      { 
        text: 'OK', 
        onPress: () => {
          hideDialog();
          onOk?.();
        }, 
        style: 'default' 
      },
    ]);
  }, [showDialog, hideDialog]);

  const showConfirm = React.useCallback((
    title: string, 
    message: string, 
    onConfirm: () => void,
    onCancel?: () => void,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    destructive = false,
  ) => {
    showDialog('confirm', title, message, [
      { 
        text: cancelText, 
        onPress: () => {
          hideDialog();
          onCancel?.();
        }, 
        style: 'cancel' 
      },
      { 
        text: confirmText, 
        onPress: () => {
          hideDialog();
          onConfirm();
        }, 
        style: destructive ? 'destructive' : 'default' 
      },
    ]);
  }, [showDialog, hideDialog]);

  const DialogComponent = React.useCallback(() => (
    <ConfirmationDialog
      visible={dialogState.visible}
      type={dialogState.type}
      title={dialogState.title}
      message={dialogState.message}
      buttons={dialogState.buttons}
      onDismiss={hideDialog}
    />
  ), [dialogState, hideDialog]);

  return {
    DialogComponent,
    showDialog,
    showInfo,
    showSuccess,
    showError,
    showWarning,
    showConfirm,
    hideDialog,
  };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  backdropPressable: {
    flex: 1,
  },
  dialog: {
    width: '100%',
    maxWidth: 340,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.titleMedium,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  message: {
    ...Typography.body,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  button: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonText: {
    ...Typography.button,
  },
});
