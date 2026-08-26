import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { EmptyState, Pill, PrimaryButton, SectionTitle, focusStyles } from "@/components/focusreel/ui";
import { VideoRow } from "@/components/focusreel/video-row";
import { useFocusReel } from "@/lib/focusreel/context";
import type { RewardSource } from "@/lib/focusreel/types";

type RewardTab = "curated" | "search" | "digest";

const previewSearch = [{ id: "mWRsgZuwf_8", title: "A short creative reward", subtitle: "Preview search result", thumbnailUrl: "https://i.ytimg.com/vi/mWRsgZuwf_8/hqdefault.jpg" }];

export default function RewardsScreen() {
  const { state, setSubscriptionItems } = useFocusReel();
  const [tab, setTab] = useState<RewardTab>("curated");
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);
  const unlocked = state.rewardState.rewardCreditsAvailable > 0;
  const play = (videoId: string, title: string, source: RewardSource) => {
    if (!unlocked) { Alert.alert("Reward Menu locked", "Complete your next learning milestone to earn one credit."); return; }
    router.push({ pathname: "/player" as never, params: { videoId, mode: "reward", source } });
  };
  const refreshDigest = () => {
    if (state.connectionStatus !== "connected") { Alert.alert("Connection required", "A real subscriptions digest uses your YouTube read-only permission. The guided preview does not query your account."); return; }
    setSubscriptionItems([]);
  };

  return <ScreenContainer className="flex-1"><ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
    <View style={styles.header}><View><Text style={styles.title}>Reward Menu</Text><Text style={focusStyles.subtitle}>One intentional break per credit.</Text></View><Pill label={`${state.rewardState.rewardCreditsAvailable} ${state.rewardState.rewardCreditsAvailable === 1 ? "CREDIT" : "CREDITS"}`} tone={unlocked ? "reward" : "neutral"} /></View>
    <View style={styles.gate}><IconSymbol name={unlocked ? "lock.open.fill" : "lock.fill"} size={17} color={unlocked ? "#A76209" : "#667085"} /><Text style={[styles.gateText, unlocked && styles.gateTextOpen]}>{unlocked ? "Reward access is open. Starting a video spends one credit." : "Reward access is locked until you earn a credit."}</Text></View>
    <View style={styles.tabs}>{(["curated", "search", "digest"] as RewardTab[]).map((item) => <Pressable key={item} onPress={() => setTab(item)} style={({ pressed }) => [styles.tab, tab === item && styles.tabActive, pressed && { opacity: 0.7 }]}><Text style={[styles.tabText, tab === item && styles.tabTextActive]}>{item === "curated" ? "Curated" : item === "search" ? "Search" : "Digest"}</Text></Pressable>)}</View>
    {tab === "curated" ? <Curated videos={state.rewardVideos} locked={!unlocked} onPlay={play} /> : null}
    {tab === "search" ? <Search query={query} setQuery={setQuery} searched={searched} setSearched={setSearched} locked={!unlocked} onPlay={play} /> : null}
    {tab === "digest" ? <Digest locked={!unlocked} onPlay={play} onRefresh={refreshDigest} items={state.subscriptionItems} /> : null}
  </ScrollView></ScreenContainer>;
}

function Curated({ videos, locked, onPlay }: { videos: ReturnType<typeof useFocusReel>["state"]["rewardVideos"]; locked: boolean; onPlay: (id: string, title: string, source: RewardSource) => void }) { if (!videos.length) return <EmptyState icon="gift.fill" title="No curated rewards yet" body="Choose a Reward playlist during setup, then manually import its video metadata." action={<PrimaryButton label="Choose Reward playlist" icon="chevron.right" onPress={() => router.push("/playlist-setup")} />} />; return <View style={focusStyles.card}><SectionTitle eyebrow="Reward playlist" title="Choose one" /><View style={styles.list}>{videos.map((video) => <VideoRow key={video.id} title={video.title} subtitle={`${Math.round(video.durationSeconds / 60)} min curated reward`} thumbnailUrl={video.thumbnailUrl} locked={locked} onPress={() => onPlay(video.id, video.title, "CURATED_PLAYLIST")} />)}</View></View>; }

