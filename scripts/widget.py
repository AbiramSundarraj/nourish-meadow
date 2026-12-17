# Home-screen widget "On track today": calorie ring, macro bars, Log food, streak and 5-day weight.
# Background is green / yellow / red by kcal left: above +400 normal, +400 to -100 yellow, below -100 red.
# Run after scripts/badge.py (which writes MainActivity.java).
import glob, os, re, sys

fs = glob.glob('android/app/src/main/java/**/MainActivity.java', recursive=True)
if not fs:
    # a silent skip here is how a build ships without the widget: fail instead
    sys.exit('MainActivity.java not found, so the widget cannot be added. Run scripts/badge.py first.')
act = fs[0]
d = os.path.dirname(act)
src = open(act).read()
pkg_line = [l for l in src.splitlines() if l.startswith('package ')][0]
pk = pkg_line.split()[1].rstrip(';')

res = 'android/app/src/main/res'
for sub in ('layout', 'xml', 'values', 'values-night', 'drawable'):
    os.makedirs(os.path.join(res, sub), exist_ok=True)

# ---------- providers: CalWidget does the drawing, the other three only pick a layout ----------
open(os.path.join(d, 'CalWidget.java'), 'w').write(pkg_line + '''

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.widget.RemoteViews;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import java.text.SimpleDateFormat;
import java.util.*;

public class CalWidget extends AppWidgetProvider {
  public static final String PREFS = "nwidget";
  static final Class<?>[] ALL = { CalWidget.class };

  /* Smooth transitions: the ring and the three bars are bitmaps, so a change is tweened by sending a short run of
     partial updates from the app process. Only pushes that come from the app animate; the system's own updates
     (date change, resize, reboot) paint the final state at once. */
  static final int FRAMES = 16, FRAME_MS = 34;
  static final Handler H = new Handler(Looper.getMainLooper());
  static int gen = 0;          /* every redraw bumps it, which stops an older animation midway */
  static float[] shown = null; /* ring, protein, carbs, fat as last drawn */
  static int shownTint = 0;
  static float[] shownNum = null; /* kcal left, protein, carbs, fat grams as last drawn */
  /* while the app is on screen the widget cannot be seen, so the change is held and played when the app is left */
  static boolean appOpen = false;

  public static void pushAll(Context c) { pushAll(c, false); }

  public static void pushAll(final Context c, final boolean animate) {
    if (Looper.myLooper() != Looper.getMainLooper()) {
      /* the page's JavascriptInterface calls in on a WebView thread: draw on the main thread, where the frames run too */
      H.post(new Runnable() { @Override public void run() { pushAll(c, animate); } });
      return;
    }
    if (animate && appOpen) return;
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    for (Class<?> k : ALL) {
      try {
        CalWidget w = (CalWidget) k.newInstance();
        w.draw(c, m, m.getAppWidgetIds(new ComponentName(c, k)), animate);
      } catch (Exception e) { android.util.Log.e("NourishWidget", "redraw failed", e); }
    }
  }

  /* The home screen cannot rely on the system's date-change broadcast (it is not delivered to a manifest receiver on
     modern Android), so an alarm is booked for the next midnight. It fires at 00:00, the figures run down to zero with the
     usual animation, and the next midnight is booked again. */
  static String midnightAction(Context c) { return c.getPackageName() + ".NW_MIDNIGHT"; }

  static void scheduleMidnight(Context c) {
    try {
      AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
      if (am == null) return;
      Calendar k = Calendar.getInstance();
      k.add(Calendar.DATE, 1);
      k.set(Calendar.HOUR_OF_DAY, 0);
      k.set(Calendar.MINUTE, 0);
      k.set(Calendar.SECOND, 0);
      k.set(Calendar.MILLISECOND, 200); /* just past 00:00, so the new date is certainly showing */
      Intent i = new Intent(c, CalWidget.class).setAction(midnightAction(c));
      PendingIntent pi = PendingIntent.getBroadcast(c, 7, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
      long at = k.getTimeInMillis();
      if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
      else if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
      else am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
    } catch (Exception e) { android.util.Log.e("NourishWidget", "midnight alarm failed", e); }
  }

  @Override
  public void onEnabled(Context c) { super.onEnabled(c); scheduleMidnight(c); }

  @Override
  public void onReceive(final Context c, Intent i) {
    super.onReceive(c, i);
    String a = i == null ? null : i.getAction();
    if (a == null) return;
    if (a.equals(midnightAction(c))) {
      /* keep the receiver alive while the frames play */
      final PendingResult r = goAsync();
      scheduleMidnight(c);
      pushAll(c, true);
      H.postDelayed(new Runnable() { @Override public void run() { r.finish(); } }, FRAMES * FRAME_MS + 1500);
      return;
    }
    if (Intent.ACTION_DATE_CHANGED.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a)
        || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_BOOT_COMPLETED.equals(a)
        || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) {
      scheduleMidnight(c);
      pushAll(c);
    }
  }

  private static String day(int back) {
    Calendar k = Calendar.getInstance();
    k.add(Calendar.DATE, -back);
    return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(k.getTime());
  }

  private static PendingIntent open(Context c, int code, String url) {
    Intent i = new Intent(c, MainActivity.class);
    i.setAction(url == null ? Intent.ACTION_MAIN : Intent.ACTION_VIEW);
    if (url != null) i.setData(Uri.parse(url));
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
  }

  private static Bitmap ring(Context c, float f, int color) {
    Bitmap b = Bitmap.createBitmap(300, 300, Bitmap.Config.ARGB_8888);
    Canvas cv = new Canvas(b);
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setStyle(Paint.Style.STROKE);
    p.setStrokeWidth(13);
    p.setStrokeCap(Paint.Cap.ROUND);
    RectF r = new RectF(7, 7, 293, 293); /* stroke is 13 wide: the outer edge sits on the bitmap edge */
    p.setColor(c.getResources().getColor(R.color.nw_track));
    cv.drawArc(r, 0, 360, false, p);
    p.setColor(color);
    if (f > 0) cv.drawArc(r, -90, 360 * Math.min(f, 1f), false, p);
    return b;
  }

  /* a rounded bar, like the calorie bar in the app */
  private static float cl(float x) { return Math.max(0f, Math.min(1f, x)); }

  /* a rounded bar in the macro's own colour, as on the Calorie tab */
  private static Bitmap bar(Context c, float f, int color) {
    Bitmap b = Bitmap.createBitmap(480, 24, Bitmap.Config.ARGB_8888);
    Canvas cv = new Canvas(b);
    Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    p.setColor(c.getResources().getColor(R.color.nw_track));
    cv.drawRoundRect(new RectF(0, 0, 480, 24), 12, 12, p);
    p.setColor(color);
    if (f > 0) cv.drawRoundRect(new RectF(0, 0, Math.max(24, 480 * Math.min(f, 1f)), 24), 12, 12, p);
    return b;
  }

  private static int mix(int a, int b, float t) {
    t = Math.max(0f, Math.min(1f, t));
    return Color.argb(Math.round(Color.alpha(a) + (Color.alpha(b) - Color.alpha(a)) * t),
      Math.round(Color.red(a) + (Color.red(b) - Color.red(a)) * t),
      Math.round(Color.green(a) + (Color.green(b) - Color.green(a)) * t),
      Math.round(Color.blue(a) + (Color.blue(b) - Color.blue(a)) * t));
  }

  /* Calorie balance colours, by kcal left:
     above +400: the normal colour. +400 down to -100: a warning gradient that eases into yellow over the first 150 kcal
     and stays yellow. below -100: red. */
  private static int tintFor(Context c, int goal, int left) {
    int green = c.getResources().getColor(R.color.nw_green);
    if (goal <= 0 || left > 400) return green;
    if (left < -100) return c.getResources().getColor(R.color.nw_red);
    return mix(green, c.getResources().getColor(R.color.nw_yellow), (400 - left) / 150f);
  }

  /* the shapes: ring and bars at the given fractions, in the given colour */
  /* fill: how full each shape is drawn (0..1 is used). The ring takes the balance colour; each bar keeps its macro colour. */
  private static void paintShapes(RemoteViews v, Context c, float[] fill, int tint) {
    int[] b = { R.id.nw_mp_b, R.id.nw_mc_b, R.id.nw_mf_b, R.id.nw_mb_b, R.id.nw_ms_b };
    int[] col = { R.color.nw_m_pro, R.color.nw_m_carb, R.color.nw_m_fat, R.color.nw_m_fib, R.color.nw_m_sug };
    v.setImageViewBitmap(R.id.nw_ring, ring(c, cl(fill[0]), tint));
    for (int n = 0; n < 5; n++) v.setImageViewBitmap(b[n], bar(c, cl(fill[n + 1]), c.getResources().getColor(col[n])));
  }

  /* the number counts up or down with the ring */
  private static void paintNums(RemoteViews v, Context c, float[] n, int goal, int[] macroGoal) {
    int left = Math.round(n[0]);
    int[] tv = { R.id.nw_mp_v, R.id.nw_mc_v, R.id.nw_mf_v, R.id.nw_mb_v, R.id.nw_ms_v };
    for (int i = 0; i < 5; i++) {
      v.setTextViewText(tv[i], Math.round(n[i + 1]) + (macroGoal[i] > 0 ? "/" + macroGoal[i] : "") + " g");
      /* fibre is a minimum to reach, so passing it is not a warning */
      boolean over = i != 3 && macroGoal[i] > 0 && Math.round(n[i + 1]) > macroGoal[i];
      v.setTextColor(tv[i], c.getResources().getColor(over ? R.color.nw_red : R.color.nw_tx));
    }
  }

  @Override
  public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids, false); }

  void draw(final Context c, final AppWidgetManager m, final int[] ids, boolean animate) {
    if (ids.length == 0) return;
    scheduleMidnight(c);
    final SharedPreferences p = c.getSharedPreferences(PREFS, 0);
    String d = p.getString("d", "");
    boolean fresh = day(0).equals(d);
    int goal = p.getInt("goal", 0);
    int cal = fresh ? p.getInt("cal", 0) : 0;
    int allow = goal + (fresh ? p.getInt("burn", 0) : 0);
    final int left = allow - cal;
    int streak = fresh || (day(1).equals(d) && p.getInt("ok", 0) == 1) ? p.getInt("st", 0) : 0;
    float wt = p.getFloat("wt", 0f), cw = p.getFloat("cw", 0f), bmi = p.getFloat("bmi", 0f);

    /* normal (green) above +400 left, yellow warning from +400 to -100, red below -100 */
    int bg = R.drawable.nw_bg_green;
    String head = "On track today";
    if (goal <= 0) { head = "Open to set up"; }
    else if (left < -100) { bg = R.drawable.nw_bg_red; head = "Over your goal"; }
    else if (left <= 400) { bg = R.drawable.nw_bg_yellow; head = "Near your goal"; }
    final int tint = tintFor(c, goal, left);
    final int kcalGoal = goal;
    final int[] macroGoal = new int[5];
    final float[] toNum = { left, 0f, 0f, 0f, 0f, 0f };

    final RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_cal);
    v.setOnClickPendingIntent(R.id.nw_root, open(c, 0, null));
    v.setOnClickPendingIntent(R.id.nw_log, open(c, 1, "nourish://log"));
    v.setInt(R.id.nw_root, "setBackgroundResource", bg);
    v.setTextViewText(R.id.nw_head, head);
    /* current weight and BMI with its category dot, then the streak, to the right of the heading */
    SpannableStringBuilder body = new SpannableStringBuilder(cw > 0 ? String.format(Locale.US, "%.1f\\u2002kg", cw) : "");
    if (bmi > 0) {
      body.append(cw > 0 ? "\\u2002\\u00b7\\u2002" : "").append(String.format(Locale.US, "BMI\\u2002%.1f\\u2002", bmi));
      float shownBmi = Math.round(bmi * 10) / 10f;
      /* the same bands and colours as bmiCat() in the page */
      int dot = shownBmi < 18.5f ? 0xFF4A90D9 : shownBmi < 25f ? 0xFF3FAE6A : shownBmi < 30f ? 0xFFD9822B : 0xFFD2553F;
      int at = body.length();
      body.append("\\u25cf");
      body.setSpan(new ForegroundColorSpan(dot), at, body.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
    }
    v.setTextViewText(R.id.nw_body, body);
    v.setTextViewText(R.id.nw_streak, "\\uD83D\\uDD25\\u2002" + streak + "d");
    v.setTextViewText(R.id.nw_big, goal > 0 ? String.format(Locale.US, "%,d", Math.abs(left)) : "--");
    v.setTextViewText(R.id.nw_unit, left < 0 && goal > 0 ? "kcal over" : "kcal left");

    int[] t = { R.id.nw_mp, R.id.nw_mc, R.id.nw_mf, R.id.nw_mb, R.id.nw_ms };
    String[] key = { "p", "c", "f", "fb", "su" };
    String[] name = { "\\uD83C\\uDF57 Protein", "\\uD83C\\uDF5A Carbs", "\\uD83E\\uDD51 Fat", "\\uD83E\\uDD66 Fiber", "\\uD83C\\uDF6C Sugar" };
    final float[] to = new float[6];
    to[0] = allow > 0 ? (float) cal / allow : 0f;
    for (int n = 0; n < 5; n++) {
      int g = p.getInt("g" + key[n], 0), got = fresh ? p.getInt(key[n], 0) : 0;
      /* the heading and its figures are separate views, so the heading can have its own colour */
      v.setTextViewText(t[n], name[n]);
      macroGoal[n] = g;
      toNum[n + 1] = got;
      to[n + 1] = g > 0 ? (float) got / g : 0f;
    }
    v.setTextViewText(R.id.nw_foot, "Burned " + (fresh ? p.getInt("burn", 0) : 0) + " kcal");

    /* where the shapes are now: what was last drawn, or what was saved if the app was closed since */
    float[] from = shown;
    int fromTint = shownTint;
    if (from == null) {
      if (p.contains("ar")) {
        from = new float[] { p.getFloat("ar", 0f), p.getFloat("ab0", 0f), p.getFloat("ab1", 0f), p.getFloat("ab2", 0f), p.getFloat("ab3", 0f), p.getFloat("ab4", 0f) };
        fromTint = p.getInt("at", tint);
      } else { from = to; fromTint = tint; }
    }
    float[] fromNum = shownNum;
    if (fromNum == null) fromNum = p.contains("al")
        ? new float[] { p.getFloat("al", 0f), p.getFloat("an0", 0f), p.getFloat("an1", 0f), p.getFloat("an2", 0f), p.getFloat("an3", 0f), p.getFloat("an4", 0f) } : toNum;
    final float[] startNum = fromNum.clone();
    final int my = ++gen;
    final float[] start = from.clone();
    final int startTint = fromTint;
    boolean same = fromTint == tint;
    for (int n = 0; n < 6; n++) if (Math.abs(from[n] - to[n]) > 0.0005f) same = false;
    for (int n = 0; n < 6; n++) if (Math.abs(startNum[n] - toNum[n]) > 0.5f) same = false;
    shown = to.clone();
    shownTint = tint;
    shownNum = toNum.clone();
    p.edit().putFloat("al", toNum[0]).putFloat("an0", toNum[1]).putFloat("an1", toNum[2]).putFloat("an2", toNum[3]).putFloat("an3", toNum[4]).putFloat("an4", toNum[5]).putFloat("ar", to[0]).putFloat("ab0", to[1]).putFloat("ab1", to[2]).putFloat("ab2", to[3]).putFloat("ab3", to[4]).putFloat("ab4", to[5]).putInt("at", tint).apply();

    if (!animate || same) {
      paintShapes(v, c, to, tint);
      paintNums(v, c, toNum, kcalGoal, macroGoal);
      for (int id : ids) m.updateAppWidget(id, v);
      return;
    }
    /* heading and background change at once; the ring, bars and numbers glide from where they were */
    paintShapes(v, c, start, startTint);
    paintNums(v, c, startNum, kcalGoal, macroGoal);
    for (int id : ids) m.updateAppWidget(id, v);
    shown = start.clone();
    shownTint = startTint;
    shownNum = startNum.clone();
    for (int k = 1; k <= FRAMES; k++) {
      final int step = k;
      H.postDelayed(new Runnable() {
        @Override public void run() {
          if (my != gen) return;
          float x = (float) step / FRAMES;
          float e = 1f - (1f - x) * (1f - x) * (1f - x); /* ease out */
          float[] now = new float[6], fill = new float[6];
          for (int n = 0; n < 6; n++) {
            now[n] = start[n] + (to[n] - start[n]) * e;
            fill[n] = cl(start[n]) + (cl(to[n]) - cl(start[n])) * e;
          }
          int col = mix(startTint, tint, e);
          RemoteViews f = new RemoteViews(c.getPackageName(), R.layout.widget_cal);
          paintShapes(f, c, fill, col);
          float[] num = new float[6];
          for (int n = 0; n < 6; n++) num[n] = startNum[n] + (toNum[n] - startNum[n]) * e;
          paintNums(f, c, num, kcalGoal, macroGoal);
          try { m.partiallyUpdateAppWidget(ids, f); } catch (RuntimeException ex) { android.util.Log.e("NourishWidget", "frame failed", ex); }
          shown = now;
          shownTint = col;
          shownNum = num;
        }
      }, (long) k * FRAME_MS);
    }
  }
}
''')

