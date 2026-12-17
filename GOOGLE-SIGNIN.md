# Google sign-in and Drive sync

This guide covers the Google Cloud setup, building and installing the Android app, signing in,
and what to expect when updating or changing phones.

## What this does

- "Gmail login" means signing in with a Google account. Nourish does **not** read or send email.
- Nourish requests `openid`, `email`, `profile`, and
  `https://www.googleapis.com/auth/drive.appdata`. The Drive scope is for a hidden app-data
  folder; the app cannot browse your regular Drive files.
- Your data is saved on the phone first. When signed in, Nourish backs up changes to Google Drive
  automatically. The sync UI also has **Sync now** and **Restore from Google**.
- The app-data folder is not shown in the normal Drive file list. Uninstalling Nourish removes its
  local copy, but does not itself delete the Drive backup. You can revoke the app's Google access
  from your Google Account security settings.

## Current Nourish OAuth settings

These are the settings for the current Android app:

| Setting | Value |
|---|---|
| App name | `Nourish` |
| Android package name | `com.nourish.caltracker` |
| Android OAuth client ID | `738009441626-4hmr150h0l3jvgd527ihbljusi004h97.apps.googleusercontent.com` |
| SHA-1 fingerprint | `3F:D1:4C:BA:C9:56:D4:25:D1:BA:2D:22:4A:91:C1:58:BD:9A:D3:B0` |
| Redirect URI | `com.nourish.caltracker:/oauth2redirect` |

The client ID is already the default in `www/js/18-google-sync.js`; you do not need to add it on the phone.
It is a public Android client ID, not a password or client secret. There is no in-app override;
change `DEF_CID` in `www/js/18-google-sync.js` and rebuild to use a different client.

The package name changed from the earlier app ID. The first APK with this package installs as a
separate app; it does not replace or uninstall the earlier app.

## Native account pop-up (Web client ID)

Sign-in first tries Android's own "Choose an account" pop-up (through `@capgo/capacitor-social-login`,
patched into `MainActivity` by `scripts/social.py`), then Google's "allow Drive access" pop-up. If that
fails for any reason other than you cancelling, the app falls back to the browser sign-in above.

- The pop-up needs a second OAuth client of type **Web application** in the same Google Cloud project.
  It is only an ID: no secret, no redirect URIs. It is `WEB_CID` in `www/js/18-google-sync.js`.
- No scopes are attached to a client. The Drive scope comes from **Data Access**, as before.
- The native flow has no refresh token: the access token lasts about an hour, and the app quietly asks
  Google for a new one when needed (no pop-up while the account is still approved).
- Sign-out also signs the account out of the plugin.

## Google Cloud setup

Use the Google Cloud project where you created the Android OAuth client.

1. **Enable Google Drive API:** in the Cloud Console, open **APIs & Services → Library**, find
   **Google Drive API**, and enable it. OAuth sign-in may succeed without this, but Drive sync
   will fail.
2. **Configure Branding:** open **Google Auth Platform → Branding**. Use `Nourish` as the app name
   and provide support and developer contact email addresses. A logo is optional.
3. **Configure Audience:** open **Google Auth Platform → Audience** and select **External**
   unless this is restricted to users in your Google Workspace organization.
   - In **Testing**, add each Google account under **Test users**. Google limits refresh tokens
     for an app in Testing to about seven days, so you may need to sign in again weekly.
   - For continued use without the Testing token-expiry limit, use **Publish app** to move the
     app to **In production**. Google may still show an unverified-app warning; follow the
     on-screen **Advanced → Go to Nourish** option if offered. Check the current Google Auth
     Platform requirements before making the app available to other people.
4. **Configure Data Access:** open **Google Auth Platform → Data Access** and ensure the app
   requests `openid`, `email`, `profile`, and
   `https://www.googleapis.com/auth/drive.appdata`. Add the Drive scope if it is missing.
5. **Check the Android client:** under **Google Auth Platform → Clients**, confirm there is an
   OAuth client of type **Android** with the package name and SHA-1 in the table above. In its
   advanced settings, **Enable custom URI scheme** must be checked. The client name is only a
   label for you. Leave **Use this client for an AI-powered agent** unchecked. No client secret
   is used by this Android app.

