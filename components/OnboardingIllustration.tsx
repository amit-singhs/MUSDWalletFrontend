import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';
import Svg, { 
  Circle, 
  Rect, 
  Path, 
  G,
  Defs,
  LinearGradient,
  Stop,
  Line,
} from 'react-native-svg';
import { BlueprintColors } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ILLUSTRATION_SIZE = Math.min(SCREEN_WIDTH - 48, 320);

interface IllustrationProps {
  type: 'money-lives-here' | 'receive' | 'send' | 'keep-safe';
}

export function OnboardingIllustration({ type }: IllustrationProps) {
  const reducedMotion = useReducedMotion() ?? false;
  
  const bounce = useSharedValue(0);
  const scale = useSharedValue(1);
  
  useEffect(() => {
    if (!reducedMotion) {
      bounce.value = withRepeat(
        withSequence(
          withTiming(-12, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      
      scale.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    }
  }, [reducedMotion]);
  
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: bounce.value },
      { scale: scale.value },
    ],
  }));

  const renderIllustration = () => {
    switch (type) {
      case 'money-lives-here':
        return <MoneyLivesHereIllustration />;
      case 'receive':
        return <ReceiveIllustration />;
      case 'send':
        return <SendIllustration />;
      case 'keep-safe':
        return <KeepSafeIllustration />;
      default:
        return null;
    }
  };
  
  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      {renderIllustration()}
    </Animated.View>
  );
}

function PhoneOutline({ x = 0, y = 0, scale = 1, children }: { x?: number; y?: number; scale?: number; children?: React.ReactNode }) {
  return (
    <G transform={`translate(${x}, ${y}) scale(${scale})`}>
      <Rect x={0} y={0} width={80} height={140} rx={12} fill="none" stroke={BlueprintColors.azure} strokeWidth={2.5} />
      <Rect x={6} y={16} width={68} height={108} rx={4} fill={`${BlueprintColors.midnight}50`} stroke={BlueprintColors.cyan} strokeWidth={1.5} opacity={0.7} />
      <Rect x={28} y={130} width={24} height={4} rx={2} fill={BlueprintColors.frost} opacity={0.6} />
      {children}
    </G>
  );
}

function PersonIcon({ x = 0, y = 0, color = BlueprintColors.azure, scale = 1 }: { x?: number; y?: number; color?: string; scale?: number }) {
  return (
    <G transform={`translate(${x}, ${y}) scale(${scale})`}>
      <Circle cx={20} cy={12} r={12} fill={`${color}20`} stroke={color} strokeWidth={2.5} />
      <Path d="M20 26 L20 52 M20 34 L4 50 M20 34 L36 50 M20 52 L6 74 M20 52 L34 74" stroke={color} strokeWidth={2.5} strokeLinecap="round" fill="none" />
    </G>
  );
}

function MoneyIcon({ x = 0, y = 0, size = 40, glowing = false }: { x?: number; y?: number; size?: number; glowing?: boolean }) {
  const glowColor = glowing ? BlueprintColors.cyan : BlueprintColors.azure;
  const fillOpacity = glowing ? '50' : '30';
  
  return (
    <G transform={`translate(${x}, ${y})`}>
      {glowing && (
        <>
          <Circle cx={size / 2} cy={size / 2} r={size / 2 + 12} fill={`${BlueprintColors.cyan}15`} />
          <Circle cx={size / 2} cy={size / 2} r={size / 2 + 6} fill={`${BlueprintColors.cyan}25`} />
        </>
      )}
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`${glowColor}${fillOpacity}`} stroke={glowColor} strokeWidth={2.5} />
      <Path
        d={`M${size / 2} ${size * 0.15} L${size / 2} ${size * 0.85}`}
        stroke={glowing ? BlueprintColors.paper : BlueprintColors.frost}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d={`M${size * 0.32} ${size * 0.38} Q${size * 0.32} ${size * 0.25} ${size / 2} ${size * 0.25} Q${size * 0.68} ${size * 0.25} ${size * 0.68} ${size * 0.38} Q${size * 0.68} ${size * 0.5} ${size / 2} ${size * 0.5} Q${size * 0.32} ${size * 0.5} ${size * 0.32} ${size * 0.62} Q${size * 0.32} ${size * 0.75} ${size / 2} ${size * 0.75} Q${size * 0.68} ${size * 0.75} ${size * 0.68} ${size * 0.62}`}
        stroke={glowing ? BlueprintColors.paper : BlueprintColors.frost}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </G>
  );
}

function FlowArrow({ x1, y1, x2, y2, color = BlueprintColors.cyan }: { x1: number; y1: number; x2: number; y2: number; color?: string }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const arrowSize = 12;
  
  return (
    <G>
      <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={3} strokeLinecap="round" strokeDasharray="10,5" />
      <Path
        d={`M${x2} ${y2} L${x2 - arrowSize * Math.cos(angle - Math.PI / 6)} ${y2 - arrowSize * Math.sin(angle - Math.PI / 6)} M${x2} ${y2} L${x2 - arrowSize * Math.cos(angle + Math.PI / 6)} ${y2 - arrowSize * Math.sin(angle + Math.PI / 6)}`}
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </G>
  );
}