# ---------- Capacitor plugin ----------
# addJavascriptInterface() only reaches the page if it lands before the WebView
# loads, which is a race we do not control. A registered Capacitor plugin is
# injected by the bridge itself, so window.Capacitor.Plugins.NourishWidget is
# always there. The JavascriptInterface below stays as a second route.
open(os.path.join(d, 'NourishWidgetPlugin.java'), 'w').write(pkg_line + '''

import android.content.Context;
import android.content.ComponentName;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NourishWidget")
public class NourishWidgetPlugin extends Plugin {

  @Override
  protected void handleOnResume() {
    super.handleOnResume();
    CalWidget.appOpen = true;
  }

  /* the home screen is showing now: play the change that was made in the app */
  @Override
  protected void handleOnStop() {
    super.handleOnStop();
    CalWidget.appOpen = false;
    final Context c = getContext().getApplicationContext();
    new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(new Runnable() {
      @Override public void run() { if (!CalWidget.appOpen) CalWidget.pushAll(c, true); }
    }, 250);
  }

  /* the page hands over today's figures after every save */
  @PluginMethod
  public void update(PluginCall call) {
    try {
      Context c = getContext();
      c.getSharedPreferences(CalWidget.PREFS, 0).edit()
        .putString("d", call.getString("d", ""))
        .putInt("cal", call.getInt("cal", 0))
        .putInt("burn", call.getInt("burn", 0))
        .putInt("goal", call.getInt("goal", 0))
        .putInt("n", call.getInt("n", 0))
        .putInt("gp", call.getInt("gp", 0))
        .putInt("gc", call.getInt("gc", 0))
        .putInt("gf", call.getInt("gf", 0))
        .putInt("fb", call.getInt("fb", 0))
        .putInt("gfb", call.getInt("gfb", 0))
        .putInt("su", call.getInt("su", 0))
        .putInt("gsu", call.getInt("gsu", 0))
        .putInt("p", call.getInt("p", 0))
        .putInt("c", call.getInt("c", 0))
        .putInt("f", call.getInt("f", 0))
        .putInt("st", call.getInt("st", 0))
        .putInt("ok", call.getInt("ok", 0))
        .putFloat("wt", call.getDouble("wt", 0.0).floatValue())
        .putFloat("cw", call.getDouble("cw", 0.0).floatValue())
        .putFloat("bmi", call.getDouble("bmi", 0.0).floatValue())
        .apply();
      CalWidget.pushAll(c, true);
      call.resolve();
    } catch (RuntimeException e) {
      call.reject("Could not update the calorie widget", e);
    }
  }

  /* everything App settings needs to describe the widget in one round trip */
  @PluginMethod
  public void status(PluginCall call) {
    try {
      Context c = getContext();
      JSObject o = new JSObject();
      o.put("placed", placed(c));
      o.put("providers", providers(c));
      o.put("canPin", canPin(c));
      call.resolve(o);
    } catch (RuntimeException e) {
      call.reject("Could not check the calorie widget", e);
    }
  }

  /* ask the launcher to drop one on the home screen */
  @PluginMethod
  public void pin(PluginCall call) {
    try {
      JSObject o = new JSObject();
      o.put("asked", requestPin(getContext()));
      call.resolve(o);
    } catch (RuntimeException e) {
      call.reject("Could not request a pinned calorie widget", e);
    }
  }

  static int placed(Context c) {
    int n = 0;
    for (Class<?> k : CalWidget.ALL) n += AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, k)).length;
    return n;
  }

  static int providers(Context c) {
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    ComponentName provider = new ComponentName(c, CalWidget.class);
    for (AppWidgetProviderInfo i : Build.VERSION.SDK_INT >= 26
        ? m.getInstalledProvidersForPackage(c.getPackageName(), null) : m.getInstalledProviders()) {
      if (provider.equals(i.provider)) return 1;
    }
    return 0;
  }

  static boolean canPin(Context c) {
    return Build.VERSION.SDK_INT >= 26
      && AppWidgetManager.getInstance(c).isRequestPinAppWidgetSupported();
  }

  static boolean requestPin(Context c) {
    return Build.VERSION.SDK_INT >= 26 && canPin(c)
      && AppWidgetManager.getInstance(c).requestPinAppWidget(new ComponentName(c, CalWidget.class), null, null);
  }
}
''')

