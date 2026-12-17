import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


@unittest.skipUnless(shutil.which("java"), "Java is required for native system-bar tests")
class SystemBarsTest(unittest.TestCase):
    def test_native_backgrounds_and_bars_follow_orientation_and_theme(self):
        with tempfile.TemporaryDirectory(prefix="nourish-bars-") as tmp:
            root = Path(tmp)
            activity = root / "android/app/src/main/java/com/example/MainActivity.java"
            activity.parent.mkdir(parents=True)
            activity.write_text("package com.example;\npublic class MainActivity {}\n")
            subprocess.run(
                ["python3", str(ROOT / "scripts/badge.py")],
                cwd=root, check=True, capture_output=True, text=True,
            )
            generated = activity.read_text()
            method = generated.split("  private void applyBars() {", 1)[1]
            method = "  private void applyBars() {" + method.split("\n  @Override", 1)[0]
            self.assertRegex(
                generated, r"public void onResume\(\) \{\s*super.onResume\(\);\s*applyBars\(\);"
            )
            self.assertRegex(
                generated,
                r"public void onConfigurationChanged\(Configuration cfg\) \{\s*"
                r"super.onConfigurationChanged\(cfg\);\s*applyBars\(\);",
            )
            harness = root / "SystemBarsCheck.java"
            harness.write_text("""
class SystemBarsCheck {
  int barTop, barBottom;
  boolean barDark;
  Boolean statusDark = null;
  final Window window = new Window();
  final Resources resources = new Resources();
  final Bridge bridge = new Bridge();
  Window getWindow() { return window; }
  Resources getResources() { return resources; }
  Bridge getBridge() { return bridge; }
  static class View {
    int background;
    void setBackgroundColor(int value) { background = value; }
  }
  static class ColorDrawable {
    int color;
    ColorDrawable(int value) { color = value; }
  }
  static class Window {
    int flags = 3, background, status, nav;
    boolean navContrast = true, statusContrast = true;
    final View decor = new View();
    void clearFlags(int value) { flags &= ~value; }
    void addFlags(int value) { flags |= value; }
    void setBackgroundDrawable(ColorDrawable value) { background = value.color; }
    View getDecorView() { return decor; }
    void setStatusBarColor(int value) { status = value; }
    void setNavigationBarColor(int value) { nav = value; }
    void setNavigationBarContrastEnforced(boolean value) { navContrast = value; }
    void setStatusBarContrastEnforced(boolean value) { statusContrast = value; }
  }
  static class WindowManager {
    static class LayoutParams {
      static final int FLAG_TRANSLUCENT_STATUS = 1;
      static final int FLAG_TRANSLUCENT_NAVIGATION = 2;
      static final int FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS = 4;
    }
  }
  static class Configuration {
    static final int ORIENTATION_LANDSCAPE = 2;
    int orientation = 1;
  }
  static class Resources {
    Configuration config = new Configuration();
    Configuration getConfiguration() { return config; }
  }
  static class Bridge {
    final View webView = new View();
    View getWebView() { return webView; }
  }
  static class Build { static class VERSION { static int SDK_INT; } }
  static class WindowInsetsControllerCompat {
    boolean lightStatus, lightNav;
    void setAppearanceLightStatusBars(boolean value) { lightStatus = value; }
    void setAppearanceLightNavigationBars(boolean value) { lightNav = value; }
  }
  static class WindowCompat {
    static final WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat();
    static WindowInsetsControllerCompat getInsetsController(Window w, View v) {
      return controller;
    }
  }
  static class android { static class util { static class Log {
    static void e(String tag, String message, RuntimeException error) { throw error; }
  } } }
""" + method + """
  static void check(boolean value) {
    if (!value) throw new AssertionError("Native bar colour or opacity mismatch");
  }
  public static void main(String[] args) {
    SystemBarsCheck app = new SystemBarsCheck();
    for (int api : new int[]{28, 29, 35}) {
      Build.VERSION.SDK_INT = api;
      for (boolean dark : new boolean[]{false, true}) {
        app.barDark = dark;
        app.barTop = dark ? 0xFF16151D : 0xFFFDFEFC;
        app.barBottom = dark ? 0xFF22202D : 0xFFF2F1FC;
        for (int orientation : new int[]{1, 2, 1}) {
          app.window.flags = 3;
          app.resources.config.orientation = orientation;
          app.applyBars();
          Window w = app.window;
          check(w.flags == 4 && w.background == app.barTop);
          check(w.decor.background == app.barTop && app.bridge.webView.background == app.barTop);
          check(w.status == app.barTop);
          check(w.nav == (orientation == 2 ? app.barTop : app.barBottom));
          check(WindowCompat.controller.lightStatus == !dark);
          check(WindowCompat.controller.lightNav == !dark);
          if (api >= 29) check(!w.navContrast && !w.statusContrast);
          /* login screen: a dark green status bar gets light icons whatever the theme; the nav bar icons stay with the theme */
          app.statusDark = Boolean.TRUE;
          app.applyBars();
          check(WindowCompat.controller.lightStatus == false);
          check(WindowCompat.controller.lightNav == !dark);
          app.statusDark = null;
        }
      }
    }
  }
}
""")
            subprocess.run(
                ["java", str(harness)], check=True, capture_output=True, text=True
            )


if __name__ == "__main__":
    unittest.main()