function LockIcon({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <G transform={`translate(${x}, ${y})`}>
      <Rect x={0} y={14} width={28} height={24} rx={5} fill={`${BlueprintColors.azure}35`} stroke={BlueprintColors.azure} strokeWidth={2.5} />
      <Path d="M5 14 L5 9 Q5 0 14 0 Q23 0 23 9 L23 14" stroke={BlueprintColors.azure} strokeWidth={2.5} fill="none" />
      <Circle cx={14} cy={26} r={4} fill={BlueprintColors.cyan} />
    </G>
  );
}

function CheckIcon({ x = 0, y = 0, size = 36 }: { x?: number; y?: number; size?: number }) {
  return (
    <G transform={`translate(${x}, ${y})`}>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`${BlueprintColors.cyan}25`} stroke={BlueprintColors.cyan} strokeWidth={2.5} />
      <Path
        d={`M${size * 0.25} ${size * 0.5} L${size * 0.42} ${size * 0.67} L${size * 0.75} ${size * 0.33}`}
        stroke={BlueprintColors.cyan}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </G>
  );
}

function ShieldIcon({ x = 0, y = 0, size = 40 }: { x?: number; y?: number; size?: number }) {
  return (
    <G transform={`translate(${x}, ${y})`}>
      <Path
        d={`M${size / 2} 0 L${size} ${size * 0.2} L${size} ${size * 0.55} Q${size} ${size * 0.9} ${size / 2} ${size} Q0 ${size * 0.9} 0 ${size * 0.55} L0 ${size * 0.2} Z`}
        fill={`${BlueprintColors.cyan}30`}
        stroke={BlueprintColors.cyan}
        strokeWidth={2.5}
      />
      <Path
        d={`M${size * 0.28} ${size * 0.5} L${size * 0.42} ${size * 0.65} L${size * 0.72} ${size * 0.35}`}
        stroke={BlueprintColors.paper}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </G>
  );
}

function CloudIcon({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <G transform={`translate(${x}, ${y})`}>
      <Path
        d="M20 65 Q-5 65 -5 45 Q-5 28 18 28 Q24 12 48 12 Q72 12 78 30 Q100 32 100 52 Q100 72 78 72 L20 72 Q-5 72 -5 55"
        fill={`${BlueprintColors.azure}25`}
        stroke={BlueprintColors.azure}
        strokeWidth={2.5}
      />
    </G>
  );
}

function RecoveryCard({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <G transform={`translate(${x}, ${y})`}>
      <Rect x={0} y={0} width={130} height={50} rx={8} fill={`${BlueprintColors.midnight}60`} stroke={BlueprintColors.frost} strokeWidth={2} />
      <Line x1={12} y1={14} x2={40} y2={14} stroke={BlueprintColors.frost} strokeWidth={2.5} opacity={0.8} />
      <Line x1={46} y1={14} x2={74} y2={14} stroke={BlueprintColors.frost} strokeWidth={2.5} opacity={0.8} />
      <Line x1={80} y1={14} x2={108} y2={14} stroke={BlueprintColors.frost} strokeWidth={2.5} opacity={0.8} />
      <Line x1={12} y1={28} x2={40} y2={28} stroke={BlueprintColors.frost} strokeWidth={2.5} opacity={0.8} />
      <Line x1={46} y1={28} x2={74} y2={28} stroke={BlueprintColors.frost} strokeWidth={2.5} opacity={0.8} />
      <Line x1={80} y1={28} x2={108} y2={28} stroke={BlueprintColors.frost} strokeWidth={2.5} opacity={0.8} />
      <Line x1={12} y1={42} x2={40} y2={42} stroke={BlueprintColors.frost} strokeWidth={2.5} opacity={0.8} />
      <Line x1={46} y1={42} x2={74} y2={42} stroke={BlueprintColors.frost} strokeWidth={2.5} opacity={0.8} />
      <Circle cx={115} cy={25} r={10} fill="none" stroke={BlueprintColors.cyan} strokeWidth={2} />
      <Line x1={125} y1={25} x2={138} y2={25} stroke={BlueprintColors.cyan} strokeWidth={2} />
      <Line x1={130} y1={25} x2={130} y2={35} stroke={BlueprintColors.cyan} strokeWidth={2} />
    </G>
  );
}