# ---------- resources ----------
def put(path, body):
    open(os.path.join(res, path), 'w', encoding='utf-8').write('<?xml version="1.0" encoding="utf-8"?>\n' + body)

NS = 'xmlns:android="http://schemas.android.com/apk/res/android"'
def A(**k):
    return ' '.join('android:%s="%s"' % (n, v) for n, v in k.items())
def box(tag, kids, w='match_parent', h='wrap_content', **k):
    return '<%s %s>%s</%s>' % (tag, A(layout_width=w, layout_height=h, **k), kids, tag)
def text(i, t, size, color='tx', w='match_parent', **k):
    if i: k['id'] = '@+id/nw_' + i
    k.setdefault('gravity', 'center'); k.setdefault('textStyle', 'bold')
    return '<TextView %s />' % A(layout_width=w, layout_height='wrap_content', text=t, textSize='%dsp' % size, textColor='@color/nw_' + color, **k)
def img(i, **k):
    return '<ImageView %s />' % A(id='@+id/nw_' + i, **k)
def root(name, kids):
    xml = box('LinearLayout', kids, h='match_parent', id='@+id/nw_root', background='@drawable/nw_bg_green', padding='12dp', orientation='vertical')
    put('layout/widget_%s.xml' % name, xml.replace('<LinearLayout ', '<LinearLayout %s ' % NS, 1))

