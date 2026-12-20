# Google sign-in and sync (one time)
**Full step-by-step guide, matching the current Google Cloud console: [GOOGLE-SIGNIN.md](GOOGLE-SIGNIN.md).**
The console has moved: *APIs & Services > OAuth consent screen* is now its own product,
**Google Auth Platform**, with separate Branding, Audience, Clients and Data Access pages.
Short version:
1. Enable **Google Drive API** in the Google Cloud project containing the Android OAuth client.
2. In **Google Auth Platform → Audience**, add your account as a **Test user** while the app is
   in Testing. Testing refresh tokens expire after about 7 days. Move the app to **In production**
   to avoid this limit, following any current Google requirements.
3. Ensure **Data Access** includes `openid`, `email`, `profile`, and
   `https://www.googleapis.com/auth/drive.appdata`.
4. The Android client must use package `com.nourish.caltracker`, SHA-1
   `3F:D1:4C:BA:C9:56:D4:25:D1:BA:2D:22:4A:91:C1:58:BD:9A:D3:B0`, and have **Enable custom URI
   scheme** checked. The client ID is already built into `www/index.html`.
5. Push to `main` or run **Build APK** from GitHub Actions, download the `nourish-apk` artifact,
   install it and sign in from **Settings → Sign in with Google**. Keep the older app installed until you
   have confirmed any data you need was restored.

The app stores data locally first and backs it up to a hidden Google Drive app-data folder when
signed in; it does not access Gmail. A new package-name installation is separate from the older
app, and local-only data does not transfer automatically. See [GOOGLE-SIGNIN.md](GOOGLE-SIGNIN.md)
for the client details, install steps, and troubleshooting.

# Updating the app
Every build is signed with `keystore/debug.keystore` and its versionCode is the build time, so a new APK installs over an older build with the same package name and signing key. Keep the `keystore` folder in your repo (the build stops with an error if it is missing).
The first APK with the `com.nourish.caltracker` package installs as a separate app from builds made before the rename. Local-only data does not transfer automatically; keep the old installation until you have confirmed your data is available in the new one. The Android OAuth client for the new package is already configured as described in [GOOGLE-SIGNIN.md](GOOGLE-SIGNIN.md).
If Android refuses an update because its signing key differs, the old app must be removed before installing the differently signed APK. Removing it also removes its local-only data, so do not do this until you have confirmed that data is backed up or is no longer needed. There is no local export; backup and restore are the **Back up now** and **Restore** rows in Settings.

# App lock
The app asks for your fingerprint, face or screen lock when it opens and after 30 seconds in the background. Turn it off in Settings > App settings. If the phone has no screen lock set, the app opens without asking.

# First launch and My foods
- On first launch the login screen plays a short entrance: the forest-green hero fills from the top, then the avocado logo pops in, then **Get started**, **Sign in with Google** and **Continue without an account** rise into place (skipped when animations are off or the phone prefers reduced motion). **Get started** and **Continue without an account** open the short profile setup. Sign-in
  checks for a backup before uploading anything. If found, the same screen shows one card asking to restore; choose **Restore backup** to restore your profile and data and open the Calorie tab without setup or the new-user tour. **Not now** signs out and leaves the cloud backup unchanged. With no backup (or offline), complete the short profile setup, then take the new-user tour. Existing users are not asked to set up again.
