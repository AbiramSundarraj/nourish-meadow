# Static status notification, the way battery apps do it:
#  - a small foreground service owns ONE notification (calories + pinned habits)
#  - Android never shows the snooze button on a foreground-service notification
#  - its channel "status3" has the launcher dot (badge) switched off
# Run after scripts/badge.py (which writes MainActivity and the JS bridge that starts this service).
import glob,os,re,sys
fs=glob.glob('android/app/src/main/java/**/MainActivity.java',recursive=True)
if not fs:
    print('WARNING: MainActivity.java not found, status service not added');sys.exit(0)
d=os.path.dirname(fs[0])
pkg=[l for l in open(fs[0]).read().splitlines() if l.startswith('package ')][0]
pk=pkg.split()[1].rstrip(';')
open(os.path.join(d,'StatusService.java'),'w').write(pkg+'''

import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

public class StatusService extends Service {
  static final int ID = 4242;

  @Override public IBinder onBind(Intent i) { return null; }

  @Override
  public int onStartCommand(Intent in, int flags, int startId) {
    if (in != null && "stop".equals(in.getAction())) {
      if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE); else stopForeground(true);
      stopSelf();
      return START_NOT_STICKY;
    }
    SharedPreferences p = getSharedPreferences("nstatus", 0);
    String t = in != null ? in.getStringExtra("t") : null, b = in != null ? in.getStringExtra("b") : null;
    if (t == null) { t = p.getString("t", "Nourish"); b = p.getString("b", ""); }
    else p.edit().putString("t", t).putString("b", b == null ? "" : b).apply();
    try {
      Notification n = build(t, b == null ? "" : b);
      if (Build.VERSION.SDK_INT >= 34) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
      else startForeground(ID, n);
    } catch (Exception e) { stopSelf(); }
    return START_STICKY;
  }

  private Notification build(String t, String b) {
    Intent li = getPackageManager().getLaunchIntentForPackage(getPackageName());
    PendingIntent pi = PendingIntent.getActivity(this, 0, li, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, "status3") : new Notification.Builder(this);
    int nl = b.indexOf('\\n');
    nb.setSmallIcon(getResources().getIdentifier("ic_stat_cal", "drawable", getPackageName()))
      .setColor(0xFF7A6FD6)
      .setContentTitle(t)
      .setContentText(nl >= 0 ? b.substring(0, nl) : b)
      .setStyle(new Notification.BigTextStyle().bigText(b))
      .setOngoing(true)
      .setShowWhen(false)
      .setOnlyAlertOnce(true)
      .setContentIntent(pi);
    if (Build.VERSION.SDK_INT >= 31) nb.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
    return nb.build();
  }
}
''')
m='android/app/src/main/AndroidManifest.xml'
s=open(m).read()
for perm in ['android.permission.FOREGROUND_SERVICE','android.permission.FOREGROUND_SERVICE_SPECIAL_USE','android.permission.POST_NOTIFICATIONS']:
    if perm not in s:
        s=s.replace('</manifest>','    <uses-permission android:name="%s" />\n</manifest>'%perm,1)
if 'StatusService' not in s:
    svc=('<service android:name="%s.StatusService" android:exported="false" android:foregroundServiceType="specialUse">'
         '<property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="Shows the user\'s own daily calorie and habit status, pinned at their request" />'
         '</service>')%pk
    n=re.subn(r'</application>',svc+'\n    </application>',s,count=1)
    if not n[1]:sys.exit('Could not add StatusService to AndroidManifest.xml')
    s=n[0]
open(m,'w').write(s)
print('status service added for',pk)
