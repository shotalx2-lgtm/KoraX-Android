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
FALLBACK_ICON = ROOT / ".github/assets/korax_launcher_icon.webp"

if not ICON.is_file():
    if not FALLBACK_ICON.is_file():
        raise SystemExit(f"Missing KORAX launcher artwork: {ICON} and fallback: {FALLBACK_ICON}")
    ICON.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(FALLBACK_ICON, ICON)
if not ANDROID.is_dir():
    raise SystemExit(f"Capacitor Android project was not generated: {ANDROID}")

config = json.loads((APP / "capacitor.config.json").read_text(encoding="utf-8"))

# Keep the installed web package and PWA icon in sync even when this workflow
# started from an older audited ZIP before the icon was copied into it.
manifest = {
    "name": "كورة X", "short_name": "كورة X", "lang": "ar", "dir": "rtl",
    "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#050505", "theme_color": "#050505",
    "icons": [{
        "src": "icons/korax-icon.webp", "sizes": "512x512",
        "type": "image/webp", "purpose": "any maskable"
    }]
}
web_manifest = APP / "www/manifest.webmanifest"
web_manifest.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")
web_index = APP / "www/index.html"
if web_index.is_file():
    html = web_index.read_text(encoding="utf-8")
    head_end = html.lower().find("</head>")
    if head_end >= 0:
        links = []
        if 'rel="icon"' not in html.lower():
            links.append('<link rel="icon" type="image/webp" href="icons/korax-icon.webp">')
        if 'rel="apple-touch-icon"' not in html.lower():
            links.append('<link rel="apple-touch-icon" href="icons/korax-icon.webp">')
        if 'rel="manifest"' not in html.lower():
            links.append('<link rel="manifest" href="manifest.webmanifest">')
        if 'name="theme-color"' not in html.lower():
            links.append('<meta name="theme-color" content="#050505">')
        if links:
            html = html[:head_end] + "\\n" + "\\n".join(links) + "\\n" + html[head_end:]
            web_index.write_text(html, encoding="utf-8")

web_assets = ANDROID / "assets/public"
(web_assets / "icons").mkdir(parents=True, exist_ok=True)
shutil.copy2(ICON, web_assets / "icons/korax-icon.webp")
shutil.copy2(web_manifest, web_assets / "manifest.webmanifest")
if web_index.is_file():
    shutil.copy2(web_index, web_assets / "index.html")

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
