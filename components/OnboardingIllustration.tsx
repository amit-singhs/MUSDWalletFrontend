import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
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

const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function OnboardingIllustration({ type }: IllustrationProps) {
  const reducedMotion = useReducedMotion();
  
  // Animation values
  const pulse = useSharedValue(1);
  const glow = useSharedValue(0.3);
  const flow = useSharedValue(0);
  const bounce = useSharedValue(0);
  
  useEffect(() => {
    if (!reducedMotion) {
      // Pulsing effect
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      
      // Glowing effect
      glow.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1500 }),
          withTiming(0.3, { duration: 1500 })
        ),
        -1,
        true
      );
      
      // Flow effect for arrows
      flow.value = withRepeat(
        withTiming(1, { duration: 2000, easing: Easing.linear }),
        -1,
        false
      );
      
      // Gentle bounce
      bounce.value = withRepeat(
        withSequence(
          withTiming(-8, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    }
  }, [reducedMotion]);
  
  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));
  
  const bounceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounce.value }],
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
    <Animated.View style={[styles.container, bounceStyle]}>
      {renderIllustration()}
    </Animated.View>
  );
}

// Phone outline component used across illustrations
function PhoneOutline({ x = 0, y = 0, scale = 1, children }: { x?: number; y?: number; scale?: number; children?: React.ReactNode }) {
  return (
    <G transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Phone body */}
      <Rect
        x={0}
        y={0}
        width={80}
        height={140}
        rx={12}
        fill="none"
        stroke={BlueprintColors.azure}
        strokeWidth={2}
      />
      {/* Screen */}
      <Rect
        x={6}
        y={16}
        width={68}
        height={108}
        rx={4}
        fill={`${BlueprintColors.midnight}40`}
        stroke={BlueprintColors.cyan}
        strokeWidth={1}
        opacity={0.6}
      />
      {/* Home indicator */}
      <Rect
        x={28}
        y={130}
        width={24}
        height={4}
        rx={2}
        fill={BlueprintColors.frost}
        opacity={0.5}
      />
      {children}
    </G>
  );
}

// Person silhouette
function PersonIcon({ x = 0, y = 0, color = BlueprintColors.azure }: { x?: number; y?: number; color?: string }) {
  return (
    <G transform={`translate(${x}, ${y})`}>
      {/* Head */}
      <Circle cx={20} cy={12} r={10} fill="none" stroke={color} strokeWidth={2} />
      {/* Body */}
      <Path
        d="M20 24 L20 50 M20 30 L5 45 M20 30 L35 45 M20 50 L8 70 M20 50 L32 70"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </G>
  );
}

// Dollar/money icon
function MoneyIcon({ x = 0, y = 0, size = 40, glowing = false }: { x?: number; y?: number; size?: number; glowing?: boolean }) {
  return (
    <G transform={`translate(${x}, ${y})`}>
      {glowing && (
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 + 8}
          fill={`${BlueprintColors.cyan}20`}
        />
      )}
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={size / 2}
        fill={glowing ? `${BlueprintColors.cyan}40` : `${BlueprintColors.azure}30`}
        stroke={glowing ? BlueprintColors.cyan : BlueprintColors.azure}
        strokeWidth={2}
      />
      {/* Dollar sign */}
      <Path
        d={`M${size / 2} ${size * 0.2} L${size / 2} ${size * 0.8} M${size * 0.35} ${size * 0.35} Q${size * 0.35} ${size * 0.25} ${size / 2} ${size * 0.25} Q${size * 0.65} ${size * 0.25} ${size * 0.65} ${size * 0.4} Q${size * 0.65} ${size * 0.55} ${size / 2} ${size * 0.55} Q${size * 0.35} ${size * 0.55} ${size * 0.35} ${size * 0.7} Q${size * 0.35} ${size * 0.8} ${size / 2} ${size * 0.8} Q${size * 0.65} ${size * 0.8} ${size * 0.65} ${size * 0.7}`}
        stroke={glowing ? BlueprintColors.paper : BlueprintColors.frost}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </G>
  );
}

