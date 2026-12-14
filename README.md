# Unwall for Reddit

An iOS Safari extension that removes the "get the app to keep going" block from Reddit's mobile website and lets the page scroll again.

## Install on your iPhone

You need a Mac with Xcode 27 and an iPhone or iPad on iOS 17 or later. With a free Apple account, the app stops working after 7 days until you run it from Xcode again.

1. Open `Unwall/Unwall.xcodeproj` in Xcode.
2. Under Signing & Capabilities, choose your own team for both targets, Unwall and Unwall Extension. If Xcode says the bundle identifier is taken, change `com.jakewatts.unwall` to your own in both targets. The extension's identifier must stay the app's identifier plus `.Extension`.
3. Connect your iPhone, choose it as the run destination, and press Run.
4. On the iPhone, open Settings > Apps > Safari > Extensions > Unwall. Turn on Allow Extension and set reddit.com to Allow. (On iOS 17, start at Settings > Safari > Extensions.)
5. Reload any open Reddit tabs.

## How it works

Reddit adds a `configured-xpromo-modal` element that opens the app sheet and puts the class `rpl-scroll-lock` on the page. `extension/content.js` removes the element as soon as it appears and releases the lock.

It leaves the cookie banner, menus and adult-content prompts alone. It runs only on reddit.com, and it collects and sends no data.

## If the block comes back

Reddit has probably renamed the element. Update `HOST`, `SHEET` and `SCROLL_LOCK` at the top of `extension/content.js`, then run the app again from Xcode.

## License

[MIT](LICENSE). This project is not affiliated with or endorsed by Reddit.
