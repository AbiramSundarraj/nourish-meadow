# Makes every build installable over the previous one:
#  1. versionCode = current time in seconds, so it always rises (even if the repo or run counter is reset)
#  2. the APK is always signed with keystore/debug.keystore (same signature every time)
import os,re,sys,time
ks=os.path.abspath('keystore/debug.keystore')
if not os.path.exists(ks):
    sys.exit('keystore/debug.keystore is missing. Commit the keystore folder, otherwise every build gets a new signature and cannot update the old app.')
p='android/app/build.gradle'
s=open(p).read()
vc=int(time.time())
run=os.environ.get('GITHUB_RUN_NUMBER','0')
s,n1=re.subn(r'versionCode\s+\d+','versionCode %d'%vc,s,count=1)
s,n2=re.subn(r'versionName\s+"[^"]*"','versionName "1.%s"'%run,s,count=1)
if not(n1 and n2):sys.exit('Could not set versionCode/versionName in build.gradle')
s+='''

android {
    signingConfigs {
        debug {
            storeFile file("%s")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
    }
    buildTypes {
        debug { signingConfig signingConfigs.debug }
    }
}
'''%ks.replace('\\','/')
open(p,'w').write(s)
print('versionCode',vc,'signed with',ks)
