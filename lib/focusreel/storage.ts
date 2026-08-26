import AsyncStorage from "@react-native-async-storage/async-storage";
import { EMPTY_FOCUSREEL_STATE, type FocusReelState } from "@/lib/focusreel/types";

const FOCUSREEL_STATE_KEY = "focusreel.state.v1";

export async function loadFocusReelState(): Promise<FocusReelState> {
  const raw = await AsyncStorage.getItem(FOCUSREEL_STATE_KEY);
  if (!raw) return EMPTY_FOCUSREEL_STATE;
  try {
    const stored = JSON.parse(raw) as Partial<FocusReelState>;
    return {
      ...EMPTY_FOCUSREEL_STATE,
      ...stored,
      config: { ...EMPTY_FOCUSREEL_STATE.config, ...stored.config },
      rewardState: { ...EMPTY_FOCUSREEL_STATE.rewardState, ...stored.rewardState },
      playlists: stored.playlists ?? [],
      learningVideos: stored.learningVideos ?? [],
      rewardVideos: stored.rewardVideos ?? [],
      subscriptionItems: stored.subscriptionItems ?? [],
      rewardLogs: stored.rewardLogs ?? [],
    };
  } catch {
    return EMPTY_FOCUSREEL_STATE;
  }
}

export async function persistFocusReelState(state: FocusReelState): Promise<void> {
  await AsyncStorage.setItem(FOCUSREEL_STATE_KEY, JSON.stringify(state));
}