ring = img('ring', layout_width='match_parent', layout_height='match_parent', src='@drawable/nw_ring', padding='11dp', contentDescription='Calories against your goal')
mid = box('LinearLayout', text('emo', '\U0001F525', 12, includeFontPadding='false') + text('big', '2,135', 17, includeFontPadding='false') + text('unit', 'kcal left', 11, 'mu', textStyle='normal', includeFontPadding='false'), orientation='vertical', layout_gravity='center')
foot = text('foot', 'Burned 0 kcal', 11, 'mu', textStyle='normal', maxLines=1, ellipsize='end', layout_marginTop='4dp')
logb = text('log', '+ Add', 12, 'on', background='@drawable/nw_btn', minHeight='30dp', includeFontPadding='false', layout_marginTop='4dp')
left = box('LinearLayout', box('FrameLayout', ring + mid, h='0dp', layout_weight='1', layout_marginTop='4dp') + foot + logb,
           w='0dp', h='match_parent', layout_weight='1', orientation='vertical')
head = box('LinearLayout', text('head', 'On track today', 13, w='wrap_content', gravity='start', maxLines=1)
           + text('body', '72.4 kg  \u00b7  BMI 23.1', 10, 'mu', w='0dp', layout_weight='1', gravity='end', textStyle='normal', maxLines=1, ellipsize='end', layout_marginStart='10dp')
           + text('streak', '\U0001F525 1d', 10, 'mu', w='wrap_content', textStyle='normal', maxLines=1, layout_marginStart='10dp'),
           orientation='horizontal', gravity='center_vertical', paddingStart='8dp', paddingEnd='8dp')