- Foods the app does not know are looked up by the AI (when AI lookup is on in Settings > App settings). The app then asks to save the food with its nutrition. Saved foods live in Profile > My foods, sync with Google, and are used before any AI call next time.
- Foods saved without AI (offline, or entered by hand) are marked "not checked". They are cross-checked with the AI automatically once AI lookup is on and the phone is online, and the numbers in the library and in logs that used them are updated.
- Every online food addition, edit and manual reanalysis with AI lookup on gets a second, independent AI review of the original text, including brand, product size, container count and portion weight, not just calories per 100 g. Brand identity stays in the saved food; size stays in its amount. Online entries are reviewed even if cached. This is an AI estimate, not a live Google search or verified restaurant-label lookup; restaurant nutrition varies by country and size. Check the local published label when precision matters. Offline values remain estimates and are queued for review when connected.
- AI food estimates, independent reviews and saved-food verification use the upper end of a realistic calorie range for the entered portion, with macros for that same recipe. Reliable label values and fixed offline/database values are not arbitrarily increased. Upper-end values are saved and reused offline. Food entries and saved foods estimated before this rule are reanalyzed automatically once AI lookup is on and the phone is online (no tap needed); entries without AI lookup stay queued until it is turned on. Exercise minutes, MET and calories burned are unchanged.
- **Sugar** (total sugars, natural plus added) is tracked for every food: a 🍬 Sugar column on the Calorie card, **Su** on each journal entry and meal total, a Sugar row in Compare and Search, plan totals, and a Sugar graph in Trends. The daily limit is 5% of your calorie goal (about 25 g at 2000 kcal); the card amount and Trends bars turn red above it. Foods logged before sugar tracking are reanalyzed once automatically (AI lookup on, phone online) to fill in sugar; until then they count as 0 g. Built-in offline foods have no sugar data, so sugar appears for them after AI recalculation. In **My foods**, Sugar can be entered by hand (leave blank if unknown).
- The Calorie card, journal, input bar, date strip, habit button and every other card sit only a small gap from the screen edges, and the Food search / Compare popup uses exactly the same width.
- Your calorie and macro goals are worked out from your body weight **as it stood on that day**.
  Logging a new weight changes that day and the days after it, and never rewrites the goal a past
  day already had. The goal line on the Trends graph steps where your weight changed. Dates before
  your first weigh-in use that first weigh-in; with no weigh-ins at all the profile weight is used.
- The **Meal** picker in the entry editor puts all seven meals on a **single row** — Breakfast,
  Lunch, Snacks, Pre-workout, Dinner, Drinks, Midnight — one grid column each, at every width down
  to 360px. Names shrink to fit rather than breaking mid-word.
- Foods are grouped by meal: Breakfast, Lunch, Snacks, Pre-workout, Dinner, Drinks and
  **Midnight**. Anything logged between 23:00 and 04:00 goes to Midnight automatically, and the
  group is flagged **unhealthy hours** because eating that late tends to disturb sleep and
  digestion. Any entry can be moved into or out of Midnight by hand, like any other meal.
- Each meal name (Breakfast, Lunch, Dinner…) is a large heading with its emoji and an accent underline, with extra space above each meal; food names under it are plain (not bold) text.
- Each journal entry shows up to two labels: how it was cooked (Fried, Air-fried, Grilled, Baked, Roasted, Steamed, Boiled) and its most notable nutrition trait (Sweet, Caffeine, Hydrating, High protein, Fruit, Veggies, Whole grain, High fiber, Higher fat, Energy-dense, Dairy, Carb-rich, Low calorie, Balanced). Foods with nothing notable show no label.
- Double-tap a journal entry to edit the food and its amount together in one field. Saving recalculates its nutrition.
- **Reanalyze** sits below each food's kcal value. Tap it to refresh only that journal entry and its local nutrition cache with AI, even if already checked. Other entries using the same food keep their recorded values. Only the active item's button shows progress; another item can be queued while it runs. Offline requests stay queued. Without an AI key, use the App settings link below the journal.
- Offline additions and food edits keep their available nutrition locally and persist a pending recalculation flag. Recalculation starts immediately on the browser's reconnect event, and also resumes when the app is opened or returns to the foreground. Checked cached nutrition is reused automatically; the manual button requests a fresh AI answer. Failed requests stay queued, show a status message, and retry after 30 seconds or immediately on reconnect. A newer edit or deletion is never overwritten by an older in-flight result. AI lookup must be configured; a closed app resumes work the next time it opens.
- Recalculation progress, pending work and errors remain visible, but successful completion does not show an item-count message. Inputs throughout the app use a subtle focus highlight: underlined fields change only their underline colour (no extra outline box), and the journal input bar keeps a single thin ring. Button keyboard-focus indicators remain distinct. The calorie card has one soft hairline border and no drop shadow.
- Journal values, weights, saved nutrition (including Search results), and pending food changes are stored on this device. They remain available after reloading offline; Google backup is optional.
- Food guidance describes specific preparation or ingredient tradeoffs rather than classifying an entire food as unhealthy. For seafood pieces without a known piece weight, the offline estimate uses one generic serving for the entire entry. Enter the total weight in grams for a more useful estimate.
- Several foods typed in one box become separate journal entries, whether separated by commas, "and", "+", "plus", or simply a new amount ("220 g air fried chicken breast 3 egg whites"). For example, `145 gms rice plus 60 gms egg burji plus 70 ml fish curry` creates three foods. Each meal shows its own calorie total.
- Tap **Search** (magnifier) beside **+ Weight** on the Calorie card to look up one food with its amount, e.g. `150 g grilled fish`. You get calories, protein, carbs, fat, fiber, sugar (when known) and any preparation advice. Switch to **Compare** at the top of the popup, or tap **Compare with another food** under a result, to compare two foods. The verdict is based on your goal (protein and fiber per calorie, sugar, calories, fat share and preparation such as frying), and it lists its reasons.
- Popup inputs do not scroll the background into view. The calorie card keeps its existing dimensions while the popup's keyboard resizes the screen.
- Touch or drag left/right across any Trends or Weight graph, or a Health pattern row, to see that day's values. Horizontal trackpad scrolling (or Shift + mouse wheel) also changes the selected day; ordinary vertical scrolling still scrolls the page. Readouts fade smoothly between days. Calories, macros and fiber have no vertical guide line; weight retains its guide.
- Weight values use two decimal places. The Weight tab includes starting weight (earliest recorded weigh-in). The five-day average uses only recorded weights on the selected day and the preceding four calendar days, not the last five weigh-ins. Missing weigh-ins are excluded; no data and future dates show `0.00 kg`.
- The calorie card uses the same timed transition when folding and unfolding. The journal follows its changing height without an empty spacer or scroll-anchor jump. Journal entries are clipped below the card while scrolling in either direction, including during its transition, and cannot appear above or over it. Food guidance stays qualitative and food-specific instead of repeating calorie-budget values. When the journal input or entry editor opens the keyboard, the bottom navigation stays out of view rather than rising above the keyboard; it returns after focus leaves the input.
- The food input bar (or New habit button) and the bottom menu act as one unit: scrolling down slides them off-screen together in a smooth 0.45 s motion, and scrolling up brings them back. While they are away, Android's navigation bar below takes the page colour, and a long page ends just above the screen edge with no empty space where the bars were. A page too short for that keeps its bars in place. The calorie card only folds when the page stays long enough once folded, so no blank space is added below the journal.

