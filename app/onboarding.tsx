import { router } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Pill, PrimaryButton, focusStyles } from "@/components/focusreel/ui";
import { useFocusReel } from "@/lib/focusreel/context";
import { YoutopiaMark, YoutopiaWordmark } from "@/components/youtopia-brand";

export default function OnboardingScreen() {
  const { setConnectionStatus } = useFocusReel();
  const continueToSetup = () => {
    setConnectionStatus("needs_configuration");
    router.replace("/playlist-setup");
  };

  return <ScreenContainer edges={["top", "bottom", "left", "right"]} style={styles.safe}><View style={styles.page}>
    <View style={styles.top}><YoutopiaWordmark /><Text style={styles.title}>Learn first.{"\n"}Scroll later.</Text><Text style={styles.copy}>Create a smaller YouTube habit: complete intentional learning, then unlock one deliberate reward.</Text></View>
    <View style={styles.art}><View style={styles.ringOne} /><View style={styles.ringTwo} /><View style={styles.playOrb}><Text style={styles.playGlyph}>▶</Text></View><View style={styles.checkOrb}><Text style={styles.checkGlyph}>✓</Text></View></View>
    <View style={styles.steps}><Step number="1" text="Connect Google and approve read-only YouTube access." /><Step number="2" text="Choose one Learning playlist and one Reward playlist." /><Step number="3" text="Earn a credit by finishing the milestone you choose." /></View>
    <View style={styles.bottom}><PrimaryButton label="Connect Google to begin" icon="chevron.right" onPress={continueToSetup} /><Pressable onPress={() => router.back()} style={({ pressed }) => [styles.later, pressed && { opacity: 0.6 }]}><Text style={styles.laterText}>I’ll set this up later</Text></Pressable></View>
  </View></ScreenContainer>;
}

function Step({ number, text }: { number: string; text: string }) { return <View style={styles.step}><View style={styles.stepNumber}><Text style={styles.stepNumberText}>{number}</Text></View><Text style={styles.stepText}>{text}</Text></View>; }

const styles = StyleSheet.create({
  safe: { backgroundColor: "#F8F7F3" }, page: { flex: 1, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 4, justifyContent: "space-between" }, top: { gap: 12 }, title: { color: "#17212B", fontSize: 38, lineHeight: 43, fontWeight: "900", letterSpacing: -1.3, marginTop: 3 }, copy: { color: "#667085", fontSize: 16, lineHeight: 23, maxWidth: 320 }, art: { height: 205, marginHorizontal: 10, position: "relative", alignItems: "center", justifyContent: "center" }, ringOne: { position: "absolute", width: 186, height: 186, borderRadius: 93, backgroundColor: "#E9EDFF" }, ringTwo: { position: "absolute", width: 138, height: 138, borderRadius: 69, backgroundColor: "#D7DDFE" }, playOrb: { width: 89, height: 89, borderRadius: 45, backgroundColor: "#4057D7", alignItems: "center", justifyContent: "center", shadowColor: "#4057D7", shadowOpacity: 0.28, shadowRadius: 22, shadowOffset: { width: 0, height: 10 }, elevation: 5 }, playGlyph: { color: "#FFFFFF", fontSize: 31, marginLeft: 5 }, checkOrb: { position: "absolute", width: 44, height: 44, borderRadius: 22, backgroundColor: "#2E8B74", right: 31, bottom: 18, justifyContent: "center", alignItems: "center", borderWidth: 4, borderColor: "#F8F7F3" }, checkGlyph: { color: "#FFFFFF", fontSize: 22, fontWeight: "900" }, steps: { gap: 13 }, step: { flexDirection: "row", alignItems: "flex-start", gap: 12 }, stepNumber: { width: 23, height: 23, borderRadius: 12, backgroundColor: "#E9EDFF", alignItems: "center", justifyContent: "center", marginTop: 1 }, stepNumberText: { color: "#4057D7", fontSize: 12, fontWeight: "900" }, stepText: { flex: 1, color: "#485467", fontSize: 14, lineHeight: 20 }, bottom: { gap: 12, paddingTop: 10 }, later: { minHeight: 40, alignItems: "center", justifyContent: "center" }, laterText: { color: "#667085", fontSize: 14, fontWeight: "700" },
});