macros = ''
gap = box('FrameLayout', '', h='0dp', layout_weight='1')
rows = (('mp', '\U0001F357 Protein'), ('mc', '\U0001F35A Carbs'), ('mf', '\U0001F951 Fat'), ('mb', '\U0001F966 Fiber'), ('ms', '\U0001F36C Sugar'))
for k, (i, label) in enumerate(rows):
    row = text(i, label, 12, 'hd', w='wrap_content', gravity='start', textStyle='normal', maxLines=1, includeFontPadding='false') \
        + text(i + '_v', '0 g', 12, 'tx', w='0dp', layout_weight='1', gravity='start', textStyle='normal', maxLines=1, ellipsize='end', layout_marginStart='6dp', includeFontPadding='false')
    if k: macros += gap  # equal stretchy space between the rows
    macros += box('LinearLayout', row, orientation='horizontal', **({'layout_marginTop': '4dp'} if k == 0 else {}))
    macros += img(i + '_b', layout_width='match_parent', layout_height='6dp', layout_marginTop='4dp', scaleType='fitXY', contentDescription=label[2:] + ' progress')
# the Add button is 30dp tall and the Sugar bar 6dp, so a 12dp spacer under the bar puts the bar's middle level with the button's middle
right = box('LinearLayout', macros + box('FrameLayout', '', h='12dp'), w='0dp', h='match_parent', layout_weight='1.35', layout_marginStart='10dp', orientation='vertical')
root('cal', head + box('LinearLayout', left + right, h='0dp', layout_weight='1', orientation='horizontal'))