# Habit emojis
The habit editor includes an **Emoji** selector. Leave it on **Automatic** to detect common sports and activities from the habit name, or choose an emoji yourself. Manual choices persist through renaming, reloads and Google backup, and are also used in habit notifications. Unrecognised game names can always use a manual choice.

# Guided tour
The first time the app opens with a profile set up, a guided tour runs: **eight steps** — the tabs,
the calorie card, the input box, the journal, the Search/Plan/Weight tools, Trends, and Habits and
Health. There is no step for Profile or App settings. Each step dims the screen, lights up the thing it is describing, and switches
tab when it needs to. Skip it at any point, step back and forth with the buttons or the arrow keys,
and press Escape to leave.
Android's Back button goes to the previous tour step (or closes the first step), without
changing the page behind the tour. Rapid step changes cannot restore an older explanation.

The step card is a column with the counter and the buttons pinned and only the text scrolling, and
it is capped at the visible viewport, excluding the phone's safe areas, so **Back and Next remain
visible** on short screens and landscape phones. Each step resets its explanation to the top.
During the tour, the food input stays visible and the calorie card stays expanded; automatic
hiding and folding resume when the tour ends.

The spotlight takes its corner radius from the element it is lighting, sits in a darker surround,
carries an accent ring with a soft halo, and pulses once as each step lands. A target smaller than
24×16px, or scrolled off screen, counts as absent: the card is centred instead of pointing at a
sliver.

A step whose target is not on screen yet — an empty journal, no quick-add chips — still shows its
explanation in the middle of the screen, so nothing goes unexplained on a brand new install.

It runs once for new users and is marked as seen once you finish or skip it.

# Day plans
Tap **Plan** beside Search to build a named plan. The editor has one box per part of the day —
**Pre-workout, Breakfast, Lunch, Snacks, Dinner, Drinks, Midnight / late night** and
**Anytime (no set time)** — so you fill in only the parts you actually plan. Several foods in one
box can be separated with commas.

Calories are worked out when you save, per part of the day and as a plan total, using the same
estimator as the food journal (AI lookup when it is on, the offline estimate otherwise). Plans
saved before this, and plans restored from a Google backup, have their calories worked out once
in the background the next time the Calorie tab is shown.

The **Plan for the day** card shows the plan's total calories and every planned part of the day
with its own calorie figure. **Show all plans** slides a panel in from the right listing every
saved plan with its total and the parts of the day it covers; tapping one slides in its full
planned menu, macro totals and preparation note, and offers to open it in the editor.

