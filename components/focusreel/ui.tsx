import { type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { haptic } from "@/lib/haptics";

export function Pill({ label, tone = "neutral" }: { label: string; tone?: "neutral" | "focus" | "reward" | "success" }) {
  return <View style={[styles.pill, tone === "focus" && styles.pillFocus, tone === "reward" && styles.pillReward, tone === "success" && styles.pillSuccess]}><Text style={[styles.pillText, tone !== "neutral" && styles.pillTextStrong]}>{label}</Text></View>;
}

export function PrimaryButton({ label, onPress, icon, disabled = false, tone = "focus" }: { label: string; onPress: () => void; icon?: "play.fill" | "arrow.clockwise" | "chevron.right" | "checkmark.circle.fill" | "magnifyingglass" | "arrow.left"; disabled?: boolean; tone?: "focus" | "reward" }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => { haptic.light(); onPress(); }}
      style={({ pressed }) => [styles.primaryButton, tone === "reward" && styles.rewardButton, disabled && styles.disabledButton, pressed && !disabled && styles.pressedButton]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
      {icon ? <IconSymbol name={icon} size={19} color="#FFFFFF" /> : null}
    </Pressable>
  );
}

export function ProgressTrack({ value, color = "#4057D7" }: { value: number; color?: string }) {
  return <View style={styles.track}><View style={[styles.fill, { width: `${Math.max(0, Math.min(value, 100))}%`, backgroundColor: color }]} /></View>;
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return <View style={styles.sectionHeading}><View>{eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}<Text style={styles.sectionTitle}>{title}</Text></View>{action}</View>;
}

export function EmptyState({ icon, title, body, action }: { icon: "play.fill" | "lock.fill" | "arrow.clockwise" | "checkmark.circle.fill" | "gift.fill" | "magnifyingglass"; title: string; body: string; action?: ReactNode }) {
  return <View style={styles.emptyState}><View style={styles.emptyIcon}><IconSymbol name={icon} size={23} color="#4057D7" /></View><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyBody}>{body}</Text>{action ? <View style={styles.emptyAction}>{action}</View> : null}</View>;
}

export function SettingRow({ label, detail, onPress, right }: { label: string; detail: string; onPress?: () => void; right?: ReactNode }) {
  const content = <><View style={styles.settingCopy}><Text style={styles.settingLabel}>{label}</Text><Text style={styles.settingDetail}>{detail}</Text></View>{right ?? (onPress ? <IconSymbol name="chevron.right" size={20} color="#98A2B3" /> : null)}</>;
  if (!onPress) return <View style={styles.settingRow}>{content}</View>;
  return <Pressable onPress={() => { haptic.light(); onPress(); }} style={({ pressed }) => [styles.settingRow, pressed && styles.rowPressed]}>{content}</Pressable>;
}

export const focusStyles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F8F7F3" },
  scroll: { paddingHorizontal: 20, paddingBottom: 36, gap: 20 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 22, borderWidth: 1, borderColor: "#E7E9EE", padding: 18, shadowColor: "#17212B", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.035, shadowRadius: 15, elevation: 1 },
  cardMuted: { backgroundColor: "#F1F2F5" },
  divider: { height: 1, backgroundColor: "#E7E9EE" },
  title: { color: "#17212B", fontSize: 27, lineHeight: 33, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { color: "#667085", fontSize: 15, lineHeight: 22 },
  body: { color: "#667085", fontSize: 14, lineHeight: 20 },
  small: { color: "#667085", fontSize: 12, lineHeight: 17 },
  strong: { color: "#17212B", fontWeight: "700" },
});

const styles = StyleSheet.create({
  pill: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, backgroundColor: "#EEF0F4" },
  pillFocus: { backgroundColor: "#E9EDFF" },
  pillReward: { backgroundColor: "#FFF2D7" },
  pillSuccess: { backgroundColor: "#DCF3EA" },
  pillText: { color: "#667085", fontSize: 12, lineHeight: 16, fontWeight: "600" },
  pillTextStrong: { color: "#17212B" },
  primaryButton: { minHeight: 50, paddingHorizontal: 18, borderRadius: 15, backgroundColor: "#4057D7", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  rewardButton: { backgroundColor: "#D68A16" },
  disabledButton: { backgroundColor: "#A9B2C5" },
  pressedButton: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  primaryButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  track: { width: "100%", height: 8, backgroundColor: "#E7E9EE", borderRadius: 99, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 99 },
  sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", gap: 12 },
  eyebrow: { color: "#4057D7", fontSize: 11, lineHeight: 14, fontWeight: "800", letterSpacing: 1.1, textTransform: "uppercase", marginBottom: 3 },
  sectionTitle: { color: "#17212B", fontSize: 19, lineHeight: 24, fontWeight: "800", letterSpacing: -0.2 },
  emptyState: { borderRadius: 20, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E7E9EE", padding: 23, alignItems: "center" },
  emptyIcon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", backgroundColor: "#E9EDFF", marginBottom: 13 },
  emptyTitle: { color: "#17212B", fontSize: 17, lineHeight: 22, fontWeight: "800", textAlign: "center" },
  emptyBody: { color: "#667085", fontSize: 14, lineHeight: 20, textAlign: "center", marginTop: 7 },
  emptyAction: { alignSelf: "stretch", marginTop: 18 },
  settingRow: { minHeight: 70, paddingVertical: 13, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16 },
  settingCopy: { flex: 1 },
  settingLabel: { color: "#17212B", fontSize: 15, lineHeight: 20, fontWeight: "700" },
  settingDetail: { color: "#667085", fontSize: 13, lineHeight: 18, marginTop: 2 },
  rowPressed: { opacity: 0.65 },
});
