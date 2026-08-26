import type { LearningVideo, Playlist, RewardPlaylistVideo } from "@/lib/focusreel/types";

const importedAt = "2026-08-26T00:00:00.000Z";

export const PREVIEW_PLAYLISTS: Playlist[] = [
  { id: "preview-learning", title: "Focused learning plan", poolType: "LEARNING", lastSyncedAt: importedAt },
  { id: "preview-reward", title: "Intentional rewards", poolType: "REWARD", lastSyncedAt: importedAt },
];

export const PREVIEW_LEARNING_VIDEOS: LearningVideo[] = [
  { id: "dQw4w9WgXcQ", title: "Build a five-minute learning ritual", thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg", durationSeconds: 840, sourcePlaylistId: "preview-learning", watchedSeconds: 0, percentWatched: 0, isCompleted: false, completedAt: null, addedAt: importedAt },
  { id: "9bZkp7q19f0", title: "How to take notes you will revisit", thumbnailUrl: "https://i.ytimg.com/vi/9bZkp7q19f0/hqdefault.jpg", durationSeconds: 720, sourcePlaylistId: "preview-learning", watchedSeconds: 0, percentWatched: 0, isCompleted: false, completedAt: null, addedAt: importedAt },
  { id: "kJQP7kiw5Fk", title: "A practical guide to deliberate practice", thumbnailUrl: "https://i.ytimg.com/vi/kJQP7kiw5Fk/hqdefault.jpg", durationSeconds: 1020, sourcePlaylistId: "preview-learning", watchedSeconds: 0, percentWatched: 0, isCompleted: false, completedAt: null, addedAt: importedAt },
];

export const PREVIEW_REWARD_VIDEOS: RewardPlaylistVideo[] = [
  { id: "3JZ_D3ELwOQ", title: "A short visual reset", thumbnailUrl: "https://i.ytimg.com/vi/3JZ_D3ELwOQ/hqdefault.jpg", durationSeconds: 240, sourcePlaylistId: "preview-reward", addedAt: importedAt },
  { id: "L_jWHffIx5E", title: "A calm creative break", thumbnailUrl: "https://i.ytimg.com/vi/L_jWHffIx5E/hqdefault.jpg", durationSeconds: 320, sourcePlaylistId: "preview-reward", addedAt: importedAt },
];
