# Spaced Review for NeetCode

A tiny Chrome extension for spaced review of NeetCode problems (algorithms and SQL). Not affiliated with NeetCode or LeetCode.

- **Problem page:** a pill with three dots next to the title. Red, yellow or green, depending on how it went. The line under the title tells you when to review it next.
- **List page:** each problem you've marked gets a small dot in its last color, next to the solved check.
- **Toolbar icon:** the number is how many problems are due today. Click it to see the **Today** list, and click a title to open the problem.

![Problem page: red, yellow and green dots next to the title, with the next review date below](screenshots/problem.png)

![List page: a dot in each problem's last color, next to the solved check](screenshots/list.png)

| Color  | Next review |
| ------ | ----------- |
| Red    | Tomorrow |
| Yellow | In 3 days |
| Green  | In 7 days, then 14, 28… for each green in a row |

Red resets the interval to one day. Changing the color on the same day just replaces that day's pick.

The same problem on leetcode.com counts too when its URL slug matches NeetCode's (for example `valid-anagram`). Some NeetCode problems use their own slug (Two Sum is `two-integer-sum`), and those are tracked separately.

Your ratings sync across computers through Chrome sync (`chrome.storage.sync`), so a problem marked on your Mac shows up on your Windows PC too. For that, sign in to Chrome with the same Google account on both, with sync on and **Extensions** included. Nothing is sent anywhere else: no accounts, no servers. See the [privacy policy](PRIVACY.md).

Chrome sync holds up to about 500 problems. Past that, new ratings are kept on the computer where you made them, and move into sync on their own once there's room. **Export** and **Import** at the bottom of the popup copy all your ratings as text, as a backup or to move them by hand.

## Install

1. Download this repo (Code → Download ZIP) and unzip it, or `git clone` it.
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `neetcode-review` folder.
5. Pin the extension from the puzzle icon in the toolbar so you can see the count.

To update, pull or re-download, then press the reload button on the extension's card in `chrome://extensions`.

The extension ID is fixed by the `key` in `manifest.json` (it's `mdmpljgcjkfpmadnemcjpjcfdehoeemg`), so every computer shares the same synced data. Remove the `key` line if you ever upload it to the Chrome Web Store, which assigns its own.

## Updating from 1.0

Version 1.0 kept ratings only on each computer, under an ID that came from the folder path. 1.1 has a fixed ID, so Chrome sees it as a new extension. To keep what you rated with 1.0, do this on each computer **before** updating:

1. In `chrome://extensions`, find the extension and click **service worker**, then open the **Console** tab.
2. Paste this and press Enter. It copies your ratings to the clipboard:
   ```js
   copy(JSON.stringify(await chrome.storage.local.get(null)))
   ```
3. Paste it into a note so it isn't lost.
4. Remove the old extension, update the folder, and **Load unpacked** again.
5. Click the toolbar icon, then **Import**, paste, and click **Merge**.

Do it on both computers and the ratings from each are merged, newest rating per problem winning.

## Files

```
manifest.json   extension config (Manifest V3)
shared.js       colors, dates, the review schedule and storage
content.js      pill on problem pages, dots on list pages
background.js   toolbar badge, moves local-only ratings into sync
popup.html/js   the Today list, export and import
```
