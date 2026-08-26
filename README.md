# Youtopia

Youtopia is a personal, Android-focused YouTube habit-correction app. It turns intentional learning into a prerequisite for leisure viewing: complete a configured learning milestone, earn one reward credit, and spend that credit on one curated video, a manual YouTube search, or a manually refreshed subscription digest.

The delivered project is an **interactive Expo/React Native implementation** with a native Android hand-off layer. It implements the product UI, local persistence, tested milestone state machine, gated reward flows, an Android `WebView` IFrame-player surface, Android release automation, Firebase dependencies, a Kotlin Credential Manager gateway, a Google Authorization Client YouTube-scope flow, and UID-scoped Firestore rules. The live Firebase connection remains disabled until the owner adds the real configuration file and Web OAuth client ID.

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

## Firebase and native Android completion

The repository includes `android/app/google-services.json.example`, `YoutopiaFirebaseGateway.kt`, and `firestore.rules`. The following owner actions are still required before treating the app as a live personal-use build.

| Priority | Required work | Owner input or account setup |
| --- | --- | --- |
| 1 | Register the existing Android package `com.app.focusreel` in Firebase, download the real file as `android/app/google-services.json`, and enable Google as the only Authentication provider. | Firebase project access. |
| 2 | Replace the value in `android/app/src/main/res/values/youtopia_firebase.xml` with the **Web OAuth client ID** shown in Firebase Authentication → Google → Web SDK configuration. The code rejects Android client IDs deliberately. | Firebase Web OAuth client ID. |
| 3 | Add both debug and release SHA-1 fingerprints to Firebase, enable YouTube Data API v3 in the linked Google Cloud project, and add the owner as a Testing-mode consent-screen user. | Firebase and Google Cloud console access. |
| 4 | Connect the existing mobile state provider to `YoutopiaFirebaseGateway.writeState` and `readState`, which deliberately limit every document to `/users/{uid}/...`; deploy `firestore.rules` before the first sync. | Firebase deployment access. |
| 5 | Use the direct, short-lived-token `YoutopiaYouTubeDataClient` for manual playlist import, search, digest refresh, and Add by Link metadata fetches. Keep `search.list` explicit and debounced; each network request must start from a user action. | YouTube authorization grant. |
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

The soft YouTube-app nudge described in the original brief is intentionally deferred. A native Android module can provide the `UsageStatsManager` permission deep link, user-controlled settings toggle, and low-frequency foreground service. It should remain notification-only; Youtopia must not attempt to force-close YouTube, use overlays, access an Accessibility Service, or download media.

## References

[1] [Firebase Authentication: Google Sign-In on Android](https://firebase.google.com/docs/auth/android/google-signin)  
[2] [Google Identity Authorization API for Android](https://developers.google.com/identity/authorization/android)  
[3] [YouTube IFrame Player API parameters](https://developers.google.com/youtube/player_parameters)  
[4] [YouTube Data API v3](https://developers.google.com/youtube/v3)  
[5] [Android app signing](https://developer.android.com/studio/publish/app-signing)
