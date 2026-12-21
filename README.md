# NeetCode Review

A tiny Chrome extension for spaced review of NeetCode problems (algorithms and SQL).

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

Everything is stored locally in Chrome (`chrome.storage.local`). No accounts, no servers.

## Install

1. Download this repo (Code → Download ZIP) and unzip it, or `git clone` it.
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and choose the `neetcode-review` folder.
5. Pin the extension from the puzzle icon in the toolbar so you can see the count.

To update, pull or re-download, then press the reload button on the extension's card in `chrome://extensions`.

## Files

```
manifest.json   extension config (Manifest V3)
shared.js       colors, dates and the review schedule
content.js      pill on problem pages, dots on list pages
background.js   toolbar badge
popup.html/js   the Today list
```
