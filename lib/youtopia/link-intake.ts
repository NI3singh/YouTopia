export type ParsedYouTubeLink = {
  kind: "video" | "playlist";
  id: string;
  canonicalUrl: string;
  thumbnailUrl: string;
  previewTitle: string;
  previewDetail: string;
};

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{6,}$/;
const PLAYLIST_ID_PATTERN = /^[A-Za-z0-9_-]{8,}$/;

export function parseYouTubeLink(input: string): ParsedYouTubeLink | null {
  const raw = input.trim();
  if (!raw) return null;
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try { url = new URL(normalized); } catch { return null; }
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host !== "youtube.com" && host !== "m.youtube.com" && host !== "youtu.be") return null;

  const playlistId = url.searchParams.get("list");
  const watchId = url.searchParams.get("v");
  const pathParts = url.pathname.split("/").filter(Boolean);
  const shortId = host === "youtu.be" ? pathParts[0] : null;
  const shortsId = host === "youtube.com" || host === "m.youtube.com" ? (pathParts[0] === "shorts" ? pathParts[1] : null) : null;

  if ((pathParts[0] === "playlist" || (!watchId && playlistId)) && playlistId && PLAYLIST_ID_PATTERN.test(playlistId)) {
    return { kind: "playlist", id: playlistId, canonicalUrl: `https://www.youtube.com/playlist?list=${playlistId}`, thumbnailUrl: "", previewTitle: "YouTube playlist detected", previewDetail: "The item count and individual titles will be fetched with your read-only YouTube permission." };
  }
  const videoId = watchId ?? shortId ?? shortsId;
  if (!videoId || !VIDEO_ID_PATTERN.test(videoId)) return null;
  return { kind: "video", id: videoId, canonicalUrl: `https://www.youtube.com/watch?v=${videoId}`, thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`, previewTitle: "YouTube video detected", previewDetail: "The title and duration will refresh with your read-only YouTube permission." };
}