def shape(name, inner, radius=None, kind='rectangle'):
    r = '<corners android:radius="%s" />' % radius if radius else ''
    put('drawable/%s.xml' % name, '<shape %s android:shape="%s">%s%s</shape>\n' % (NS, kind, inner, r))
for n in ('green', 'yellow', 'red'):
    shape('nw_bg_' + n, '<gradient android:angle="315" android:startColor="@color/nw_tint_%s" android:endColor="@color/nw_bg" />' % n, '26dp')
shape('nw_btn', '<solid android:color="@color/nw_btn" />', '16dp')
put('drawable/nw_ring.xml', '<shape %s android:shape="oval"><stroke android:width="4dp" android:color="@color/nw_track" /></shape>\n' % NS)

def colors(folder, values, extra=''):
    put(folder + '/nw_widget.xml', '<resources>' + ''.join('<color name="nw_%s">#%s</color>' % kv for kv in values.items()) + extra + '</resources>\n')
names = [('cal', 'calories', 'Calories, macros, streak and weight, with an Add button.', 4, 2, 250, 110)]
colors('values', dict(bg='FFFFFF', tx='1B1A24', hd='000000', mu='6F6E7C', ac='6D4AFF', btn='6D4AFF', on='FFFFFF', over='CC2D4F', track='EDEBF4',
       m_pro='1FA99A', m_carb='E3A248', m_fat='E57C6C', m_fib='6DA544', m_sug='D2578F', carb='B7740F', fat='C4487A', green='1F9D5B', yellow='C98A00', red='D13B3B', tint_green='F2FBF6', tint_yellow='FFFAEC', tint_red='FFF5F5'),
       ''.join('<string name="nw_label_%s">Nourish %s</string><string name="nw_desc_%s">%s</string>' % (n, l, n, t.replace("'", "\\'")) for n, l, t, *_ in names))
