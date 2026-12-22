# Privacy Policy

_Spaced Review for NeetCode (Chrome extension). Last updated: December 22, 2026._

**The extension does not collect, transmit, sell or share any personal data.** There is no server, no account, no analytics and no tracking.

## What is stored, and where

When you rate a problem, the extension saves:

- the problem's URL name (for example `two-integer-sum`) and title
- the color you picked, the review interval, the date you rated it and the next review date

This is saved with Chrome's own storage API (`chrome.storage.sync`, or `chrome.storage.local` if sync storage is full). If you are signed in to Chrome with sync turned on, Chrome syncs this data to your other computers through your Google account, under [Google's privacy policy](https://policies.google.com/privacy). The developer never receives it.

## Page access

The extension runs only on `neetcode.io` and `leetcode.com`. On those pages it reads the problem's URL and title, and adds the rating buttons and dots. It does not read your code, submissions, account details or anything on other websites.

## Your control

- Export copies all your ratings as text. Import merges them back.
- Removing the extension deletes its local data. Synced data can be cleared from Chrome's sync settings ("Clear data" in your Google account's Chrome sync page).

## Contact

Questions: open an issue at https://github.com/galaxyzhangdev/neetcode-review/issues.