// Arrow for flow indication
function FlowArrow({ x1, y1, x2, y2, color = BlueprintColors.cyan }: { x1: number; y1: number; x2: number; y2: number; color?: string }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const arrowSize = 10;
  
  return (
    <G>
      <Line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="8,4"
      />
      {/* Arrow head */}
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

// Scene 1: Money Lives Here - Phone with glowing dollar, lock, happy elements
function MoneyLivesHereIllustration() {
  return (
    <Svg width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} viewBox="0 0 200 200">
      <Defs>
        <LinearGradient id="phoneGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={BlueprintColors.cyan} stopOpacity={0.3} />
          <Stop offset="100%" stopColor={BlueprintColors.azure} stopOpacity={0.1} />
        </LinearGradient>
      </Defs>
      
      {/* Central phone */}
      <PhoneOutline x={60} y={30} scale={1}>
        {/* Glowing money inside phone */}
        <MoneyIcon x={20} y={40} size={40} glowing={true} />
      </PhoneOutline>
      
      {/* Lock icon - security */}
      <G transform="translate(150, 50)">
        <Rect
          x={0}
          y={12}
          width={24}
          height={20}
          rx={4}
          fill={`${BlueprintColors.azure}30`}
          stroke={BlueprintColors.azure}
          strokeWidth={2}
        />
        <Path
          d="M4 12 L4 8 Q4 0 12 0 Q20 0 20 8 L20 12"
          stroke={BlueprintColors.azure}
          strokeWidth={2}
          fill="none"
        />
        <Circle cx={12} cy={22} r={3} fill={BlueprintColors.cyan} />
      </G>
      
      {/* Sparkle effects around phone */}
      <Circle cx={50} cy={60} r={3} fill={BlueprintColors.cyan} opacity={0.8} />
      <Circle cx={155} cy={100} r={2} fill={BlueprintColors.cyan} opacity={0.6} />
      <Circle cx={45} cy={140} r={2} fill={BlueprintColors.frost} opacity={0.7} />
      
      {/* Happy check/confirmation */}
      <G transform="translate(25, 110)">
        <Circle
          cx={15}
          cy={15}
          r={15}
          fill={`${BlueprintColors.cyan}20`}
          stroke={BlueprintColors.cyan}
          strokeWidth={2}
        />
        <Path
          d="M8 15 L13 20 L22 10"
          stroke={BlueprintColors.cyan}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </G>
    </Svg>
  );
}

// Scene 2: Receive - Friend sending, QR scan, phone filling
function ReceiveIllustration() {
  return (
    <Svg width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} viewBox="0 0 200 200">
      {/* Person on left (sender) */}
      <PersonIcon x={10} y={50} color={BlueprintColors.frost} />
      
      {/* Money flowing from person */}
      <MoneyIcon x={55} y={75} size={24} />
      
      {/* Arrow showing flow direction */}
      <FlowArrow x1={85} y1={85} x2={115} y2={85} color={BlueprintColors.cyan} />
      
      {/* Phone on right (receiver - you) */}
      <PhoneOutline x={120} y={30} scale={1}>
        {/* QR code pattern inside */}
        <G transform="translate(15, 30)">
          <Rect x={0} y={0} width={50} height={50} fill={`${BlueprintColors.paper}10`} rx={4} />
          {/* QR grid pattern */}
          <Rect x={5} y={5} width={10} height={10} fill={BlueprintColors.paper} />
          <Rect x={20} y={5} width={10} height={10} fill={BlueprintColors.paper} />
          <Rect x={35} y={5} width={10} height={10} fill={BlueprintColors.paper} />
          <Rect x={5} y={20} width={10} height={10} fill={BlueprintColors.paper} />
          <Rect x={35} y={20} width={10} height={10} fill={BlueprintColors.paper} />
          <Rect x={5} y={35} width={10} height={10} fill={BlueprintColors.paper} />
          <Rect x={20} y={35} width={10} height={10} fill={BlueprintColors.paper} />
        </G>
        
        {/* Incoming money glow */}
        <Circle cx={40} cy={100} r={12} fill={`${BlueprintColors.cyan}30`} />
        <MoneyIcon x={28} y={88} size={24} glowing={true} />
      </PhoneOutline>
      
      {/* Scan beam effect */}
      <Line
        x1={60}
        y1={60}
        x2={130}
        y2={50}
        stroke={BlueprintColors.cyan}
        strokeWidth={2}
        strokeDasharray="4,4"
        opacity={0.6}
      />
      <Line
        x1={60}
        y1={100}
        x2={130}
        y2={100}
        stroke={BlueprintColors.cyan}
        strokeWidth={2}
        strokeDasharray="4,4"
        opacity={0.6}
      />
    </Svg>
  );
}

// Scene 3: Send - Tap send, scan QR, money flows out
function SendIllustration() {
  return (
    <Svg width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} viewBox="0 0 200 200">
      {/* Your phone on left */}
      <PhoneOutline x={20} y={30} scale={1}>
        {/* Send button inside */}
        <Rect
          x={15}
          y={45}
          width={50}
          height={30}
          rx={6}
          fill={BlueprintColors.azure}
          opacity={0.8}
        />
        {/* Send arrow on button */}
        <Path
          d="M30 60 L50 60 M45 55 L50 60 L45 65"
          stroke={BlueprintColors.paper}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
        
        {/* Money leaving */}
        <MoneyIcon x={28} y={85} size={24} />
      </PhoneOutline>
      
      {/* Finger tap indicator */}
      <G transform="translate(40, 20)">
        <Circle cx={15} cy={15} r={12} fill={`${BlueprintColors.cyan}30`} stroke={BlueprintColors.cyan} strokeWidth={1} />
        <Circle cx={15} cy={15} r={6} fill={BlueprintColors.cyan} opacity={0.6} />
      </G>
      
      {/* Arrow showing money flow */}
      <FlowArrow x1={105} y1={90} x2={135} y2={90} color={BlueprintColors.cyan} />
      
      {/* Money in transit */}
      <MoneyIcon x={115} y={78} size={24} glowing={true} />
      
      {/* Person on right (recipient) */}
      <PersonIcon x={150} y={50} color={BlueprintColors.frost} />
      
      {/* Recipient's phone/QR */}
      <G transform="translate(155, 130)">
        <Rect
          x={0}
          y={0}
          width={30}
          height={30}
          rx={4}
          fill={`${BlueprintColors.paper}20`}
          stroke={BlueprintColors.azure}
          strokeWidth={1}
        />
        {/* Mini QR pattern */}
        <Rect x={5} y={5} width={6} height={6} fill={BlueprintColors.paper} />
        <Rect x={15} y={5} width={6} height={6} fill={BlueprintColors.paper} />
        <Rect x={5} y={15} width={6} height={6} fill={BlueprintColors.paper} />
        <Rect x={19} y={19} width={6} height={6} fill={BlueprintColors.paper} />
      </G>
    </Svg>
  );
}

