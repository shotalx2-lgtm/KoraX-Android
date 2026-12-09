#!/usr/bin/env python3
"""Patch the generated Capacitor Android wrapper for KORAX immersive UI and branding."""
from pathlib import Path
import json
import re
import shutil

ROOT = Path.cwd()
PACKAGE_ROOT = ROOT / "KoraX" if (ROOT / "KoraX/capacitor-app").is_dir() else ROOT / "korax-check/KoraX"
APP = PACKAGE_ROOT / "capacitor-app"
ANDROID = APP / "android/app/src/main"
ICON = APP / "www/icons/korax-icon.webp"

if not ICON.is_file():
    raise SystemExit(f"Missing KORAX launcher artwork: {ICON}")
if not ANDROID.is_dir():
    raise SystemExit(f"Capacitor Android project was not generated: {ANDROID}")

config = json.loads((APP / "capacitor.config.json").read_text(encoding="utf-8"))
package_id = str(config.get("appId") or "com.korax.news")
if not re.fullmatch(r"[A-Za-z_]\w*(\.[A-Za-z_]\w*)+", package_id):
    raise SystemExit(f"Invalid Android application id: {package_id}")

java_root = ANDROID / "java"
main_files = list(java_root.rglob("MainActivity.java")) if java_root.exists() else []
if len(main_files) > 1:
    raise SystemExit("Found more than one generated MainActivity.java; refusing an ambiguous patch.")
main_file = main_files[0] if main_files else java_root.joinpath(*package_id.split("."), "MainActivity.java")
main_file.parent.mkdir(parents=True, exist_ok=True)

main_activity = f'''package {package_id};

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;

import com.getcapacitor.BridgeActivity;

/** KORAX full-screen Android host. System bars reappear only as temporary swipe overlays. */
public final class MainActivity extends BridgeActivity {{
    @Override
    public void onCreate(Bundle savedInstanceState) {{
        super.onCreate(savedInstanceState);
        applyKoraxImmersiveMode();
    }}

    private void applyKoraxImmersiveMode() {{
        getWindow().setStatusBarColor(0xFF050505);
        getWindow().setNavigationBarColor(0xFF050505);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {{
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {{
                controller.hide(
                    WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars()
                );
                controller.setSystemBarsBehavior(
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                );
            }}
        }} else {{
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            );
        }}
    }}

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {{
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyKoraxImmersiveMode();
    }}
}}
'''
main_file.write_text(main_activity, encoding="utf-8")

res = ANDROID / "res"
(res / "mipmap-nodpi").mkdir(parents=True, exist_ok=True)
(res / "drawable-nodpi").mkdir(parents=True, exist_ok=True)
(res / "mipmap-anydpi-v26").mkdir(parents=True, exist_ok=True)
(res / "values").mkdir(parents=True, exist_ok=True)

shutil.copy2(ICON, res / "mipmap-nodpi/ic_launcher.webp")
shutil.copy2(ICON, res / "drawable-nodpi/korax_launcher_foreground.webp")

adaptive_icon = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/korax_launcher_background" />
    <foreground android:drawable="@drawable/korax_launcher_foreground" />
</adaptive-icon>
'''
(res / "mipmap-anydpi-v26/ic_launcher.xml").write_text(adaptive_icon, encoding="utf-8")

launcher_color = '''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="korax_launcher_background">#050505</color>
</resources>
'''
(res / "values/korax_launcher.xml").write_text(launcher_color, encoding="utf-8")

manifest = ANDROID / "AndroidManifest.xml"
manifest_text = manifest.read_text(encoding="utf-8")
manifest_text = re.sub(r'android:icon="[^"]+"', 'android:icon="@mipmap/ic_launcher"', manifest_text)
manifest_text = re.sub(r'android:roundIcon="[^"]+"', 'android:roundIcon="@mipmap/ic_launcher"', manifest_text)
manifest.write_text(manifest_text, encoding="utf-8")

# Fail early if the generated host or icon references are not present.
assert "WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE" in main_file.read_text(encoding="utf-8")
assert (res / "mipmap-nodpi/ic_launcher.webp").is_file()
assert (res / "mipmap-anydpi-v26/ic_launcher.xml").is_file()
assert 'android:icon="@mipmap/ic_launcher"' in manifest_text

print("Patched generated KORAX Android host: immersive full screen + supplied launcher icon.")
