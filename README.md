# Spaced Review for NeetCode

A tiny Chrome extension for spaced review of NeetCode problems (algorithms and SQL). Not affiliated with NeetCode or LeetCode.

**[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/onbjnocaoeafnadffbbkfehikogkgohp)**

Store package: download `spaced-review-for-neetcode-<version>.zip` from [Releases](https://github.com/galaxyzhangdev/neetcode-review/releases/latest) and upload it to the Chrome Web Store as is.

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

1. Open the extension's [Chrome Web Store page](https://chromewebstore.google.com/detail/onbjnocaoeafnadffbbkfehikogkgohp) and click **Add to Chrome**.
2. Pin it from the puzzle icon in the toolbar so you can see the count.

Chrome updates it on its own.

## Files

```
manifest.json   extension config (Manifest V3)
shared.js       colors, dates, the review schedule and storage
content.js      pill on problem pages, dots on list pages
background.js   toolbar badge, moves local-only ratings into sync
popup.html/js   the Today list, export and import
```

## Development

To run your own copy from source:

1. Download this repo (Code → Download ZIP) and unzip it, or `git clone` it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the `neetcode-review` folder.

To update, pull or re-download, then press the reload button on the extension's card.

To run the tests (Node 22+): `npm install`, then `npm test`. To build the Chrome Web Store upload: `npm run build`, which zips the extension files into `dist/spaced-review-for-neetcode-<version>.zip`. The same zip is attached to each [release](https://github.com/galaxyzhangdev/neetcode-review/releases) automatically when the version in `manifest.json` changes. GitHub's Download ZIP puts everything inside a folder, so it can't go to the store as is.

A copy loaded from source gets its own extension ID, which Chrome makes from the folder's location. So its ratings are kept apart from the store copy, and from copies loaded from other folders or computers. Use **Export** and **Import** to move ratings between them.