The app requests only the scopes above; it does not need Gmail scopes. The Drive app-data scope is
classified as non-sensitive by Google. Google can change its policies, so follow any current
requirements shown for your project in the Cloud Console.

## Build and install the updated app

The OAuth client ID and app package are already set in the source. To build the APK:

1. Push the updated source to the repository's `main` branch, or open **GitHub → Actions** and
   run **Build APK** with **Run workflow**.
2. Wait for the workflow to succeed. Download the `nourish-apk` artifact from that run.
3. Install the APK on Android. The first `com.nourish.caltracker` build appears separately from
   the older package-name app. Keep the older app installed until you have checked your data.

The workflow signs APKs with `keystore/debug.keystore` and checks that the signature matches.
Keep that keystore in the repository; replacing it changes the signing identity and prevents
Android from installing a later APK as an update. The SHA-1 above is for this key. A Play Store
release signed with a different key needs its own matching OAuth Android client.

## Sign in and verify sync

1. Open Nourish. Fresh installations show the Nourish icon, name and **Sign in with Google**
   before profile setup. Existing users can tap **Sign in with Google** in **Settings**.
2. Tap **Sign in with Google** and choose an account listed as a test user if the app is still in
   Testing.
3. Review Google's consent prompt. If an unverified-app warning appears, use the on-screen
   advanced option to continue only if you recognize this is your own Nourish app.
4. Return to Nourish. The app checks Drive before allowing uploads, regardless of the local
   profile's timestamp. If a backup exists, choose **Restore backup** to replace this device's
   data, including your profile, and go directly to the app. Returning users do not get the
   new-user tour, including when restoring older backups. **Not now** signs out without changing
   the cloud backup. A failed backup check does not enable uploads; retry before continuing.
5. If no backup exists, complete profile setup to start fresh. The guided tour follows setup
   for new users only. **Continue offline** skips Google and keeps data on this device.
   After setup or restore, changes back up automatically; **Sync now** uploads manually.

If a previous installation already backed up data under this same Google project and account,
signing into the new app offers to restore that cloud copy. Check the restored entries before continuing.
Data that exists only on the old app's phone installation does not move just because you sign in
to the new app. Keep the old app installed until the data is confirmed. There is no local export;
backup and restore are the **Back up now** and **Restore** rows in **Settings**. Once signed in,
every change is also backed up automatically (retried when offline).

When signed in, updates using the same package name and signing key install over the current app,
preserving its local data and sign-in state. The first installation with the renamed package is
the exception: it is separate from the older app. On a new phone or after clearing app storage,
sign in with the same Google account to restore a Drive backup. If Google expires the token while
the app is in Testing, the app may say **Sign in again to sync**; local data remains on the phone.

## Troubleshooting

| Symptom | What to check |
|---|---|
| `access_denied` or account not allowed | In **Audience**, add that Google account as a test user, or move the app out of Testing. |
| `invalid_request` during sign-in | Confirm this is an **Android** client, the custom URI scheme option is enabled, and package name and SHA-1 match the table above. |
| Sign-in succeeds but Drive sync fails | Confirm Google Drive API is enabled in the same project and `drive.appdata` is included in Data Access. Check the sync status in Profile. |
| Sign-in works, but no old entries appear | The old installation may not have backed up to this same Google project/account. Keep it installed; local-only data is not transferred automatically. |
| Signed out after roughly a week | The OAuth consent app is probably still in Testing. Sign in again, or move it to In production if appropriate. |
| Android refuses to install an update | Check that package name and signing key are unchanged. Installations signed with different keys cannot update each other. |

Google's custom URI scheme option is required by the current app's redirect flow. Google documents
custom schemes as less secure than its recommended Android redirect approaches; another app could
register the same scheme. If this becomes a concern or Google changes support for the flow, the
sign-in implementation should be migrated to a supported Android OAuth library rather than
changing the package name or fingerprint.

## References

- [Google Drive API: Store application-specific data](https://developers.google.com/workspace/drive/api/guides/appdata)
- [Google Identity: OAuth 2.0 for native apps](https://developers.google.com/identity/protocols/oauth2/native-app)
- [Google Cloud: OAuth consent screen setup](https://support.google.com/googleapi/answer/6158849?hl=en)
- [AppAuth for Android](https://github.com/openid/AppAuth-Android)
