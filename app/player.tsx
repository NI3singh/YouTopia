import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Pill, PrimaryButton, ProgressTrack, focusStyles } from "@/components/focusreel/ui";
import { useFocusReel } from "@/lib/focusreel/context";
import type { RewardSource } from "@/lib/focusreel/types";
import { haptic } from "@/lib/haptics";

type PlayerMessage = { type: "progress"; currentTime: number; duration: number } | { type: "state"; state: number };

function createPlayerHtml(videoId: string) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,#player{margin:0;width:100%;height:100%;background:#000;overflow:hidden}</style></head><body><div id="player"></div><script src="https://www.youtube.com/iframe_api"></script><script>let player,lastSent=0;function send(value){window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(value));}function onYouTubeIframeAPIReady(){player=new YT.Player('player',{videoId:'${videoId}',playerVars:{autoplay:0,rel:0,playsinline:1,fs:1,modestbranding:1},events:{onStateChange:e=>send({type:'state',state:e.data})}});setInterval(()=>{if(!player||!player.getDuration)return;const now=Date.now();if(now-lastSent<4800)return;lastSent=now;send({type:'progress',currentTime:player.getCurrentTime()||0,duration:player.getDuration()||0});},1000);}</script></body></html>`;
}

export default function PlayerScreen() {
  const params = useLocalSearchParams<{ videoId: string; mode: "learning" | "reward"; source?: RewardSource }>();
  const { state, recordProgress, spendCredit } = useFocusReel();
  const [earned, setEarned] = useState(false);
  const [spent, setSpent] = useState(false);
  const creditHandled = useRef(false);
  const learningVideo = state.learningVideos.find((item) => item.id === params.videoId);
  const rewardVideo = state.rewardVideos.find((item) => item.id === params.videoId) ?? state.subscriptionItems.find((item) => item.videoId === params.videoId) ?? null;
  const video = params.mode === "learning" ? learningVideo : rewardVideo;
  const videoTitle = video ? video.title : "Selected video";
  const isLearning = params.mode === "learning";
  const source = params.source ?? "CURATED_PLAYLIST";
  const html = useMemo(() => createPlayerHtml(params.videoId ?? ""), [params.videoId]);
  const watchUrl = `https://www.youtube.com/embed/${params.videoId}?rel=0&autoplay=0&playsinline=1`;

  useEffect(() => {
    if (isLearning || creditHandled.current || !params.videoId) return;
    creditHandled.current = true;
    const succeeded = spendCredit(params.videoId, videoTitle, source);
    setSpent(succeeded);
    if (succeeded) haptic.success();
    if (!succeeded) Alert.alert("Reward locked", "Earn a reward credit before starting another reward video.", [{ text: "Back", onPress: () => router.back() }]);
  }, [isLearning, params.videoId, source, spendCredit, videoTitle]);

  const handleProgress = (currentTime: number, duration: number) => {
    if (!isLearning || !params.videoId || duration <= 0) return;
    const result = recordProgress(params.videoId, currentTime);
    if (result.justCompleted) {
      setEarned(result.justGrantedCredit);
      haptic.success();
    }
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const message = JSON.parse(event.nativeEvent.data) as PlayerMessage;
      if (message.type === "progress") handleProgress(message.currentTime, message.duration);
    } catch { /* Ignore malformed player messages. */ }
  };

  if (!video) return <ScreenContainer edges={["top", "bottom", "left", "right"]}><View style={styles.fallback}><Text style={focusStyles.title}>Video not found</Text><Text style={focusStyles.subtitle}>Return to your playlist and select a video again.</Text><PrimaryButton label="Go back" icon="arrow.left" onPress={() => router.back()} /></View></ScreenContainer>;
  const percent = learningVideo?.percentWatched ?? 0;

  return <ScreenContainer edges={["top", "bottom", "left", "right"]} style={styles.safe}><ScrollView contentContainerStyle={styles.scroll}>
    <View style={styles.nav}><Pressable accessibilityLabel="Close player" onPress={() => router.back()} style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}><IconSymbol name="xmark" size={20} color="#17212B" /></Pressable><Pill label={isLearning ? "LEARNING SESSION" : "REWARD SESSION"} tone={isLearning ? "focus" : "reward"} /></View>
    <View style={styles.playerShell}>{Platform.OS === "web" ? <View style={styles.webPlayer}><IconSymbol name="play.circle.fill" size={52} color="#FFFFFF" /><Text style={styles.webPlayerText}>The embedded YouTube player opens on Android.</Text><Pressable onPress={() => Linking.openURL(watchUrl)} style={({ pressed }) => [styles.openYoutube, pressed && { opacity: 0.8 }]}><Text style={styles.openYoutubeText}>Open player preview</Text></Pressable></View> : <WebView javaScriptEnabled domStorageEnabled allowsFullscreenVideo mediaPlaybackRequiresUserAction source={{ html }} onMessage={handleMessage} style={styles.webview} />}</View>
    <View style={styles.copyBlock}><Text style={styles.videoTitle}>{videoTitle}</Text><Text style={focusStyles.subtitle}>{isLearning ? "Only verified IFrame player progress counts toward a milestone." : spent ? "One credit was spent as this reward session began." : "A credit is required to start a reward session."}</Text></View>
    {isLearning ? <View style={[focusStyles.card, styles.progressCard]}><View style={styles.progressHead}><Text style={styles.progressLabel}>Recorded progress</Text><Text style={styles.progressPercent}>{percent}%</Text></View><ProgressTrack value={percent} /><Text style={focusStyles.small}>A learning video is completed once it reaches your {state.config.completionThresholdPercent}% threshold. Related suggestions and autoplay are disabled where the YouTube embed permits.</Text>{state.connectionStatus !== "connected" && learningVideo ? <PrimaryButton label="Complete guided-preview session" icon="checkmark.circle.fill" onPress={() => handleProgress(learningVideo.durationSeconds, learningVideo.durationSeconds)} /> : null}</View> : <View style={[focusStyles.card, styles.progressCard]}><Text style={styles.progressLabel}>Intentional stop point</Text><Text style={focusStyles.body}>This reward session does not autoplay another video. When you are done, close this screen and return to your focus plan.</Text><PrimaryButton label="Finish reward session" icon="checkmark.circle.fill" tone="reward" onPress={() => router.back()} /></View>}
    {earned ? <View style={styles.earned}><IconSymbol name="gift.fill" size={19} color="#A76209" /><View style={{ flex: 1 }}><Text style={styles.earnedTitle}>Reward credit earned</Text><Text style={styles.earnedBody}>Your next intentional break is ready in the Reward Menu.</Text></View></View> : null}
  </ScrollView></ScreenContainer>;
}

