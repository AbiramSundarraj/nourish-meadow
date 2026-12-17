import os
d='android/app/src/main/res/drawable'
os.makedirs(d,exist_ok=True)
open(d+'/ic_stat_cal.xml','w').write('<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:strokeColor="#FFFFFF" android:strokeWidth="3" android:strokeLineCap="round" android:strokeLineJoin="round" android:fillColor="#00000000" android:pathData="M6.5 19V5L17.5 19V5"/></vector>')
