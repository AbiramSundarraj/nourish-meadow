p='android/app/src/main/AndroidManifest.xml'
s=open(p).read()
perm='<uses-permission android:name="android.permission.USE_BIOMETRIC"/>'
if 'USE_BIOMETRIC' not in s:
    assert '<application' in s
    s=s.replace('<application',perm+'<application',1)
open(p,'w').write(s)

# Native Google sign-in needs MainActivity prepared too (scripts/social.py). It is chained from here so that a
# build that still uses an older workflow file, one without a separate social.py step, gets it as well.
# social.py does nothing when it has already run.
import os, runpy
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'social.py'), run_name='__main__')
