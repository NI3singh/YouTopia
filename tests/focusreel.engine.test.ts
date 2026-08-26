import { describe, expect, it } from "vitest";
import { recordLearningProgress, spendRewardCredit } from "@/lib/focusreel/engine";
import { EMPTY_FOCUSREEL_STATE, type FocusReelState, type LearningVideo } from "@/lib/focusreel/types";

const baseTime = "2026-08-26T09:00:00.000Z";

function video(id: string): LearningVideo {
  return { id, title: `Learning ${id}`, thumbnailUrl: "", durationSeconds: 600, sourcePlaylistId: "learning", watchedSeconds: 0, percentWatched: 0, isCompleted: false, completedAt: null, addedAt: baseTime };
}

function stateWithVideos(count: number): FocusReelState {
  return { ...EMPTY_FOCUSREEL_STATE, learningVideos: Array.from({ length: count }, (_, index) => video(String(index + 1))) };
}

describe("FocusReel reward engine", () => {
  it("grants exactly one credit when the video milestone completes", () => {
    let state = stateWithVideos(3);
    state = recordLearningProgress(state, "1", 600, baseTime).state;
    state = recordLearningProgress(state, "2", 600, baseTime).state;
    const third = recordLearningProgress(state, "3", 600, baseTime);

    expect(third.justCompleted).toBe(true);
    expect(third.justGrantedCredit).toBe(true);
    expect(third.state.rewardState.rewardCreditsAvailable).toBe(1);
    expect(third.state.rewardState.learningVideosCompletedSinceLastReward).toBe(0);
  });

  it("does not count the same completed learning video twice", () => {
    const initial = { ...stateWithVideos(1), config: { ...EMPTY_FOCUSREEL_STATE.config, milestoneThreshold: 1 } };
    const first = recordLearningProgress(initial, "1", 600, baseTime);
    const second = recordLearningProgress(first.state, "1", 600, "2026-08-26T09:10:00.000Z");

    expect(first.justGrantedCredit).toBe(true);
    expect(second.justCompleted).toBe(false);
    expect(second.state.rewardState.rewardCreditsAvailable).toBe(1);
    expect(second.state.rewardState.learningVideosCompletedSinceLastReward).toBe(0);
  });

  it("honors the daily credit cap and resets the daily grant counter on a new local day", () => {
    const capped = { ...stateWithVideos(1), config: { ...EMPTY_FOCUSREEL_STATE.config, milestoneThreshold: 1, dailyCreditCap: 1 }, rewardState: { ...EMPTY_FOCUSREEL_STATE.rewardState, rewardCreditsGrantedToday: 1, lastCreditGrantedDate: "2026-08-26" } };
    const sameDay = recordLearningProgress(capped, "1", 600, "2026-08-26T18:00:00.000Z");
    const nextDay = recordLearningProgress({ ...capped, learningVideos: [video("1")] }, "1", 600, "2026-08-27T09:00:00.000Z");

    expect(sameDay.justGrantedCredit).toBe(false);
    expect(sameDay.capReached).toBe(true);
    expect(nextDay.justGrantedCredit).toBe(true);
    expect(nextDay.state.rewardState.rewardCreditsGrantedToday).toBe(1);
  });

  it("spends one available credit and writes a reward-watch record at playback start", () => {
    const state = { ...stateWithVideos(0), rewardState: { ...EMPTY_FOCUSREEL_STATE.rewardState, rewardCreditsAvailable: 1 } };
    const spent = spendRewardCredit(state, { videoId: "reward-1", title: "Intentional break", source: "SEARCH" }, baseTime);

    expect(spent.rewardState.rewardCreditsAvailable).toBe(0);
    expect(spent.rewardLogs).toHaveLength(1);
    expect(spent.rewardLogs[0]).toMatchObject({ videoId: "reward-1", source: "SEARCH", creditsSpent: 1 });
  });
});
