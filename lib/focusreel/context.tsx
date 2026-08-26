import { createContext, type PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { recordLearningProgress, spendRewardCredit } from "@/lib/focusreel/engine";
import { loadFocusReelState, persistFocusReelState } from "@/lib/focusreel/storage";
import { EMPTY_FOCUSREEL_STATE, type ConnectionStatus, type FocusReelState, type LearningVideo, type Playlist, type RewardConfig, type RewardPlaylistVideo, type RewardSource, type SubscriptionFeedItem } from "@/lib/focusreel/types";
import { PREVIEW_LEARNING_VIDEOS, PREVIEW_PLAYLISTS, PREVIEW_REWARD_VIDEOS } from "@/lib/focusreel/preview";
import type { ParsedYouTubeLink } from "@/lib/youtopia/link-intake";

type FocusReelContextValue = {
  state: FocusReelState;
  hydrated: boolean;
  updateConfiguration: (config: Partial<RewardConfig>) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  completeOnboarding: () => void;
  setPlaylists: (playlists: Playlist[]) => void;
  importPlaylistItems: (learningVideos: LearningVideo[], rewardVideos: RewardPlaylistVideo[], syncedAt?: string) => void;
  setSubscriptionItems: (items: SubscriptionFeedItem[]) => void;
  recordProgress: (videoId: string, watchedSeconds: number) => { justCompleted: boolean; justGrantedCredit: boolean; capReached: boolean };
  spendCredit: (videoId: string, title: string, source: RewardSource) => boolean;
  setFirestoreSynced: () => void;
  startGuidedPreview: () => void;
  addManualSource: (source: ParsedYouTubeLink, poolType: "LEARNING" | "REWARD") => void;
  signOut: () => void;
};

const FocusReelContext = createContext<FocusReelContextValue | null>(null);

export function FocusReelProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<FocusReelState>(EMPTY_FOCUSREEL_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    loadFocusReelState().then((savedState) => {
      setState(savedState);
      setHydrated(true);
    });
  }, []);

  const commit = useCallback((next: FocusReelState) => {
    setState(next);
    void persistFocusReelState(next);
  }, []);

  const value = useMemo<FocusReelContextValue>(() => ({
    state,
    hydrated,
    updateConfiguration: (config) => commit({ ...state, config: { ...state.config, ...config } }),
    setConnectionStatus: (connectionStatus) => commit({ ...state, connectionStatus }),
    completeOnboarding: () => commit({ ...state, onboardingComplete: true }),
    setPlaylists: (playlists) => commit({ ...state, playlists }),
    importPlaylistItems: (learningVideos, rewardVideos, syncedAt = new Date().toISOString()) => commit({
      ...state,
      learningVideos,
      rewardVideos,
      playlists: state.playlists.map((playlist) => ({ ...playlist, lastSyncedAt: syncedAt })),
    }),
    setSubscriptionItems: (subscriptionItems) => commit({ ...state, subscriptionItems }),
    recordProgress: (videoId, watchedSeconds) => {
      const result = recordLearningProgress(state, videoId, watchedSeconds);
      commit(result.state);
      return result;
    },
    spendCredit: (videoId, title, source) => {
      if (state.rewardState.rewardCreditsAvailable < 1) return false;
      commit(spendRewardCredit(state, { videoId, title, source }));
      return true;
    },
    setFirestoreSynced: () => commit({ ...state, lastFirestoreSyncAt: new Date().toISOString() }),
    startGuidedPreview: () => commit({ ...state, onboardingComplete: true, playlists: PREVIEW_PLAYLISTS, learningVideos: PREVIEW_LEARNING_VIDEOS, rewardVideos: PREVIEW_REWARD_VIDEOS }),
    addManualSource: (source, poolType) => {
      const now = new Date().toISOString();
      const manualSourceId = `manual:${source.id}`;
      const playlist = source.kind === "playlist" ? { id: source.id, title: `Manual playlist · ${source.id}`, poolType, lastSyncedAt: null } : null;
      if (source.kind === "playlist") {
        const exists = state.playlists.some((item) => item.id === source.id && item.poolType === poolType);
        commit({ ...state, onboardingComplete: true, playlists: exists ? state.playlists : [...state.playlists, playlist!] });
        return;
      }
      if (poolType === "LEARNING") {
        const exists = state.learningVideos.some((item) => item.id === source.id);
        const learningVideo = { id: source.id, title: `Manual video · ${source.id}`, thumbnailUrl: source.thumbnailUrl, durationSeconds: 0, sourcePlaylistId: manualSourceId, watchedSeconds: 0, percentWatched: 0, isCompleted: false, completedAt: null, addedAt: now };
        commit({ ...state, onboardingComplete: true, learningVideos: exists ? state.learningVideos : [...state.learningVideos, learningVideo] });
        return;
      }
      const exists = state.rewardVideos.some((item) => item.id === source.id);
      const rewardVideo = { id: source.id, title: `Manual video · ${source.id}`, thumbnailUrl: source.thumbnailUrl, durationSeconds: 0, sourcePlaylistId: manualSourceId, addedAt: now };
      commit({ ...state, onboardingComplete: true, rewardVideos: exists ? state.rewardVideos : [...state.rewardVideos, rewardVideo] });
    },
    signOut: () => commit({ ...EMPTY_FOCUSREEL_STATE }),
  }), [commit, hydrated, state]);

  return <FocusReelContext.Provider value={value}>{children}</FocusReelContext.Provider>;
}

export function useFocusReel(): FocusReelContextValue {
  const value = useContext(FocusReelContext);
  if (!value) throw new Error("useFocusReel must be used within FocusReelProvider");
  return value;
}
