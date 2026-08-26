import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { haptic } from "@/lib/haptics";

export function VideoRow({ title, subtitle, thumbnailUrl, onPress, locked = false, progress }: { title: string; subtitle: string; thumbnailUrl: string; onPress: () => void; locked?: boolean; progress?: number }) {
  return <Pressable onPress={() => { haptic.light(); onPress(); }} disabled={locked} style={({ pressed }) => [styles.row, locked && styles.locked, pressed && !locked && styles.pressed]}>
    <Image source={{ uri: thumbnailUrl }} style={styles.thumbnail} />
    <View style={styles.copy}>
      <Text style={styles.title} numberOfLines={2}>{title}</Text>
      <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
      {typeof progress === "number" ? <View style={styles.track}><View style={[styles.fill, { width: `${Math.min(100, Math.max(0, progress))}%` }]} /></View> : null}
    </View>
    <View style={[styles.action, locked && styles.actionLocked]}><IconSymbol name={locked ? "lock.fill" : "play.fill"} size={17} color={locked ? "#667085" : "#4057D7"} /></View>
  </Pressable>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12, paddingVertical: 11, alignItems: "center" },
  locked: { opacity: 0.6 },
  pressed: { opacity: 0.64 },
  thumbnail: { width: 72, height: 53, borderRadius: 10, backgroundColor: "#E7E9EE" },
  copy: { flex: 1, minWidth: 0 },
  title: { color: "#17212B", fontSize: 14, lineHeight: 19, fontWeight: "700" },
  subtitle: { color: "#667085", fontSize: 12, lineHeight: 17, marginTop: 3 },
  track: { height: 4, backgroundColor: "#E7E9EE", borderRadius: 10, overflow: "hidden", marginTop: 8 },
  fill: { height: "100%", backgroundColor: "#4057D7", borderRadius: 10 },
  action: { height: 34, width: 34, borderRadius: 17, backgroundColor: "#E9EDFF", justifyContent: "center", alignItems: "center" },
  actionLocked: { backgroundColor: "#EEF0F4" },
});
