import type { FocusReelState, LearningVideo, RewardConfig, RewardSource, RewardState } from "@/lib/focusreel/types";

export type LearningProgressResult = {
  state: FocusReelState;
  justCompleted: boolean;
  justGrantedCredit: boolean;
  capReached: boolean;
};

function localDateKey(isoTime: string): string {
  const date = new Date(isoTime);
  const tzOffset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 10);
}

function resetDailyCreditCounter(rewardState: RewardState, now: string): RewardState {
  const today = localDateKey(now);
  if (rewardState.lastCreditGrantedDate === today) return rewardState;
  return { ...rewardState, rewardCreditsGrantedToday: 0, lastCreditGrantedDate: today };
}

function completeMilestone(rewardState: RewardState, config: RewardConfig, now: string): { rewardState: RewardState; granted: boolean; capReached: boolean } {
  const normalized = resetDailyCreditCounter(rewardState, now);
  const completedUnits = config.milestoneType === "VIDEO_COUNT"
    ? normalized.learningVideosCompletedSinceLastReward
    : normalized.learningMinutesCompletedSinceLastReward;

  if (completedUnits < config.milestoneThreshold) {
    return { rewardState: normalized, granted: false, capReached: false };
  }

  if (normalized.rewardCreditsGrantedToday >= config.dailyCreditCap) {
    return { rewardState: normalized, granted: false, capReached: true };
  }

  return {
    rewardState: {
      ...normalized,
      rewardCreditsAvailable: normalized.rewardCreditsAvailable + 1,
      rewardCreditsGrantedToday: normalized.rewardCreditsGrantedToday + 1,
      learningVideosCompletedSinceLastReward: 0,
      learningMinutesCompletedSinceLastReward: 0,
      lastCreditGrantedDate: localDateKey(now),
    },
    granted: true,
    capReached: false,
  };
}

export function recordLearningProgress(
  state: FocusReelState,
  videoId: string,
  watchedSeconds: number,
  now = new Date().toISOString(),
): LearningProgressResult {
  const target = state.learningVideos.find((video) => video.id === videoId);
  if (!target) return { state, justCompleted: false, justGrantedCredit: false, capReached: false };

  const safeSeconds = Math.max(0, Math.min(Math.round(watchedSeconds), target.durationSeconds));
  const percentWatched = target.durationSeconds > 0 ? Math.min(100, Math.round((safeSeconds / target.durationSeconds) * 100)) : 0;
  const isNewCompletion = !target.isCompleted && percentWatched >= state.config.completionThresholdPercent;
  let rewardState = resetDailyCreditCounter(state.rewardState, now);

  if (isNewCompletion) {
    rewardState = {
      ...rewardState,
      learningVideosCompletedSinceLastReward: rewardState.learningVideosCompletedSinceLastReward + 1,
      learningMinutesCompletedSinceLastReward: rewardState.learningMinutesCompletedSinceLastReward + Math.max(1, Math.round(target.durationSeconds / 60)),
    };
  }

  const milestone = isNewCompletion
    ? completeMilestone(rewardState, state.config, now)
    : { rewardState, granted: false, capReached: false };

  const learningVideos = state.learningVideos.map((video): LearningVideo => video.id !== videoId
    ? video
    : {
        ...video,
        watchedSeconds: safeSeconds,
        percentWatched,
        isCompleted: video.isCompleted || isNewCompletion,
        completedAt: video.isCompleted ? video.completedAt : isNewCompletion ? now : null,
      });

  return {
    state: { ...state, learningVideos, rewardState: milestone.rewardState },
    justCompleted: isNewCompletion,
    justGrantedCredit: milestone.granted,
    capReached: milestone.capReached,
  };
}

export function spendRewardCredit(
  state: FocusReelState,
  input: { videoId: string; title: string; source: RewardSource },
  now = new Date().toISOString(),
): FocusReelState {
  if (state.rewardState.rewardCreditsAvailable < 1) return state;
  return {
    ...state,
    rewardState: { ...resetDailyCreditCounter(state.rewardState, now), rewardCreditsAvailable: state.rewardState.rewardCreditsAvailable - 1 },
    rewardLogs: [
      {
        id: `${input.videoId}-${now}`,
        videoId: input.videoId,
        title: input.title,
        source: input.source,
        watchedAt: now,
        creditsSpent: 1,
      },
      ...state.rewardLogs,
    ],
  };
}

export function milestoneSummary(state: FocusReelState): { current: number; target: number; unit: string; percentage: number; dailyCapReached: boolean } {
  const isVideoCount = state.config.milestoneType === "VIDEO_COUNT";
  const current = isVideoCount
    ? state.rewardState.learningVideosCompletedSinceLastReward
    : state.rewardState.learningMinutesCompletedSinceLastReward;
  const target = state.config.milestoneThreshold;
  return {
    current: Math.min(current, target),
    target,
    unit: isVideoCount ? "videos" : "minutes",
    percentage: Math.min(100, (current / target) * 100),
    dailyCapReached: state.rewardState.rewardCreditsGrantedToday >= state.config.dailyCreditCap,
  };
}
