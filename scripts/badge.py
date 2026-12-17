# Writes MainActivity natively:
#  - creates the "Daily status" notification channel with the launcher dot (badge) switched OFF
#    (channels cannot be changed once created, so this is a new id, status3; the old status2 channel is deleted)
#  - exposes NourishStatus.show(title, body) / hide() which drive StatusService (scripts/fgs.py):
#    one static foreground-service notification, so Android shows no snooze button on it
#  - turns off Android's overscroll stretch/glow and the WebView's native scrollbars
#  - exposes NourishTheme.setDark(bool) so the in-app Day/Night/System choice also colours the status and navigation bars
import glob,sys
fs=glob.glob('android/app/src/main/java/**/MainActivity.java',recursive=True)
if not fs:
    print('WARNING: MainActivity.java not found, native patches not applied');sys.exit(0)
p=fs[0];s=open(p).read()
pkg=[l for l in s.splitlines() if l.startswith('package ')][0]
open(p,'w').write(pkg+'''

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.drawable.ColorDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  /* Remembered so a rotation can re-apply them without asking the page. */
  private int barTop = 0xFFFDFEFC, barBottom = 0xFFF2F1FC;
  private boolean barDark = false;
  /* null: status icons follow barDark; set only by the login screen's green status bar */
  private Boolean statusDark = null;

  /* The navigation bar sits UNDER the app's tab bar in portrait, so it takes the
     tab bar colour. Turned sideways Android moves it to the SIDE of the screen,
     where that colour is a band in the wrong shade next to the page. Landscape
     therefore gets the page colour, and the system's own contrast scrim - which
     is what makes that band look washed out - is switched off. */
  private void applyBars() {
    try {
      Window w = getWindow();
      boolean land = getResources().getConfiguration().orientation
          == Configuration.ORIENTATION_LANDSCAPE;
      w.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS
          | WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
      w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
      w.setBackgroundDrawable(new ColorDrawable(barTop));
      w.getDecorView().setBackgroundColor(barTop);
      if (getBridge() != null && getBridge().getWebView() != null)
        getBridge().getWebView().setBackgroundColor(barTop);
      w.setStatusBarColor(barTop);
      w.setNavigationBarColor(land ? barTop : barBottom);
      if (Build.VERSION.SDK_INT >= 29) {
        w.setNavigationBarContrastEnforced(false);
        w.setStatusBarContrastEnforced(false);
      }
      WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
      c.setAppearanceLightStatusBars(!(statusDark != null ? statusDark.booleanValue() : barDark));
      c.setAppearanceLightNavigationBars(!barDark);
    } catch (RuntimeException e) {
      android.util.Log.e("NourishTheme", "Could not apply system bar colours", e);
    }
  }

  @Override
  public void onConfigurationChanged(Configuration cfg) {
    super.onConfigurationChanged(cfg);
    applyBars();
  }

  public class ThemeBridge {
    @android.webkit.JavascriptInterface
    public void setDark(final boolean dark) {
      runOnUiThread(new Runnable() {
        public void run() {
          barTop = dark ? 0xFF16151D : 0xFFFDFEFC;
          barBottom = dark ? 0xFF22202D : 0xFFF2F1FC;
          barDark = dark;
          statusDark = null;
          applyBars();
        }
      });
    }
    /* exact bar colours from the page (#rrggbb), so the splash and the app blend into the status and navigation bars */
    @android.webkit.JavascriptInterface
    public void setBars(final String status, final String nav, final boolean dark) {
      runOnUiThread(new Runnable() {
        public void run() {
          try {
            barTop = android.graphics.Color.parseColor(status);
            barBottom = android.graphics.Color.parseColor(nav);
            barDark = dark;
            statusDark = null;
          } catch (Exception e) {}
          applyBars();
        }
      });
    }
    /* same, with the status bar icon tone set apart from the navigation bar (statusDark: dark bar, so light icons) */
    @android.webkit.JavascriptInterface
    public void setBarsX(final String status, final String nav, final boolean dark, final boolean sDark) {
      runOnUiThread(new Runnable() {
        public void run() {
          try {
            barTop = android.graphics.Color.parseColor(status);
            barBottom = android.graphics.Color.parseColor(nav);
            barDark = dark;
            statusDark = Boolean.valueOf(sDark);
          } catch (Exception e) {}
          applyBars();
        }
      });
    }
  }

  public class StatusBridge {
    @android.webkit.JavascriptInterface
    public void show(String t, String b) {
      try {
        Intent i = new Intent(MainActivity.this, StatusService.class);
        i.putExtra("t", t); i.putExtra("b", b);
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
      } catch (Exception e) {}
    }
    @android.webkit.JavascriptInterface
    public void hide() {
      try { Intent i = new Intent(MainActivity.this, StatusService.class); i.setAction("stop"); startService(i); } catch (Exception e) {}
    }
  }

  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    /* the bars are right from the first frame, with or without the page */
    applyBars();
    try { getBridge().getWebView().addJavascriptInterface(new ThemeBridge(), "NourishTheme"); } catch (Exception e) {}
    try { getBridge().getWebView().addJavascriptInterface(new StatusBridge(), "NourishStatus"); } catch (Exception e) {}
    if (Build.VERSION.SDK_INT >= 26) {
      NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
      if (nm != null) {
        try { nm.deleteNotificationChannel("status2"); } catch (Exception e) {}
        NotificationChannel c = new NotificationChannel("status3", "Daily status", NotificationManager.IMPORTANCE_LOW);
        c.setDescription("Pinned calorie and habit status");
        c.setShowBadge(false);
        c.setSound(null, null);
        c.enableVibration(false);
        c.enableLights(false);
        nm.createNotificationChannel(c);
      }
    }
  }

  @Override
  public void onResume() {
    super.onResume();
    applyBars();
    try { getBridge().getWebView().setOverScrollMode(View.OVER_SCROLL_NEVER); } catch (Exception e) {}
    try { getBridge().getWebView().setVerticalScrollBarEnabled(false); getBridge().getWebView().setHorizontalScrollBarEnabled(false); } catch (Exception e) {}
  }
}
''')
print('patched',p)
