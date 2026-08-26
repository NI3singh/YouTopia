import { router } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Pill, PrimaryButton, focusStyles } from "@/components/focusreel/ui";
import { useFocusReel } from "@/lib/focusreel/context";
import { PREVIEW_LEARNING_VIDEOS, PREVIEW_PLAYLISTS, PREVIEW_REWARD_VIDEOS } from "@/lib/focusreel/preview";

export default function PlaylistSetupScreen() {
  const { state, completeOnboarding, importPlaylistItems, setConnectionStatus, setPlaylists } = useFocusReel();
  const connected = state.connectionStatus === "connected";
  const startPreview = () => {
    setPlaylists(PREVIEW_PLAYLISTS);
    importPlaylistItems(PREVIEW_LEARNING_VIDEOS, PREVIEW_REWARD_VIDEOS);
    completeOnboarding();
    router.replace("/");
  };
  const finishConnectedSetup = () => {
    if (!connected) { Alert.alert("Connection required", "Add your Firebase and Google OAuth configuration before importing your playlists. You can still preview the habit loop below."); return; }
    completeOnboarding();
    router.replace("/");
  };

  return <ScreenContainer edges={["top", "bottom", "left", "right"]} className="flex-1"><ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
    <View style={styles.header}><Pressable accessibilityLabel="Close playlist setup" onPress={() => router.back()} style={({ pressed }) => [styles.close, pressed && { opacity: 0.6 }]}><IconSymbol name="xmark" size={20} color="#17212B" /></Pressable><Pill label="STEP 2 OF 2" tone="focus" /><Text style={focusStyles.title}>Choose your two lanes.</Text><Text style={focusStyles.subtitle}>Learning stays intentional. Rewards stay curated. You can change either playlist later.</Text></View>
    <PlaylistField label="Learning playlist" helper="Videos you want to complete with purpose." value={state.playlists.find((item) => item.poolType === "LEARNING")?.title ?? "No playlist selected"} locked={!connected} />
    <PlaylistField label="Reward playlist" helper="A finite set of videos worth unlocking." value={state.playlists.find((item) => item.poolType === "REWARD")?.title ?? "No playlist selected"} locked={!connected} />
    <PrimaryButton label={connected ? "Import selected playlists" : "Connect to import playlists"} icon="arrow.clockwise" onPress={finishConnectedSetup} />
    <View style={styles.note}><IconSymbol name="info.circle" size={18} color="#4057D7" /><Text style={styles.noteText}>The app uses read-only YouTube access. It never downloads video or changes your YouTube account.</Text></View>
    <View style={styles.previewCard}><View style={styles.previewTop}><Pill label="GUIDED PREVIEW" tone="reward" /><Text style={styles.previewTitle}>Try the habit loop first</Text><Text style={focusStyles.body}>Explore the dashboard, completion rule, and reward gate with a self-contained practice library. It is clearly separate from your YouTube account.</Text></View><PrimaryButton label="Start guided preview" icon="play.fill" tone="reward" onPress={startPreview} /></View>
  </ScrollView></ScreenContainer>;
}

function PlaylistField({ label, helper, value, locked }: { label: string; helper: string; value: string; locked: boolean }) { return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><Text style={styles.fieldHelp}>{helper}</Text><View style={[styles.inputShell, locked && styles.inputLocked]}><TextInput editable={false} value={value} style={styles.input} placeholder="Available after connection" placeholderTextColor="#98A2B3" /><IconSymbol name={locked ? "lock.fill" : "chevron.right"} size={20} color="#667085" /></View></View>; }

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingBottom: 30, gap: 20 }, header: { paddingTop: 4, gap: 9 }, close: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E7E9EE", marginBottom: 2 }, field: { gap: 5 }, fieldLabel: { color: "#17212B", fontSize: 15, fontWeight: "800" }, fieldHelp: { color: "#667085", fontSize: 13, lineHeight: 18 }, inputShell: { height: 55, borderRadius: 15, paddingHorizontal: 14, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E7E9EE", flexDirection: "row", alignItems: "center", gap: 8, marginTop: 5 }, inputLocked: { backgroundColor: "#F1F2F5" }, input: { flex: 1, color: "#17212B", fontSize: 14, fontWeight: "600" }, note: { flexDirection: "row", gap: 10, padding: 14, borderRadius: 16, backgroundColor: "#E9EDFF" }, noteText: { flex: 1, color: "#334A9C", fontSize: 13, lineHeight: 18 }, previewCard: { borderRadius: 22, padding: 18, gap: 18, backgroundColor: "#FFF7E8", borderWidth: 1, borderColor: "#F1D296" }, previewTop: { gap: 8 }, previewTitle: { color: "#17212B", fontSize: 19, lineHeight: 24, fontWeight: "800" },
});
