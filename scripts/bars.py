import re,os
r='android/app/src/main/res'
os.makedirs(r+'/values-night',exist_ok=True)
# barBg is the page background (--bg), navBg the bottom tab bar
def w(p,c,l,n):open(p,'w').write('<?xml version="1.0" encoding="utf-8"?><resources><color name="barBg">%s</color><color name="navBg">%s</color><bool name="lightBars">%s</bool></resources>'%(c,n,l))
w(r+'/values/bars.xml','#fcfcfe','true','#ffffff');w(r+'/values-night/bars.xml','#16151d','false','#1b1a24')
p=r+'/values/styles.xml';s=open(p).read()
it='<item name="android:statusBarColor">@color/barBg</item><item name="android:navigationBarColor">@color/navBg</item><item name="android:windowLightStatusBar">@bool/lightBars</item><item name="android:windowLightNavigationBar">@bool/lightBars</item>'
n=re.sub(r'(<style name="AppTheme\.NoActionBar"[^>]*>)',lambda m:m.group(1)+it,s,count=1)
if n==s:print('WARNING: theme not found, system bars not themed')
# launch (splash) theme: one flat colour from top to bottom, same as the app's first screen, no Capacitor splash image
li='<item name="android:statusBarColor">@color/barBg</item><item name="android:navigationBarColor">@color/barBg</item><item name="android:windowLightStatusBar">@bool/lightBars</item><item name="android:windowLightNavigationBar">@bool/lightBars</item>'
m=re.search(r'<style name="AppTheme\.NoActionBarLaunch"([^>]*)>(.*?)</style>',n,re.S)
if not m:print('WARNING: launch theme not found, splash colours unchanged')
else:
    body=re.sub(r'<item name="android:background">[^<]*</item>','<item name="android:background">@color/barBg</item>',m.group(2))
    if 'android:background' not in body:body+='<item name="android:background">@color/barBg</item>'
    if 'SplashScreen' in m.group(1) and 'windowSplashScreenBackground' not in body:body+='<item name="windowSplashScreenBackground">@color/barBg</item>'
    n=n[:m.start(2)]+li+body+n[m.end(2):]
if n!=s:open(p,'w').write(n)