// Scene 4: Keep Safe - Phone to cloud, shield, seed phrase card
function KeepSafeIllustration() {
  return (
    <Svg width={ILLUSTRATION_SIZE} height={ILLUSTRATION_SIZE} viewBox="0 0 200 200">
      {/* Phone on left */}
      <PhoneOutline x={20} y={50} scale={0.8}>
        <MoneyIcon x={20} y={35} size={30} glowing={true} />
      </PhoneOutline>
      
      {/* Arrow to backup */}
      <FlowArrow x1={90} y1={100} x2={115} y2={80} color={BlueprintColors.frost} />
      
      {/* Cloud/vault shape */}
      <G transform="translate(115, 30)">
        {/* Cloud outline */}
        <Path
          d="M20 60 Q0 60 0 45 Q0 30 20 30 Q25 15 45 15 Q65 15 70 30 Q90 30 90 50 Q90 70 70 70 L20 70 Q0 70 0 55"
          fill={`${BlueprintColors.azure}20`}
          stroke={BlueprintColors.azure}
          strokeWidth={2}
        />
        
        {/* Shield inside cloud */}
        <G transform="translate(30, 30)">
          <Path
            d="M15 0 L30 8 L30 22 Q30 35 15 40 Q0 35 0 22 L0 8 Z"
            fill={`${BlueprintColors.cyan}30`}
            stroke={BlueprintColors.cyan}
            strokeWidth={2}
          />
          {/* Checkmark in shield */}
          <Path
            d="M8 20 L13 25 L22 15"
            stroke={BlueprintColors.paper}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </G>
      </G>
      
      {/* Recovery card / seed phrase representation */}
      <G transform="translate(40, 145)">
        <Rect
          x={0}
          y={0}
          width={120}
          height={45}
          rx={6}
          fill={`${BlueprintColors.midnight}60`}
          stroke={BlueprintColors.frost}
          strokeWidth={2}
        />
        {/* Lines representing words */}
        <Line x1={10} y1={12} x2={35} y2={12} stroke={BlueprintColors.frost} strokeWidth={2} opacity={0.7} />
        <Line x1={40} y1={12} x2={65} y2={12} stroke={BlueprintColors.frost} strokeWidth={2} opacity={0.7} />
        <Line x1={70} y1={12} x2={95} y2={12} stroke={BlueprintColors.frost} strokeWidth={2} opacity={0.7} />
        <Line x1={10} y1={24} x2={35} y2={24} stroke={BlueprintColors.frost} strokeWidth={2} opacity={0.7} />
        <Line x1={40} y1={24} x2={65} y2={24} stroke={BlueprintColors.frost} strokeWidth={2} opacity={0.7} />
        <Line x1={70} y1={24} x2={95} y2={24} stroke={BlueprintColors.frost} strokeWidth={2} opacity={0.7} />
        <Line x1={10} y1={36} x2={35} y2={36} stroke={BlueprintColors.frost} strokeWidth={2} opacity={0.7} />
        <Line x1={40} y1={36} x2={65} y2={36} stroke={BlueprintColors.frost} strokeWidth={2} opacity={0.7} />
        
        {/* Key icon */}
        <G transform="translate(100, 15)">
          <Circle cx={8} cy={8} r={6} fill="none" stroke={BlueprintColors.cyan} strokeWidth={2} />
          <Line x1={14} y1={8} x2={22} y2={8} stroke={BlueprintColors.cyan} strokeWidth={2} />
          <Line x1={18} y1={8} x2={18} y2={14} stroke={BlueprintColors.cyan} strokeWidth={2} />
        </G>
      </G>
      
      {/* Sparkles */}
      <Circle cx={180} cy={60} r={3} fill={BlueprintColors.cyan} opacity={0.8} />
      <Circle cx={25} cy={40} r={2} fill={BlueprintColors.frost} opacity={0.6} />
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
