export type MilestoneType = "VIDEO_COUNT" | "WATCH_MINUTES";
export type RewardSource = "CURATED_PLAYLIST" | "SEARCH" | "SUBSCRIPTION_DIGEST";
export type PoolType = "LEARNING" | "REWARD";
export type ConnectionStatus = "not_connected" | "needs_configuration" | "connected";

export interface LearningVideo {
  id: string;
  title: string;
  thumbnailUrl: string;
  durationSeconds: number;
  sourcePlaylistId: string;
  watchedSeconds: number;
  percentWatched: number;
  isCompleted: boolean;
  completedAt: string | null;
  addedAt: string;
}

export interface RewardPlaylistVideo {
  id: string;
  title: string;
  thumbnailUrl: string;
  durationSeconds: number;
  sourcePlaylistId: string;
  addedAt: string;
}

export interface SubscriptionFeedItem {
  videoId: string;
  channelTitle: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string;
  fetchedAt: string;
}

export interface RewardWatchLog {
  id: string;
  videoId: string;
  title: string;
  source: RewardSource;
  watchedAt: string;
  creditsSpent: number;
}

export interface Playlist {
  id: string;
  title: string;
  poolType: PoolType;
  lastSyncedAt: string | null;
}

export interface RewardState {
  learningVideosCompletedSinceLastReward: number;
  learningMinutesCompletedSinceLastReward: number;
  rewardCreditsAvailable: number;
  rewardCreditsGrantedToday: number;
  lastCreditGrantedDate: string | null;
}

export interface RewardConfig {
  milestoneType: MilestoneType;
  milestoneThreshold: number;
  dailyCreditCap: number;
  completionThresholdPercent: number;
  subscriptionDigestSize: number;
}

export interface FocusReelState {
  version: 1;
  onboardingComplete: boolean;
  connectionStatus: ConnectionStatus;
  playlists: Playlist[];
  learningVideos: LearningVideo[];
  rewardVideos: RewardPlaylistVideo[];
  subscriptionItems: SubscriptionFeedItem[];
  rewardLogs: RewardWatchLog[];
  rewardState: RewardState;
  config: RewardConfig;
  lastFirestoreSyncAt: string | null;
}

export const DEFAULT_CONFIG: RewardConfig = {
  milestoneType: "VIDEO_COUNT",
  milestoneThreshold: 3,
  dailyCreditCap: 3,
  completionThresholdPercent: 90,
  subscriptionDigestSize: 15,
};

export const EMPTY_FOCUSREEL_STATE: FocusReelState = {
  version: 1,
  onboardingComplete: false,
  connectionStatus: "not_connected",
  playlists: [],
  learningVideos: [],
  rewardVideos: [],
  subscriptionItems: [],
  rewardLogs: [],
  rewardState: {
    learningVideosCompletedSinceLastReward: 0,
    learningMinutesCompletedSinceLastReward: 0,
    rewardCreditsAvailable: 0,
    rewardCreditsGrantedToday: 0,
    lastCreditGrantedDate: null,
  },
  config: DEFAULT_CONFIG,
  lastFirestoreSyncAt: null,
};
