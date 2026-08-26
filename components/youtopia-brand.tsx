import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from "react-native-svg";

const AnimatedView = Animated.createAnimatedComponent(View);

export function YoutopiaMark({ size = 48, dimmed = false }: { size?: number; dimmed?: boolean }) {
  return <Svg width={size} height={size} viewBox="0 0 48 48" opacity={dimmed ? 0.42 : 1}>
    <Defs>
      <LinearGradient id="youtopia-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse"><Stop stopColor="#182437" /><Stop offset="1" stopColor="#05070A" /></LinearGradient>
      <LinearGradient id="youtopia-arc" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse"><Stop stopColor="#7FC4F2" /><Stop offset="1" stopColor="#FFDA8C" /></LinearGradient>
      <LinearGradient id="youtopia-gold" x1="18" y1="15" x2="32.5" y2="33" gradientUnits="userSpaceOnUse"><Stop stopColor="#FFDA8C" /><Stop offset="0.5" stopColor="#F0B23E" /><Stop offset="1" stopColor="#B87F1E" /></LinearGradient>
    </Defs>
    <Rect x="1.5" y="1.5" width="45" height="45" rx="12.5" fill="url(#youtopia-bg)" stroke="url(#youtopia-arc)" strokeOpacity={0.85} strokeWidth="1.5" />
    <Circle cx="24" cy="24" r="13" fill="none" stroke="#667085" strokeOpacity={0.45} strokeWidth="3" />
    <Circle cx="24" cy="24" r="13" fill="none" stroke="url(#youtopia-arc)" strokeWidth="3" strokeLinecap="round" strokeDasharray="37 45" rotation="-90" origin="24, 24" />
    <Path d="M20 15.5 L20 32.5 L32.5 24 Z" fill="url(#youtopia-gold)" stroke="url(#youtopia-gold)" strokeWidth="2.4" strokeLinejoin="round" />
    <Circle cx="28" cy="36.4" r="1.7" fill="url(#youtopia-gold)" />
  </Svg>;
}

export function YoutopiaWordmark({ size = 30, compact = false }: { size?: number; compact?: boolean }) {
  const width = compact ? 152 : 188;
  const iconSize = compact ? 31 : 40;
  const textSize = compact ? 22 : size;
  return <View style={styles.wordmark}><YoutopiaMark size={iconSize} /><Svg width={width - iconSize - 8} height={Math.max(38, textSize + 10)} viewBox="0 0 142 44"><Defs><LinearGradient id="youtopia-word-gradient" x1="55" y1="8" x2="132" y2="38" gradientUnits="userSpaceOnUse"><Stop stopColor="#3E8FD6" /><Stop offset="1" stopColor="#B87F1E" /></LinearGradient></Defs><SvgText x="1" y="32" fill="#17212B" fontSize={textSize} fontWeight="800" letterSpacing="-1">You</SvgText><SvgText x="52" y="32" fill="url(#youtopia-word-gradient)" fontSize={textSize} fontWeight="800" fontStyle="italic" letterSpacing="-1">topia</SvgText></Svg>;</View>;
}

export function YoutopiaSpinner({ size = 24, color = "#17212B" }: { size?: number; color?: string }) {
  const rotation = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.loop(Animated.timing(rotation, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true }));
    animation.start();
    return () => animation.stop();
  }, [rotation]);
  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return <AnimatedView style={[{ width: size, height: size, transform: [{ rotate: spin }] }]}><Svg width={size} height={size} viewBox="0 0 24 24"><Defs><LinearGradient id="youtopia-spinner-gradient" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><Stop stopColor="#7FC4F2" /><Stop offset="1" stopColor="#FFDA8C" /></LinearGradient></Defs><Circle cx="12" cy="12" r="9.5" stroke={color} strokeOpacity={0.22} strokeWidth="2.3" fill="none" /><Circle cx="12" cy="12" r="9.5" stroke="url(#youtopia-spinner-gradient)" strokeWidth="2.3" strokeLinecap="round" strokeDasharray="16 44" fill="none" /></Svg></AnimatedView>;
}

export function YoutopiaRewardBadge({ unlocked }: { unlocked: boolean }) {
  return <Svg width={16} height={16} viewBox="0 0 14 14"><Defs><LinearGradient id="youtopia-badge-gold" x1="3" y1="3" x2="11" y2="11" gradientUnits="userSpaceOnUse"><Stop stopColor="#FFDA8C" /><Stop offset="1" stopColor="#B87F1E" /></LinearGradient></Defs><Circle cx="7" cy="7" r="6.5" fill="#12161C" stroke={unlocked ? "#3A2E12" : "#2B3444"} strokeWidth="1" />{unlocked ? <Path d="M4.2 7.1l1.8 1.8 3.6-3.9" fill="none" stroke="url(#youtopia-badge-gold)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /> : <><Path d="M4.7 6.3V5.1a2.3 2.3 0 0 1 4.6 0v1.2" fill="none" stroke="#8890A0" strokeWidth="1.1" strokeLinecap="round" /><Rect x="4.1" y="6.1" width="5.8" height="4.6" rx="1.1" fill="#8890A0" /></>}</Svg>;
}

export function YoutopiaRewardState({ unlocked, label }: { unlocked: boolean; label: string }) {
  return <View style={[styles.rewardState, unlocked ? styles.rewardOpen : styles.rewardClosed]}><YoutopiaRewardBadge unlocked={unlocked} /><Text style={[styles.rewardText, unlocked && styles.rewardTextOpen]}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  wordmark: { flexDirection: "row", alignItems: "center", gap: 8 },
  rewardState: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: "#EEF0F4" },
  rewardOpen: { backgroundColor: "#FFF2D7" },
  rewardClosed: { backgroundColor: "#EEF0F4" },
  rewardText: { color: "#667085", fontSize: 11, lineHeight: 14, fontWeight: "800" },
  rewardTextOpen: { color: "#8A5100" },
});
