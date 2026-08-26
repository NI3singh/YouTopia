import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { EmptyState, Pill, PrimaryButton, focusStyles } from "@/components/focusreel/ui";
import { YoutopiaMark } from "@/components/youtopia-brand";
import { useFocusReel } from "@/lib/focusreel/context";
import { parseYouTubeLink } from "@/lib/youtopia/link-intake";
import type { PoolType } from "@/lib/focusreel/types";

export default function AddByLinkScreen() {
  const { addManualSource } = useFocusReel();
  const [value, setValue] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pool, setPool] = useState<PoolType>("LEARNING");
  const parsed = useMemo(() => parseYouTubeLink(value), [value]);
  const submit = () => {
    setSubmitted(true);
    if (!parsed) return;
  };
  const save = () => {
    if (!parsed) return;
    addManualSource(parsed, pool);
    Alert.alert("Added to Youtopia", parsed.kind === "video" ? `The video is now in your ${pool === "LEARNING" ? "Learning" : "Reward Curated"} pool.` : `The playlist is saved to your ${pool === "LEARNING" ? "Learning" : "Reward Curated"} sources and will import its videos when YouTube access is connected.`, [{ text: "Done", onPress: () => router.back() }]);
  };

  return <ScreenContainer edges={["top", "bottom", "left", "right"]} style={styles.safe}><ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
    <View style={styles.nav}><Pressable accessibilityLabel="Close Add by Link" onPress={() => router.back()} style={({ pressed }) => [styles.close, pressed && { opacity: 0.6 }]}><IconSymbol name="xmark" size={20} color="#17212B" /></Pressable><Pill label="MANUAL IMPORT" tone="focus" /></View>
    <View style={styles.header}><YoutopiaMark size={44} /><View style={styles.headerCopy}><Text style={focusStyles.title}>Add by Link</Text><Text style={focusStyles.subtitle}>Paste one YouTube video or playlist when you mean to add it.</Text></View></View>
    <View style={styles.inputBlock}><Text style={styles.label}>YouTube link</Text><View style={styles.inputShell}><IconSymbol name="link" size={19} color="#69707E" /><TextInput value={value} onChangeText={(next) => { setValue(next); setSubmitted(false); }} placeholder="youtube.com/watch?v=…" placeholderTextColor="#98A2B3" autoCapitalize="none" autoCorrect={false} keyboardType="url" returnKeyType="done" onSubmitEditing={submit} style={styles.input} /></View><Text style={focusStyles.small}>Supports watch, short links, playlists, and Shorts. Nothing is fetched until you confirm.</Text></View>
    <PrimaryButton label="Preview link" icon="chevron.right" disabled={!value.trim()} onPress={submit} />
    {submitted && !parsed ? <View style={styles.error}><IconSymbol name="exclamationmark.triangle.fill" size={18} color="#9D3B3B" /><Text style={styles.errorText}>That link is not a supported YouTube video or playlist URL. Check the address and try again.</Text></View> : null}
    {parsed ? <View style={[focusStyles.card, styles.previewCard]}><View style={styles.previewTop}>{parsed.kind === "video" && parsed.thumbnailUrl ? <Image source={{ uri: parsed.thumbnailUrl }} style={styles.thumbnail} /> : <View style={styles.playlistArt}><IconSymbol name="rectangle.stack.fill" size={25} color="#3E8FD6" /></View>}<View style={{ flex: 1, gap: 5 }}><Pill label={parsed.kind === "video" ? "VIDEO" : "PLAYLIST"} tone={parsed.kind === "video" ? "focus" : "reward"} /><Text style={styles.previewTitle}>{parsed.previewTitle}</Text><Text style={focusStyles.small} numberOfLines={1}>{parsed.id}</Text></View></View><Text style={focusStyles.body}>{parsed.previewDetail}</Text><View style={styles.poolBlock}><Text style={styles.label}>Save to</Text><View style={styles.poolChoices}><Pressable onPress={() => setPool("LEARNING")} style={[styles.pool, pool === "LEARNING" && styles.poolActive]}><Text style={[styles.poolText, pool === "LEARNING" && styles.poolTextActive]}>Learning</Text></Pressable><Pressable onPress={() => setPool("REWARD")} style={[styles.pool, pool === "REWARD" && styles.poolActive]}><Text style={[styles.poolText, pool === "REWARD" && styles.poolTextActive]}>Reward Curated</Text></Pressable></View></View><PrimaryButton label={parsed.kind === "video" ? "Save video" : "Save playlist source"} icon="checkmark.circle.fill" onPress={save} /></View> : !submitted ? <EmptyState icon="play.fill" title="A deliberate way to add" body="Use links for a must-watch video, a saved creator playlist, or a single reward worth keeping finite." /> : null}
  </ScrollView></ScreenContainer>;
}

const styles = StyleSheet.create({
  safe: { backgroundColor: "#F6F4EF" }, scroll: { paddingHorizontal: 20, paddingBottom: 30, gap: 18 }, nav: { paddingTop: 3, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, close: { height: 40, width: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#DEE1D8" }, header: { flexDirection: "row", gap: 13, alignItems: "center" }, headerCopy: { flex: 1, gap: 4 }, inputBlock: { gap: 7 }, label: { color: "#12161C", fontSize: 14, lineHeight: 19, fontWeight: "800" }, inputShell: { minHeight: 55, borderRadius: 15, borderWidth: 1, borderColor: "#DEE1D8", paddingHorizontal: 14, gap: 9, alignItems: "center", flexDirection: "row", backgroundColor: "#FFFFFF" }, input: { flex: 1, color: "#12161C", fontSize: 14 }, error: { borderRadius: 15, padding: 14, gap: 10, flexDirection: "row", backgroundColor: "#FDEBEC", borderWidth: 1, borderColor: "#F6CCCC" }, errorText: { flex: 1, color: "#9D3B3B", fontSize: 13, lineHeight: 18 }, previewCard: { gap: 15 }, previewTop: { flexDirection: "row", gap: 13 }, thumbnail: { height: 75, width: 105, borderRadius: 13, backgroundColor: "#DEE1D8" }, playlistArt: { height: 75, width: 82, borderRadius: 13, backgroundColor: "#EAF4FC", justifyContent: "center", alignItems: "center" }, previewTitle: { color: "#12161C", fontSize: 16, lineHeight: 21, fontWeight: "800" }, poolBlock: { gap: 8 }, poolChoices: { flexDirection: "row", padding: 4, backgroundColor: "#E8E9E6", borderRadius: 14 }, pool: { flex: 1, minHeight: 38, justifyContent: "center", alignItems: "center", paddingHorizontal: 7, borderRadius: 10 }, poolActive: { backgroundColor: "#FFFFFF" }, poolText: { color: "#69707E", fontSize: 12, fontWeight: "800" }, poolTextActive: { color: "#12161C" },
});