const styles = StyleSheet.create({
  safe: { backgroundColor: "#F8F7F3" }, scroll: { paddingHorizontal: 20, paddingBottom: 28, gap: 18 }, nav: { paddingTop: 3, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, back: { height: 40, width: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E7E9EE" }, playerShell: { height: 230, backgroundColor: "#17212B", overflow: "hidden", borderRadius: 20 }, webview: { flex: 1 }, webPlayer: { flex: 1, alignItems: "center", justifyContent: "center", gap: 13, paddingHorizontal: 34 }, webPlayerText: { color: "#D0D5DD", fontSize: 14, lineHeight: 20, textAlign: "center" }, openYoutube: { borderRadius: 99, backgroundColor: "#FFFFFF", paddingHorizontal: 15, paddingVertical: 9 }, openYoutubeText: { color: "#17212B", fontSize: 13, fontWeight: "800" }, copyBlock: { gap: 7 }, videoTitle: { color: "#17212B", fontSize: 22, lineHeight: 29, fontWeight: "900", letterSpacing: -0.35 }, progressCard: { gap: 13 }, progressHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, progressLabel: { color: "#17212B", fontSize: 15, fontWeight: "800" }, progressPercent: { color: "#4057D7", fontSize: 15, fontWeight: "900" }, earned: { flexDirection: "row", gap: 11, padding: 15, borderRadius: 17, backgroundColor: "#FFF2D7", borderWidth: 1, borderColor: "#F1D296" }, earnedTitle: { color: "#8A5100", fontSize: 14, lineHeight: 19, fontWeight: "900" }, earnedBody: { color: "#8A5100", fontSize: 13, lineHeight: 18, marginTop: 1 }, fallback: { flex: 1, padding: 24, justifyContent: "center", gap: 14 },
});
