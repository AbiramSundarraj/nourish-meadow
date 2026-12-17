p='android/app/src/main/AndroidManifest.xml'
s=open(p).read()
f='<intent-filter><action android:name="android.intent.action.VIEW"/><category android:name="android.intent.category.DEFAULT"/><category android:name="android.intent.category.BROWSABLE"/><data android:scheme="com.nourish.caltracker"/></intent-filter>'
assert '</activity>' in s
if 'com.nourish.caltracker"/>' not in s:
    s=s.replace('</activity>',f+'</activity>',1)
open(p,'w').write(s)
