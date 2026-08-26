# FocusReel Mobile Interface Design

## Product Intent

FocusReel gives deliberate learning videos a dedicated home and turns casual viewing into a reward that is earned in small, controlled increments. The visual language is calm, focused, and distinctly mobile-first: warm off-white surfaces, deep ink text, one strong indigo action color, and a restrained amber reward accent. The interface is designed for portrait use with primary actions within a comfortable lower-thumb zone.

## Screen List

| Screen | Primary content and functionality |
| --- | --- |
| Welcome | Explains the learning-to-reward loop and starts Google/YouTube connection. |
| Playlist Setup | Lets the user select one Learning playlist and one Reward playlist, then imports their metadata. |
| Home | Shows the next learning video, current milestone progress, available reward credits, and a gated reward entry point. |
| Learning Player | Embeds the selected video, visualizes recorded viewing progress, and records completion after the configured threshold. |
| Reward Menu | Contains Curated, Search, and Digest tabs. All reward choices are unavailable when credits equal zero. |
| Reward Player | Plays exactly one selected reward video and consumes one credit as playback begins. |
| Settings | Adjusts milestone mode, threshold, daily cap, completion percentage, digest size, playlists, sync, and sign-out. |
| Connection Status | Gives clear, actionable guidance when Google, YouTube permissions, or Firebase sync have not yet been configured. |

## Primary Flows

The first-run flow is: **Welcome → Google connection → YouTube permission → Playlist Setup → Home**. Playlist selection offers separate Learning and Reward choices, then imports video metadata into the local store.

The primary daily flow is: **Home → Next Learning Video → Learning Player → progress reaches completion threshold → milestone updates → reward credit becomes available → Reward Menu**. The reward menu only permits a video choice when a positive credit count is visible. Starting a curated, search, or digest item spends one credit and creates the corresponding reward watch record.

The configuration flow is: **Home → Settings → update milestone controls → save locally → return Home**. Changing configuration recomputes the display without retroactively changing completed videos. Sync and access controls are exposed as explicit user-driven actions rather than background surprises.

## Layout and Interaction Details

Home begins with a compact greeting and status chip, followed by a large "Continue learning" card. This card places a thumbnail at left, title and source at center, and a lower-right play affordance. The milestone card uses a horizontal progress track with a precise count beneath it, avoiding ambiguous circular progress. The reward entry sits immediately below and uses an amber treatment only when unlocked; a locked state remains visible but subdued so the user knows what they are working toward.

The reward area uses a segmented control directly beneath the header for one-handed switching among Curated, Search, and Digest. Search is user-initiated with a clear button and never sends a query on every keypress. Long lists use virtualized list components and row targets no shorter than 44 points. Destructive or account-level actions appear at the bottom of Settings and require confirmation.

## Color and Type Choices

| Role | Color | Purpose |
| --- | --- | --- |
| Canvas | `#F8F7F3` | Quiet warm-white background that avoids the glare of pure white. |
| Ink | `#17212B` | Primary text and high-contrast controls. |
| Focus Indigo | `#4057D7` | Primary actions, learning progress, and selected controls. |
| Reward Amber | `#E5A33B` | Earned credit and unlocked reward signals. |
| Mint | `#2E8B74` | Completed learning states and positive confirmation. |
| Mist | `#E7E9EE` | Card borders, tracks, and inactive controls. |
| Muted Slate | `#667085` | Supporting text and disabled descriptions. |

Type is intentionally system-native. The product title uses a strong, friendly display weight; video titles use a semibold body weight; metadata uses a smaller regular weight with generous line height. This keeps text readable without introducing an external font dependency.

## Native Android Integration Boundary

The delivery environment is an Expo mobile project, while the requested product specifies Kotlin/XML, Room, Credential Manager, Firebase Authentication, Google Authorization Client, and the YouTube IFrame player bridge. The prototype will implement the complete interaction design, state rules, local persistence, and YouTube embed-oriented playback interface in the provided environment. The repository will additionally document the native Android integration points and include release workflow guidance for the requested Firebase/Google credentials. Native-only production wiring requires the user’s Firebase project, Google Cloud OAuth client, YouTube API credentials, and signing keystore.