Select a plan, choose any date and tap **Apply**; plans do not repeat automatically. Save edits
before applying. Replacing an existing day's plan requires explicitly selecting **Replace existing
plan**. Applied days keep a snapshot, including the calories as they were when applied.

Plans remain separate from eaten-food logs and do not affect calories. On the planned day, mark the
whole plan **Yes, followed** or **Not followed**. Unanswered past plans appear under follow-up on
the Calorie tab. Templates can be edited, reused or deleted without changing previously applied
days. Remove an applied plan if no longer needed. Plans and follow-up answers persist offline and
are included in Google backup/sync. The popup, the panel and the date picker use the app theme and
existing motion/reduced-motion settings.

# Settings
The Settings tab opens on an account page: your initials in a circle with your name and goal, then
one flat list of rows — an outline icon, the row name with a short note under it, and a chevron or
a switch on the right, separated by hairlines. The rows are **Profile**, **App settings**,
a **Dark theme** switch, and the Google rows (**Sign in with Google**, or **Back up now**,
**Restore** and **Log out** once signed in). The version and the Nourish mark sit at the foot of
the page.

The Dark theme switch sets light or dark outright. **App settings › Appearance › Theme** still has
the three-way choice, including **System**.

# App settings
App settings are a flat list too — a small group label, then rows separated by hairlines, no cards
inside the screen. The groups are **Appearance** (theme), **General** (app lock, the home-screen
widget) and **AI lookup** (provider, model, API key). The version moved to the foot of Settings.
AI lookup and Sign-in log are no longer fold-away rows: each is a row on the Settings home that opens its own page (with a back arrow), like Profile.

Note: the **Logging reminders** switch and the **My foods** screen were removed from the menu on
request. Reminders still run with their default setting; saved foods are still kept, cross-checked
and synced, there is just no screen listing them.

# Health check-in
Check-in and patterns share one card: each item's 30-day square history appears directly below its Yes/No row. Tap **+ Add** to add something to track. Yes/No uses a compact rectangular sliding toggle with subtle theme colors. The ⋮ button opens a compact popover beside the item in this order: Rename, Delete (with Undo), then the choice of whether "Yes" means a good or a bad day. Tap outside or press Back/Escape to dismiss it. Popups animate when opening and closing, respecting reduced-motion preferences.
Patterns show check-in answers only; the Health menu does not compare fiber intake on Yes and No days.

# Home-screen widget
A small widget shows today's calorie bar on the Android home screen: how much is left of your goal,
the bar itself, and what you have eaten against it. Tapping it opens the app.

Add it either way:

* **In the app** — Settings → App settings → General → Calorie widget → **Add**. On Android 8 and
  above with a supported launcher, this opens the launcher’s confirmation prompt. Confirm there
  to place the widget. Once Android reports that it was placed, the **Add** button is hidden and the row shows **Widget Added** instead (the button returns if the widget is removed).
  On launchers that don’t support in-app requests, tap **How to add** for manual instructions.
* **On the home screen** — long-press an empty spot, choose **Widgets**, scroll to **Nourish**,
  then drag **Nourish calories** out. The launcher groups widgets by app, so look for the app name
  first, not for the widget name.

If Android does not report the calorie widget provider, the row recommends updating or reinstalling
Nourish. If the launcher rejects the request, the row shows the manual steps instead. The
version line at the foot of **Settings** reads `Version 1.<run number>`, matching the GitHub Actions
run that built the APK.

When a save changes today's figures, the widget's ring and the three macro bars glide to their new values
(about half a second, eased) instead of jumping; the ring colour fades along with them. Updates Android makes
on its own (date change, resize, reboot) draw the final state at once. The widget uses the Meadow design: a solid fill per state (soft green, butter yellow, soft coral by day; deep green, brown, maroon by night),
a sunflower status pill and **+ Add** button, Baloo 2 numbers (bundled from `scripts/fonts/`, used on Android 8+), a flame icon for the streak,
and small coloured dots instead of emoji in front of the five macro names. The ring and bar tracks follow the state colour. A macro that goes over
its goal turns its bar and figure red (fibre is a minimum, so it never does). The macro names are dark by day and light by night; the figures keep their own colour.

Calorie balance colours, in the widget and on the app's calorie card, go by kcal left: above +400 the normal
colour; from +400 down to -100 a yellow warning (the colour eases from normal into yellow over the first 150 kcal,
then stays yellow); below -100 red.

The widget holds no logic of its own. The app writes today's figures into app-private storage on
every save, and the widget only paints them, so it costs no battery and works offline. It follows
the phone's light/dark setting, turns red when you go over, is resizable, and resets itself at
midnight even if the app is never opened.