function QRCode({ x = 0, y = 0, size = 50 }: { x?: number; y?: number; size?: number }) {
  const s = size / 5;
  return (
    <G transform={`translate(${x}, ${y})`}>
      <Rect x={0} y={0} width={size} height={size} fill={`${BlueprintColors.paper}15`} rx={4} />
      <Rect x={s * 0.5} y={s * 0.5} width={s} height={s} fill={BlueprintColors.paper} />
      <Rect x={s * 2} y={s * 0.5} width={s} height={s} fill={BlueprintColors.paper} />
      <Rect x={s * 3.5} y={s * 0.5} width={s} height={s} fill={BlueprintColors.paper} />
      <Rect x={s * 0.5} y={s * 2} width={s} height={s} fill={BlueprintColors.paper} />
      <Rect x={s * 2} y={s * 2} width={s} height={s} fill={BlueprintColors.paper} />
      <Rect x={s * 3.5} y={s * 2} width={s} height={s} fill={BlueprintColors.paper} />
      <Rect x={s * 0.5} y={s * 3.5} width={s} height={s} fill={BlueprintColors.paper} />
      <Rect x={s * 2} y={s * 3.5} width={s} height={s} fill={BlueprintColors.paper} />
      <Rect x={s * 3.5} y={s * 3.5} width={s} height={s} fill={BlueprintColors.paper} />
    </G>
  );
}

function MoneyLivesHereIllustration() {
  return (
    <Svg width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} viewBox="0 0 200 200">
      <PhoneOutline x={60} y={25} scale={1}>
        <MoneyIcon x={20} y={38} size={40} glowing={true} />
      </PhoneOutline>
      
      <LockIcon x={150} y={45} />
      <CheckIcon x={22} y={115} size={36} />
      
      <Circle cx={48} cy={55} r={4} fill={BlueprintColors.cyan} opacity={0.9} />
      <Circle cx={158} cy={105} r={3} fill={BlueprintColors.cyan} opacity={0.7} />
      <Circle cx={42} cy={160} r={3} fill={BlueprintColors.frost} opacity={0.8} />
      <Circle cx={165} cy={155} r={2} fill={BlueprintColors.azure} opacity={0.6} />
    </Svg>
  );
}

function ReceiveIllustration() {
  return (
    <Svg width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} viewBox="0 0 200 200">
      <PersonIcon x={5} y={45} color={BlueprintColors.frost} scale={0.9} />
      
      <MoneyIcon x={52} y={72} size={26} />
      
      <FlowArrow x1={82} y1={85} x2={118} y2={85} color={BlueprintColors.cyan} />
      
      <PhoneOutline x={120} y={25} scale={1}>
        <QRCode x={15} y={28} size={50} />
        <MoneyIcon x={28} y={90} size={24} glowing={true} />
      </PhoneOutline>
      
      <Line x1={55} y1={55} x2={132} y2={45} stroke={BlueprintColors.cyan} strokeWidth={1.5} strokeDasharray="4,4" opacity={0.5} />
      <Line x1={55} y1={105} x2={132} y2={105} stroke={BlueprintColors.cyan} strokeWidth={1.5} strokeDasharray="4,4" opacity={0.5} />
      
      <Circle cx={95} cy={75} r={3} fill={BlueprintColors.cyan} opacity={0.8} />
      <Circle cx={105} cy={95} r={2} fill={BlueprintColors.cyan} opacity={0.6} />
    </Svg>
  );
}

function SendIllustration() {
  return (
    <Svg width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} viewBox="0 0 200 200">
      <PhoneOutline x={15} y={25} scale={1}>
        <Rect x={12} y={42} width={56} height={34} rx={8} fill={BlueprintColors.azure} opacity={0.9} />
        <Path d="M28 59 L52 59 M46 53 L52 59 L46 65" stroke={BlueprintColors.paper} strokeWidth={2.5} strokeLinecap="round" fill="none" />
        <MoneyIcon x={28} y={88} size={24} />
      </PhoneOutline>
      
      <G transform="translate(38, 12)">
        <Circle cx={18} cy={18} r={15} fill={`${BlueprintColors.cyan}30`} stroke={BlueprintColors.cyan} strokeWidth={1.5} />
        <Circle cx={18} cy={18} r={8} fill={BlueprintColors.cyan} opacity={0.6} />
      </G>
      
      <FlowArrow x1={100} y1={88} x2={138} y2={88} color={BlueprintColors.cyan} />
      
      <MoneyIcon x={108} y={75} size={26} glowing={true} />
      
      <PersonIcon x={150} y={45} color={BlueprintColors.frost} scale={0.9} />
      
      <G transform="translate(152, 132)">
        <QRCode x={0} y={0} size={35} />
      </G>
    </Svg>
  );
}

function KeepSafeIllustration() {
  return (
    <Svg width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} viewBox="0 0 200 200">
      <PhoneOutline x={15} y={45} scale={0.85}>
        <MoneyIcon x={20} y={35} size={32} glowing={true} />
      </PhoneOutline>
      
      <FlowArrow x1={88} y1={95} x2={115} y2={70} color={BlueprintColors.frost} />
      
      <CloudIcon x={105} y={18} />
      <ShieldIcon x={140} y={38} size={45} />
      
      <RecoveryCard x={35} y={150} />
      
      <Circle cx={185} cy={55} r={4} fill={BlueprintColors.cyan} opacity={0.9} />
      <Circle cx={20} cy={35} r={3} fill={BlueprintColors.frost} opacity={0.7} />
      <Circle cx={180} cy={145} r={2} fill={BlueprintColors.azure} opacity={0.6} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: ILLUSTRATION_SIZE,
    height: ILLUSTRATION_SIZE,
  },
});