function Search({ query, setQuery, searched, setSearched, locked, onPlay }: { query: string; setQuery: (value: string) => void; searched: boolean; setSearched: (value: boolean) => void; locked: boolean; onPlay: (id: string, title: string, source: RewardSource) => void }) { return <View style={{ gap: 15 }}><View style={styles.searchBox}><IconSymbol name="magnifyingglass" size={19} color="#667085" /><TextInput value={query} onChangeText={setQuery} placeholder="Search YouTube when you have a credit" placeholderTextColor="#98A2B3" style={styles.searchInput} returnKeyType="search" onSubmitEditing={() => setSearched(Boolean(query.trim()))} /></View><PrimaryButton label="Search YouTube" icon="magnifyingglass" disabled={locked || !query.trim()} onPress={() => setSearched(true)} />{searched ? <View style={focusStyles.card}><Text style={styles.searchDisclosure}>Guided-preview search results</Text><Text style={[focusStyles.body, { marginTop: 4 }]}>Connect your YouTube permission to make a real search request. This preview keeps account data private.</Text><View style={styles.list}>{previewSearch.map((video) => <VideoRow key={video.id} title={video.title} subtitle={video.subtitle} thumbnailUrl={video.thumbnailUrl} locked={locked} onPress={() => onPlay(video.id, video.title, "SEARCH")} />)}</View></View> : <EmptyState icon="magnifyingglass" title="Search only when you mean it" body="A search request is manual, never triggered by every keystroke, and needs an earned credit." />}</View>; }

function Digest({ locked, onPlay, onRefresh, items }: { locked: boolean; onPlay: (id: string, title: string, source: RewardSource) => void; onRefresh: () => void; items: ReturnType<typeof useFocusReel>["state"]["subscriptionItems"] }) { return <View style={{ gap: 15 }}><View style={[focusStyles.card, styles.digestIntro]}><View><Text style={styles.digestTitle}>Subscriptions Digest</Text><Text style={[focusStyles.body, { marginTop: 4 }]}>Manually collect the newest uploads from channels you follow.</Text></View><PrimaryButton label="Refresh" icon="arrow.clockwise" onPress={onRefresh} /></View>{items.length ? <View style={focusStyles.card}><View style={styles.list}>{items.map((item) => <VideoRow key={item.videoId} title={item.title} subtitle={item.channelTitle} thumbnailUrl={item.thumbnailUrl} locked={locked} onPress={() => onPlay(item.videoId, item.title, "SUBSCRIPTION_DIGEST")} />)}</View></View> : <EmptyState icon="arrow.clockwise" title="Refresh when you want a digest" body="FocusReel does not automatically poll YouTube. A manual refresh respects your quota and your attention." />}</View>; }

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 32, gap: 17 }, header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }, title: { color: "#17212B", fontSize: 27, lineHeight: 33, fontWeight: "900", letterSpacing: -0.5 }, gate: { borderRadius: 15, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: "#F1F2F5", flexDirection: "row", gap: 9, alignItems: "center" }, gateText: { flex: 1, color: "#667085", fontSize: 13, lineHeight: 18, fontWeight: "700" }, gateTextOpen: { color: "#8A5100" }, tabs: { padding: 4, backgroundColor: "#E7E9EE", borderRadius: 14, flexDirection: "row" }, tab: { flex: 1, minHeight: 38, justifyContent: "center", alignItems: "center", borderRadius: 10 }, tabActive: { backgroundColor: "#FFFFFF", shadowColor: "#17212B", shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 }, tabText: { color: "#667085", fontSize: 13, fontWeight: "800" }, tabTextActive: { color: "#17212B" }, list: { marginTop: 8 }, searchBox: { height: 55, borderRadius: 15, borderWidth: 1, borderColor: "#E7E9EE", backgroundColor: "#FFFFFF", flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 9 }, searchInput: { flex: 1, color: "#17212B", fontSize: 14 }, searchDisclosure: { color: "#A76209", fontSize: 12, fontWeight: "900", textTransform: "uppercase", letterSpacing: 0.8 }, digestIntro: { gap: 14 }, digestTitle: { color: "#17212B", fontSize: 17, lineHeight: 22, fontWeight: "800" },
});