The native side lives in `scripts/widget.py`, which the build runs against the generated Android
project: it writes `CalWidget.java` plus the layout, colours and widget metadata, registers the
receiver in the manifest, and wires the page to it **two ways**:

* `NourishWidgetPlugin`, a real Capacitor plugin, registered with `registerPlugin()` *before*
  `super.onCreate()`. This is the route the page uses. It matters because
  `addJavascriptInterface()` only reaches the page if it lands before the WebView loads, which is a
  race the app does not control — that is why `window.NourishWidget` could be missing even though
  the receiver and the bridge were both in the APK.
* the original `NourishWidget` JavascriptInterface, kept as a fallback for older builds.

# Screen sizes and orientation
One column at every size, and it always fills the screen. Nothing is ever laid out side by side:
on a tablet, or a phone held sideways, the single column stretches to the full width of the
display instead of sitting as a narrow strip in the middle. Every card, the input bar, the compact
calorie bar, the date picker and the plan panel are all sized from the same figure (`--appw`), so
their edges line up exactly. The Calorie card, journal and other cards, the input bar, habit bar,
date strip and Food search / Compare all share one edge: 8px from the screen on phones (portrait
and landscape), 18px past 640px and 32px past 980px, rather than a narrower column.

Landscape phones also lose some vertical padding and the quote line, to leave more room for the
page. Turning the phone relayouts the page once and animates the change, unless reduced motion is
switched on.

Sideways, Android moves its gesture bar and the camera cutout to the **side** of the screen. Two
things handle that. The page respects `safe-area-inset-left/right` on the body and on every fixed
element, and `html` carries the page colour. More importantly the fix is native: the navigation bar
was painted with the *tab bar* colour, which is right only in portrait, where it sits under the tab
bar — turned sideways that became a band in the wrong shade down one side. `MainActivity.applyBars()`
now picks the page colour in landscape and the tab-bar colour in portrait, re-applies on rotation,
and turns off `setNavigationBarContrastEnforced`, which is what made the band look washed out.
It also clears translucent system-bar flags and paints the native window and WebView backing
with the page colour, so the cutout area cannot reveal a mismatched background. Colours are
reapplied on resume, and the page resends its selected theme after loading and returning to view.

Everything full width measures from one `--gut` variable — `main`, the header, the food input bar
and the habit bar — so the input bar can never end up wider than the cards above it.

# Code layout
The app is plain static files in `www/`, no bundler. `index.html` loads them in order:

- `www/js/NN-name.js`: classic scripts that share one global scope, so the number is the load
  order. Roughly: state, native bridge, theme, dates and goals, food calculation, habits and
  health, journal, food database, onboarding, lookup, dialogs, adding entries, weight/profile,
  charts, search, plans, trends, Google sync, `render()`, dock/lock, gestures, date picker and
  startup, tour, orientation. Top-level code runs as the files load, so keep startup code in
  `22-datepicker-startup.js` and later, and add new files with a number that puts them after
  anything they use at load time (functions are only needed at call time).
- `www/css/NN-name.css`: loaded in order and layered; later files deliberately override
  earlier ones, so a new rule that must win goes in the latest file that covers its area.

# Tests
`node --test tests/` runs the suite. Tests that exercise app logic read the app source through
`tests/helpers/source.js`, which joins `www/js/*.js` in load order;
some extract functions by text boundaries, so renaming those boundary symbols can break them.
`python3 -m unittest discover -s tests -p 'test_*.py'` checks native system-bar colour handling
using Java 17 or newer, without requiring the Android SDK.
- **Apply a plan to dates or days.** Open **Show all plans**, tap a plan, and use **Apply this plan** at the bottom: add one or more specific dates, or switch to **Days of the week**, pick the days (e.g. Mon and Wed) and how many weeks to repeat from today. Days that already have a plan are kept unless **Replace existing plan** is ticked. The same box is in the plan editor.
- Home-screen widget: the ring is a little smaller, each macro name has a gap above its bar, and the bars are thicker.

# Date strip
The row of days under the greeting is a native, momentum-scrolling strip that **ends on today** at the right edge (no future days).
It holds the last 90 days (more if the open day is older), shows seven at a time and snaps to whole days. Scrolling only moves the
row; tapping a day opens it, and the yellow marker sits on the open day. Picking a day from the calendar, or tapping **Today**,
glides the strip to it. Swiping the page sideways still steps one day, but never past today.