colors('values-night', dict(bg='1E1C27', tx='F1F0F8', hd='F1F0F8', mu='A3A1B3', ac='A995FF', btn='6D4AFF', on='FFFFFF', over='FF7A93', track='322F40',
       m_pro='4FD1C0', m_carb='EAB463', m_fat='EE9183', m_fib='9DD36F', m_sug='F08CB8', carb='EFB65A', fat='F08FAE', green='4FD18B', yellow='F2C14E', red='FF7A7A', tint_green='1E252A', tint_yellow='262326', tint_red='281F28'))
for n, l, t, cw, ch, mw, mh in names:
    put('xml/widget_%s_info.xml' % n, '<appwidget-provider %s %s />\n' % (NS, A(minWidth='%ddp' % mw, minHeight='%ddp' % mh, targetCellWidth=cw, targetCellHeight=ch,
        description='@string/nw_desc_' + n, initialLayout='@layout/widget_' + n, previewLayout='@layout/widget_' + n,
        previewImage='@mipmap/ic_launcher', resizeMode='horizontal|vertical', widgetCategory='home_screen', updatePeriodMillis=0)))

# ---------- manifest ----------
mf = 'android/app/src/main/AndroidManifest.xml'
s = open(mf).read()
for perm in ('android.permission.SCHEDULE_EXACT_ALARM', 'android.permission.RECEIVE_BOOT_COMPLETED'):
    if perm not in s and '<application' in s:
        s = s.replace('<application', '<uses-permission android:name="%s" />\n    <application' % perm, 1)
for cls, n in (('CalWidget', 'cal'),):
    if cls in s: continue
    acts = ''.join('<action android:name="%s" />' % a for a in ('android.appwidget.action.APPWIDGET_UPDATE', 'android.intent.action.DATE_CHANGED', 'android.intent.action.TIME_SET', 'android.intent.action.TIMEZONE_CHANGED', 'android.intent.action.BOOT_COMPLETED', 'android.intent.action.MY_PACKAGE_REPLACED'))
    rec = ('<receiver android:name="%s.%s" android:label="@string/nw_label_%s" android:exported="true"><intent-filter>%s</intent-filter>'
           '<meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_%s_info" /></receiver>\n    </application>') % (pk, cls, n, acts, n)
    if '</application>' not in s: sys.exit('Could not add widgets to AndroidManifest.xml')
    s = s.replace('</application>', rec, 1)
open(mf, 'w').write(s)

