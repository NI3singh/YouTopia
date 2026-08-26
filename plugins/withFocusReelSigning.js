const { withAppBuildGradle } = require("@expo/config-plugins");

/**
 * Makes a release build use CI-provided Gradle properties when they exist.
 * Expo prebuild regenerates android/app/build.gradle, so this transformation
 * keeps release signing configuration reproducible without committing secrets.
 */
module.exports = function withFocusReelSigning(config) {
  return withAppBuildGradle(config, (buildConfig) => {
    let contents = buildConfig.modResults.contents;
    if (contents.includes("FOCUSREEL_STORE_FILE")) return buildConfig;

    contents = contents.replace(
      "    signingConfigs {\n        debug {",
      "    signingConfigs {\n        release {\n            if (project.hasProperty('FOCUSREEL_STORE_FILE')) {\n                storeFile file(FOCUSREEL_STORE_FILE)\n                storePassword FOCUSREEL_STORE_PASSWORD\n                keyAlias FOCUSREEL_KEY_ALIAS\n                keyPassword FOCUSREEL_KEY_PASSWORD\n            }\n        }\n        debug {",
    );
    contents = contents.replace(
      "            signingConfig signingConfigs.debug\n            def enableShrinkResources",
      "            signingConfig project.hasProperty('FOCUSREEL_STORE_FILE') ? signingConfigs.release : signingConfigs.debug\n            def enableShrinkResources",
    );
    buildConfig.modResults.contents = contents;
    return buildConfig;
  });
};
