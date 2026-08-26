import { describe, expect, it } from "vitest";
import { parseYouTubeLink } from "@/lib/youtopia/link-intake";

describe("Youtopia Add by Link parser", () => {
  it("parses standard watch, short, and Shorts video links", () => {
    const watch = parseYouTubeLink("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    const short = parseYouTubeLink("https://youtu.be/dQw4w9WgXcQ?t=6");
    const shorts = parseYouTubeLink("youtube.com/shorts/dQw4w9WgXcQ");

    expect(watch).toMatchObject({ kind: "video", id: "dQw4w9WgXcQ" });
    expect(short).toMatchObject({ kind: "video", id: "dQw4w9WgXcQ" });
    expect(shorts).toMatchObject({ kind: "video", id: "dQw4w9WgXcQ" });
  });

  it("prioritizes an explicit playlist URL and preserves its playlist identifier", () => {
    const parsed = parseYouTubeLink("https://www.youtube.com/playlist?list=PL9tY0BWXOZFs9lENoUOQWn4gVaGQ5Bw2d");
    expect(parsed).toMatchObject({ kind: "playlist", id: "PL9tY0BWXOZFs9lENoUOQWn4gVaGQ5Bw2d" });
  });

  it("rejects unsupported hosts and incomplete identifiers", () => {
    expect(parseYouTubeLink("https://example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeLink("https://youtube.com/watch?v=abc")).toBeNull();
  });
});
