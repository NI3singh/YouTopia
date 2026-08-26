const { withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const background = `<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle"><solid android:color="#05070A"/></shape>\n`;
const foreground = `<?xml version="1.0" encoding="utf-8"?>\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="@android:color/transparent" android:strokeColor="#667085" android:strokeAlpha="0.45" android:strokeWidth="6.75" android:pathData="M54,24a30,30 0,1 1,-0.01,0"/><path android:fillColor="@android:color/transparent" android:strokeColor="#7FC4F2" android:strokeWidth="6.75" android:strokeLineCap="round" android:trimPathStart="0" android:trimPathEnd="0.82" android:pathData="M54,24a30,30 0,1 1,-0.01,0"/><path android:fillColor="#F0B23E" android:pathData="M45,34.9L45,73.1L73.1,54z"/><path android:fillColor="#F0B23E" android:pathData="M63,81.9m-3.8,0a3.8,3.8 0,1 0,7.6,0a3.8,3.8 0,1 0,-7.6,0"/></vector>\n`;
const adaptive = `<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/youtopia_launcher_background"/><foreground android:drawable="@drawable/youtopia_launcher_foreground"/></adaptive-icon>\n`;

module.exports = function withYoutopiaAdaptiveIcon(config) {
  return withDangerousMod(config, ["android", async (modConfig) => {
    const res = path.join(modConfig.modRequest.platformProjectRoot, "app/src/main/res");
    fs.writeFileSync(path.join(res, "drawable/youtopia_launcher_background.xml"), background);
    fs.writeFileSync(path.join(res, "drawable/youtopia_launcher_foreground.xml"), foreground);
    const iconDir = path.join(res, "mipmap-anydpi-v26");
    fs.writeFileSync(path.join(iconDir, "ic_launcher.xml"), adaptive);
    fs.writeFileSync(path.join(iconDir, "ic_launcher_round.xml"), adaptive);
    return modConfig;
  }]);
};