# ---------- JS bridge in MainActivity ----------
if 'WidgetBridge' not in src:
    bridge = '''  /* the page keeps the widget fed: update() on every save, pin() from App settings */
  public class WidgetBridge {
    @android.webkit.JavascriptInterface
    public void update(String json) {
      try {
        org.json.JSONObject o = new org.json.JSONObject(json);
        getSharedPreferences(CalWidget.PREFS, 0).edit()
          .putString("d", o.optString("d", ""))
          .putInt("cal", o.optInt("cal", 0))
          .putInt("burn", o.optInt("burn", 0))
          .putInt("goal", o.optInt("goal", 0))
          .putInt("n", o.optInt("n", 0))
          .putInt("gp", o.optInt("gp", 0))
          .putInt("gc", o.optInt("gc", 0))
          .putInt("gf", o.optInt("gf", 0))
          .putInt("fb", o.optInt("fb", 0))
          .putInt("gfb", o.optInt("gfb", 0))
          .putInt("su", o.optInt("su", 0))
          .putInt("gsu", o.optInt("gsu", 0))
          .putInt("p", o.optInt("p", 0))
          .putInt("c", o.optInt("c", 0))
          .putInt("f", o.optInt("f", 0))
        .putInt("st", o.optInt("st", 0))
        .putInt("ok", o.optInt("ok", 0))
          .putFloat("wt", (float) o.optDouble("wt", 0))
          .putFloat("cw", (float) o.optDouble("cw", 0))
          .putFloat("bmi", (float) o.optDouble("bmi", 0))
          .apply();
        CalWidget.pushAll(MainActivity.this, true);
      } catch (Exception e) {}
    }
    @android.webkit.JavascriptInterface
    public int providers() {
      return NourishWidgetPlugin.providers(MainActivity.this);
    }
    @android.webkit.JavascriptInterface
    public int count() {
      return NourishWidgetPlugin.placed(MainActivity.this);
    }
    @android.webkit.JavascriptInterface
    public boolean canPin() {
      return NourishWidgetPlugin.canPin(MainActivity.this);
    }
    @android.webkit.JavascriptInterface
    public boolean pin() {
      return NourishWidgetPlugin.requestPin(MainActivity.this);
    }
  }

'''
    anchor = '  @Override\n  public void onCreate(Bundle savedInstanceState) {'
    if anchor not in src:
        sys.exit('MainActivity.java does not look like the one scripts/badge.py writes')
    src = src.replace(anchor, bridge + anchor, 1)
    # registerPlugin must run before super.onCreate, before the WebView is built
    sup = '  public void onCreate(Bundle savedInstanceState) {\n    super.onCreate(savedInstanceState);'
    if sup not in src:
        sys.exit('Could not find super.onCreate to register the widget plugin before')
    src = src.replace(sup,
        '  public void onCreate(Bundle savedInstanceState) {\n'
        '    registerPlugin(NourishWidgetPlugin.class);\n'
        '    super.onCreate(savedInstanceState);', 1)
    reg = '    try { getBridge().getWebView().addJavascriptInterface(new StatusBridge(), "NourishStatus"); } catch (Exception e) {}'
    if reg not in src:
        sys.exit('Could not find where to register the widget bridge')
    src = src.replace(reg, reg + '\n    try { getBridge().getWebView().addJavascriptInterface(new WidgetBridge(), "NourishWidget"); } catch (Exception e) {}', 1)
    open(act, 'w').write(src)

# ---------- self check: nothing silently half-applied ----------
for f in (os.path.join(d, 'CalWidget.java'),
          os.path.join(res, 'layout', 'widget_cal.xml'),
          os.path.join(res, 'xml', 'widget_cal_info.xml'),
          os.path.join(res, 'values', 'nw_widget.xml')):
    if not os.path.exists(f):
        sys.exit('widget file was not written: ' + f)
if 'CalWidget' not in open(mf).read():
    sys.exit('CalWidget receiver missing from AndroidManifest.xml - the widget would not appear in the launcher')
_act = open(act).read()
if 'registerPlugin(NourishWidgetPlugin.class)' not in _act:
    sys.exit('NourishWidgetPlugin is not registered in MainActivity.java - the page could not reach the widget')
if 'NourishWidget' not in _act:
    sys.exit('NourishWidget bridge missing from MainActivity.java - App settings > Add would do nothing')
if not os.path.exists(os.path.join(d, 'NourishWidgetPlugin.java')):
    sys.exit('NourishWidgetPlugin.java was not written')

print('calorie widget added for', pk)
