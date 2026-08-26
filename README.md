# FocusReel

FocusReel is a personal, Android-focused YouTube habit-correction app. It turns intentional learning into a prerequisite for leisure viewing: complete a configured learning milestone, earn one reward credit, and spend that credit on one curated video, a manual YouTube search, or a manually refreshed subscription digest.

The delivered project is an **interactive Expo/React Native implementation** because the managed mobile environment provides an Expo SDK scaffold. It implements the product UI, local persistence, tested milestone state machine, gated reward flows, an Android `WebView` IFrame-player surface, and Android release automation. The original brief’s literal **Kotlin + XML, Room, Credential Manager, Google Authorization Client, Firebase Auth, and Firestore** wiring remains a documented native hand-off because it requires the owner’s Google Cloud/Firebase projects and is not available in the provided scaffold.

> **Important:** The Guided Preview is deliberately self-contained. It does not access a Google account or issue YouTube API calls. Real authentication, import, search, subscriptions, and Firebase backup remain unavailable until the owner completes the credentials and native integration listed below.

## Implemented behavior

| Area | Included in this project | Configuration-dependent hand-off |
| --- | --- | --- |
| Learning loop | Persistent learning videos, recorded progress, configurable completion threshold, and exactly-once milestone accounting. | Replace local AsyncStorage persistence with Room as the runtime source of truth. |
| Reward engine | Video-count or minutes milestones, per-day cap, local-day reset, and one-credit deduction with a watch log at reward-player entry. | Sync the same records to the owner’s Firestore document tree. |
| YouTube playback | Android `WebView` IFrame-player HTML sets `rel=0` and disables autoplay chaining; the JS bridge emits periodic progress messages. | Use the production YouTube video IDs imported from the owner’s playlists and fully validate playback events on physical Android devices. |
| Onboarding and playlists | Google/YouTube connection state, selected-playlist UI, manual-refresh affordances, and Guided Preview data. | Credential Manager sign-in, incremental `youtube.readonly` authorization, `playlists.list`, and paginated `playlistItems.list`. |
| Reward sources | Curated, Search, and Digest tabs are visibly gated when credits are zero. | Call `search.list`, `subscriptions.list`, and `activities.list` only after the user explicitly requests them. |
| Distribution | Android Gradle project, signing plugin, and tag-triggered GitHub Release workflow. | Add repository secrets and push a signed release tag. |

## Local development

Install dependencies with `pnpm install`, launch the development environment with `pnpm dev`, and run the deterministic state tests with `pnpm test`. The Expo configuration is portrait-only and already includes Android internet permission plus the `react-native-webview` dependency used by the embedded-player screen.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Starts the Expo mobile development environment. |
| `pnpm check` | Runs TypeScript validation. |
| `pnpm test` | Tests completion, daily-cap, and reward-credit logic. |
| `npx expo prebuild --platform android --no-install` | Regenerates the Android project; the signing plugin reapplies the CI signing block. |

## Native Android and Firebase completion plan

The following work is required before treating the app as a live personal-use build. It is intentionally not simulated as completed in the application.

| Priority | Required work | Owner input or account setup |
| --- | --- | --- |
| 1 | Add a native Android app in Firebase for the configured package ID, then add `google-services.json` to `android/app/`. Enable only Google as an Authentication provider and create Firestore rules scoped to the signed-in user. | Firebase project access. |
| 2 | Replace the connection-state shell with Credential Manager `GetGoogleIdOption`, exchange the Google identity credential through Firebase Authentication, and use Google Authorization Client to request the incremental `youtube.readonly` scope. | Google Cloud OAuth client IDs, consent screen in Testing mode, and the owner added as a test user. |
| 3 | Store short-lived OAuth credentials using Android Keystore-backed storage. Keep sensitive tokens out of Room and Firestore; mirror domain records to `/users/{uid}/...` after local writes and on lifecycle boundaries. | OAuth client configuration and Firebase UID. |
| 4 | Implement a Room database that maps the domain types in `lib/focusreel/types.ts` to `LearningVideo`, `RewardPlaylistVideo`, `SubscriptionFeedItem`, `RewardWatchLog`, `Playlist`, `RewardState`, and `RewardConfig` tables. | No additional hosted database is required. |
| 5 | Use the OAuth access token directly with YouTube Data API v3 for manual playlist import, search, and digest refresh. Keep `search.list` explicit and debounced because it consumes substantially more quota units than playlist listing. | YouTube Data API enabled in the same Google Cloud project. |
| 6 | Validate the IFrame bridge over pause, resume, app-close, seeking, completed-video replay, and end-screen behavior. YouTube cannot fully suppress end-screen overlays, so retain the current `rel=0` and no-autoplay guardrails. | A physical Android device and an account with eligible YouTube playlists. |

Firebase recommends enabling Google Sign-In through the Firebase Authentication console, and YouTube Data API authorization supports standard Google OAuth scope consent. The player configuration uses documented IFrame parameters and should be treated as an intentionally partial mitigation for end screens, not a bypass. [1] [2] [3]

## GitHub Release APK workflow

Pushing a tag that starts with `v` triggers `.github/workflows/release.yml`. The workflow installs dependencies, regenerates the Android project, restores the repository keystore from a GitHub secret, builds `app-release.apk`, and attaches it to a GitHub Release.

Generate the keystore locally before configuring repository secrets:

```bash
keytool -genkeypair -v \
  -keystore focusreel-release.jks \
  -alias focusreel \
  -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 focusreel-release.jks
```

| GitHub Actions secret | Value |
| --- | --- |
| `RELEASE_KEYSTORE_BASE64` | One-line Base64 encoding of `focusreel-release.jks`. |
| `RELEASE_KEY_ALIAS` | The keystore alias, such as `focusreel`. |
| `RELEASE_STORE_PASSWORD` | Keystore password. |
| `RELEASE_KEY_PASSWORD` | Key password. |

After adding the secrets, create and push a tag such as `v1.0.0`. To sideload the resulting APK, download it from the GitHub Release on the Android device and allow the browser or file manager used for that download to install unknown apps. Preserve the keystore and passwords securely; an APK update must be signed with the same key.

## Deferred Phase 2

The soft YouTube-app nudge described in the original brief is intentionally deferred. A native Android module can provide the `UsageStatsManager` permission deep link, user-controlled settings toggle, and low-frequency foreground service. It should remain notification-only; FocusReel must not attempt to force-close YouTube, use overlays, access an Accessibility Service, or download media.

## References

[1] [Firebase Authentication: Google Sign-In on Android](https://firebase.google.com/docs/auth/android/google-signin)  
[2] [Google Identity Authorization API for Android](https://developers.google.com/identity/authorization/android)  
[3] [YouTube IFrame Player API parameters](https://developers.google.com/youtube/player_parameters)  
[4] [YouTube Data API v3](https://developers.google.com/youtube/v3)  
[5] [Android app signing](https://developer.android.com/studio/publish/app-signing)
