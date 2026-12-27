# Suspicious link checker

A Chrome extension that finds risky links on the page you are viewing and explains, in plain words, why each one looks wrong.

<img src="demo.gif" width="400" alt="Opening the extension on the test page. It lists 9 of 15 links to watch out for, each with the reasons it was flagged.">

## What it looks for

| Warning sign | Example |
| --- | --- |
| Lookalike characters | `paypa1.com` |
| One letter off a well-known name | `netflixx.com` |
| A known name used as a decoy | `paypal.com.example.net` |
| A known name with extra words | `amazon-refunds.example` |
| Text that doesn't match the destination | text says `www.paypal.com`, link goes elsewhere |
| A decoy before an `@` | `google.com@example.net` |
| A raw number address | `192.0.2.10` |
| Letters from other alphabets | `аpple.com` with a Cyrillic "а" |
| Shortened links | `bit.ly/...` |
| Unencrypted sign-in pages | `http://.../login` |

## Privacy

Everything runs in your browser. The extension sends nothing anywhere and saves nothing. It can only read a page when you click its icon.

## Install

1. Download this folder.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the folder.

## Test

Open `test-page.html` in Chrome and click the extension. Every link in the first list should be flagged and none in the second. For a local file, first turn on **Allow access to file URLs** in the extension's details.

## Future improvements

The extension doesn't do these yet. I plan to add them:

- Check links against a list of known scam sites. Right now it only uses fixed rules, so it can miss a bad link or flag a good one.
- Recognise more well-known names. The current list is short and sits at the top of `checker.js`.
- Check links inside embedded frames.

## Files

- `checker.js`: the rules
- `popup.html`, `popup.css`, `popup.js`: the window that shows the results
- `manifest.json`: tells Chrome what the extension is and what it may do
