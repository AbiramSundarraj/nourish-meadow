# Native Google sign-in ("Choose an account" pop-up) through @capgo/capacitor-social-login, plus a silent token
# request so reopening the app never shows an account chooser again.
#  1. MainActivity says it is "modified for the plugin" and hands Google's Drive-access pop-up result back to it.
#  2. NourishAuthPlugin (written here): asks Android's authorization service for a fresh Drive access token for
#     the already-approved account, with no UI. It rejects with "needs-ui" instead of ever showing a pop-up.
# Run after scripts/badge.py (which writes MainActivity.java) and scripts/widget.py. Safe to run twice.
import glob, re, sys, os

fs = glob.glob('android/app/src/main/java/**/MainActivity.java', recursive=True)
if not fs:
    sys.exit('MainActivity.java not found, so native Google sign-in cannot be added. Run scripts/badge.py first.')
p = fs[0]
d = os.path.dirname(p)
s = open(p).read()
pkg_line = [l for l in s.splitlines() if l.startswith('package ')][0]

# ---------- 1. MainActivity prepared for the plugin ----------
if 'ModifiedMainActivityForSocialLoginPlugin' not in s:
    decl = 'public class MainActivity extends BridgeActivity {'
    if decl not in s:
        sys.exit('MainActivity.java does not look like the one scripts/badge.py writes')
    imports = ('import com.getcapacitor.Plugin;\n'
               'import com.getcapacitor.PluginHandle;\n'
               'import ee.forgr.capacitor.social.login.GoogleProvider;\n'
               'import ee.forgr.capacitor.social.login.ModifiedMainActivityForSocialLoginPlugin;\n'
               'import ee.forgr.capacitor.social.login.SocialLoginPlugin;\n')
    anchor = 'import com.getcapacitor.BridgeActivity;\n'
    if anchor not in s:
        sys.exit('Could not find the BridgeActivity import in MainActivity.java')
    s = s.replace(anchor, anchor + imports, 1)
    body = '''public class MainActivity extends BridgeActivity implements ModifiedMainActivityForSocialLoginPlugin {
  /* Google's "allow access to Drive" pop-up returns here; pass it on to the sign-in plugin. */
  @Override
  public void onActivityResult(int requestCode, int resultCode, Intent data) {
    super.onActivityResult(requestCode, resultCode, data);
    if (requestCode >= GoogleProvider.REQUEST_AUTHORIZE_GOOGLE_MIN
        && requestCode < GoogleProvider.REQUEST_AUTHORIZE_GOOGLE_MAX) {
      PluginHandle handle = getBridge().getPlugin("SocialLogin");
      if (handle == null) return;
      Plugin plugin = handle.getInstance();
      if (!(plugin instanceof SocialLoginPlugin)) return;
      ((SocialLoginPlugin) plugin).handleGoogleLoginIntent(requestCode, data);
    }
  }

  @Override
  public void IHaveModifiedTheMainActivityForTheUseWithSocialLoginPlugin() {}
'''
    s = s.replace(decl, body, 1)

# ---------- 2. silent token plugin ----------
open(os.path.join(d, 'NourishAuthPlugin.java'), 'w').write(pkg_line + '''

import android.accounts.Account;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.Scope;
import java.util.Collections;

@CapacitorPlugin(name = "NourishAuth")
public class NourishAuthPlugin extends Plugin {

  /* A fresh Drive access token for an account that already approved this app. Never shows anything. */
  @PluginMethod
  public void token(PluginCall call) {
    try {
      AuthorizationRequest.Builder b = AuthorizationRequest.builder()
          .setRequestedScopes(Collections.singletonList(new Scope("https://www.googleapis.com/auth/drive.appdata")));
      String email = call.getString("email", "");
      if (email != null && email.length() > 0) b.setAccount(new Account(email, "com.google"));
      Identity.getAuthorizationClient(getContext()).authorize(b.build())
          .addOnSuccessListener(r -> {
            if (r.hasResolution() || r.getAccessToken() == null) {
              call.reject("needs-ui");
              return;
            }
            JSObject o = new JSObject();
            o.put("token", r.getAccessToken());
            call.resolve(o);
          })
          .addOnFailureListener(e -> call.reject("auth: " + e.getMessage()));
    } catch (RuntimeException e) {
      call.reject("auth: " + e.getMessage());
    }
  }
}
''')
if 'registerPlugin(NourishAuthPlugin.class)' not in s:
    sup = '    super.onCreate(savedInstanceState);'
    if sup not in s:
        sys.exit('Could not find super.onCreate in MainActivity.java to register NourishAuthPlugin before')
    s = s.replace(sup, '    registerPlugin(NourishAuthPlugin.class);\n' + sup, 1)
open(p, 'w').write(s)

# the plugin's own dependency is not visible to the app, so the app asks for it too
g = 'android/app/build.gradle'
if os.path.exists(g):
    t = open(g).read()
    if 'play-services-auth' not in t:
        t, n = re.subn(r'(^dependencies\s*\{)', r"\1\n    implementation 'com.google.android.gms:play-services-auth:21.3.0'", t, count=1, flags=re.M)
        if not n:
            sys.exit('Could not add play-services-auth to android/app/build.gradle')
        open(g, 'w').write(t)
else:
    sys.exit('android/app/build.gradle not found, so play-services-auth cannot be added')

t = open(p).read()
for need in ('implements ModifiedMainActivityForSocialLoginPlugin', 'handleGoogleLoginIntent',
             'import ee.forgr.capacitor.social.login.GoogleProvider;', 'registerPlugin(NourishAuthPlugin.class)'):
    if need not in t:
        sys.exit('social login patch was not applied: missing ' + need)
print('MainActivity prepared for native Google sign-in; silent token plugin added')
